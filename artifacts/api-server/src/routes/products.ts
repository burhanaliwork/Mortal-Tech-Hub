import { Router } from "express";
import { db } from "@workspace/db";
import { productsTable } from "@workspace/db";
import { eq, ilike, and, type SQL } from "drizzle-orm";
import {
  ListProductsQueryParams,
  CreateProductBody,
  GetProductParams,
  UpdateProductParams,
  UpdateProductBody,
  DeleteProductParams,
} from "@workspace/api-zod";
import { requireAdmin } from "../middlewares/auth";

const router = Router();

const CATEGORIES = [
  { id: "laptops", name: "Laptops", nameAr: "لاب توب" },
  { id: "accessories", name: "Accessories", nameAr: "ملحقات" },
  { id: "controllers", name: "Controllers", nameAr: "دركسون" },
  { id: "monitors", name: "Monitors", nameAr: "شاشات" },
  { id: "builds", name: "Builds", nameAr: "تجميعات" },
];

function toProductResponse(p: typeof productsTable.$inferSelect) {
  return {
    id: p.id,
    name: p.name,
    description: p.description ?? null,
    price: p.price,
    imageUrl: p.imageUrl ?? null,
    category: p.category,
    inStock: p.inStock,
    featured: p.featured,
    createdAt: p.createdAt.toISOString(),
  };
}

router.get("/products/featured", async (req, res) => {
  try {
    const products = await db
      .select()
      .from(productsTable)
      .where(eq(productsTable.featured, true))
      .limit(8)
      .orderBy(productsTable.createdAt);
    res.json(products.map(toProductResponse));
  } catch (err) {
    req.log.error({ err }, "Failed to get featured products");
    res.status(500).json({ error: "Internal server error" });
  }
});

router.get("/products", async (req, res) => {
  try {
    const parsed = ListProductsQueryParams.safeParse(req.query);
    if (!parsed.success) {
      res.status(400).json({ error: "Invalid query params" });
      return;
    }
    const { category, search } = parsed.data;

    const conditions: SQL[] = [];
    if (category) {
      conditions.push(eq(productsTable.category, category));
    }
    if (search) {
      conditions.push(ilike(productsTable.name, `%${search}%`));
    }

    const products = await db
      .select()
      .from(productsTable)
      .where(conditions.length > 0 ? and(...conditions) : undefined)
      .orderBy(productsTable.createdAt);

    res.json(products.map(toProductResponse));
  } catch (err) {
    req.log.error({ err }, "Failed to list products");
    res.status(500).json({ error: "Internal server error" });
  }
});

router.post("/products", requireAdmin, async (req, res) => {
  try {
    const parsed = CreateProductBody.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: "Invalid body" });
      return;
    }
    const data = parsed.data;
    const [product] = await db
      .insert(productsTable)
      .values({
        name: data.name,
        description: data.description ?? null,
        price: data.price,
        imageUrl: data.imageUrl ?? null,
        category: data.category,
        inStock: data.inStock ?? true,
        featured: data.featured ?? false,
      })
      .returning();
    res.status(201).json(toProductResponse(product));
  } catch (err) {
    req.log.error({ err }, "Failed to create product");
    res.status(500).json({ error: "Internal server error" });
  }
});

router.get("/products/:id", async (req, res) => {
  try {
    const parsed = GetProductParams.safeParse({ id: Number(req.params.id) });
    if (!parsed.success) {
      res.status(400).json({ error: "Invalid id" });
      return;
    }
    const [product] = await db
      .select()
      .from(productsTable)
      .where(eq(productsTable.id, parsed.data.id));
    if (!product) {
      res.status(404).json({ error: "Product not found" });
      return;
    }
    res.json(toProductResponse(product));
  } catch (err) {
    req.log.error({ err }, "Failed to get product");
    res.status(500).json({ error: "Internal server error" });
  }
});

router.patch("/products/:id", requireAdmin, async (req, res) => {
  try {
    const paramsParsed = UpdateProductParams.safeParse({ id: Number(req.params.id) });
    if (!paramsParsed.success) {
      res.status(400).json({ error: "Invalid id" });
      return;
    }
    const bodyParsed = UpdateProductBody.safeParse(req.body);
    if (!bodyParsed.success) {
      res.status(400).json({ error: "Invalid body" });
      return;
    }
    const data = bodyParsed.data;
    const updateData: Partial<typeof productsTable.$inferInsert> = {};
    if (data.name !== undefined) updateData.name = data.name;
    if (data.description !== undefined) updateData.description = data.description;
    if (data.price !== undefined) updateData.price = data.price;
    if (data.imageUrl !== undefined) updateData.imageUrl = data.imageUrl;
    if (data.category !== undefined) updateData.category = data.category;
    if (data.inStock !== undefined) updateData.inStock = data.inStock;
    if (data.featured !== undefined) updateData.featured = data.featured;

    const [updated] = await db
      .update(productsTable)
      .set(updateData)
      .where(eq(productsTable.id, paramsParsed.data.id))
      .returning();
    if (!updated) {
      res.status(404).json({ error: "Product not found" });
      return;
    }
    res.json(toProductResponse(updated));
  } catch (err) {
    req.log.error({ err }, "Failed to update product");
    res.status(500).json({ error: "Internal server error" });
  }
});

router.delete("/products/:id", requireAdmin, async (req, res) => {
  try {
    const parsed = DeleteProductParams.safeParse({ id: Number(req.params.id) });
    if (!parsed.success) {
      res.status(400).json({ error: "Invalid id" });
      return;
    }
    const [deleted] = await db
      .delete(productsTable)
      .where(eq(productsTable.id, parsed.data.id))
      .returning();
    if (!deleted) {
      res.status(404).json({ error: "Product not found" });
      return;
    }
    res.status(204).send();
  } catch (err) {
    req.log.error({ err }, "Failed to delete product");
    res.status(500).json({ error: "Internal server error" });
  }
});

router.get("/categories", async (req, res) => {
  try {
    const products = await db.select().from(productsTable);
    const countMap: Record<string, number> = {};
    for (const p of products) {
      countMap[p.category] = (countMap[p.category] ?? 0) + 1;
    }
    const result = CATEGORIES.map((c) => ({
      id: c.id,
      name: c.name,
      nameAr: c.nameAr,
      count: countMap[c.id] ?? 0,
    }));
    res.json(result);
  } catch (err) {
    req.log.error({ err }, "Failed to list categories");
    res.status(500).json({ error: "Internal server error" });
  }
});

router.get("/stats", requireAdmin, async (req, res) => {
  try {
    const products = await db.select().from(productsTable);
    const countMap: Record<string, number> = {};
    let inStockCount = 0;
    let outOfStockCount = 0;
    for (const p of products) {
      countMap[p.category] = (countMap[p.category] ?? 0) + 1;
      if (p.inStock) inStockCount++;
      else outOfStockCount++;
    }
    const categoryBreakdown = CATEGORIES.map((c) => ({
      id: c.id,
      name: c.name,
      nameAr: c.nameAr,
      count: countMap[c.id] ?? 0,
    }));
    res.json({
      totalProducts: products.length,
      totalCategories: CATEGORIES.length,
      inStockCount,
      outOfStockCount,
      categoryBreakdown,
    });
  } catch (err) {
    req.log.error({ err }, "Failed to get stats");
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
