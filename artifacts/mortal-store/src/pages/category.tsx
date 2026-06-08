import { useRoute, useLocation } from "wouter";
import { useListProducts, useListCategories } from "@workspace/api-client-react";
import { Link } from "wouter";
import { formatIQD } from "@/lib/format";
import { Search } from "lucide-react";
import { Input } from "@/components/ui/input";
import { useState } from "react";
import { useCart } from "@/context/cart";

const CATEGORY_EMOJIS: Record<string, string> = {
  laptops:     "💻",
  accessories: "🖱️",
  controllers: "🛞",
  monitors:    "🖥️",
  builds:      "⚙️",
};

export default function Category() {
  const [match, params] = useRoute("/category/:id");
  const categoryId = params?.id;
  const [search, setSearch] = useState("");
  const { addItem } = useCart();
  const [, navigate] = useLocation();

  const { data: categories } = useListCategories();
  const { data: products, isLoading } = useListProducts({ category: categoryId, search: search || undefined });

  const category = categories?.find(c => c.id === categoryId);

  if (!match) return null;

  return (
    <div className="space-y-8">
      <button
        onClick={() => navigate("/")}
        className="flex items-center gap-2 text-muted-foreground hover:text-foreground transition-colors text-sm"
      >
        <span>→</span>
        رجوع للرئيسية
      </button>

      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 border-b border-border pb-6">
        <div className="flex items-center gap-4">
          <span className="text-5xl">{CATEGORY_EMOJIS[categoryId ?? ""] ?? "📦"}</span>
          <div>
            <h1 className="text-3xl font-bold text-foreground">{category?.nameAr || categoryId}</h1>
            <p className="text-muted-foreground mt-1 text-sm">{category?.count ?? 0} منتج</p>
          </div>
        </div>

        <div className="relative max-w-sm w-full">
          <Search className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="ابحث عن منتج..."
            className="pr-10 bg-card border-border text-right"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {[1,2,3,4,5,6].map(i => <div key={i} className="h-80 bg-card rounded-xl animate-pulse" />)}
        </div>
      ) : products?.length === 0 ? (
        <div className="text-center py-20 text-muted-foreground border-2 border-dashed border-border rounded-xl">
          <span className="text-5xl block mb-4">{CATEGORY_EMOJIS[categoryId ?? ""] ?? "📦"}</span>
          <p className="text-lg">لا توجد منتجات في هذا القسم</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {products?.map((product) => (
            <div key={product.id} className="bg-card border border-border rounded-xl overflow-hidden group hover:border-primary transition-all flex flex-col h-full">
              <Link href={`/product/${product.id}`}>
                <div className="aspect-square bg-muted relative flex items-center justify-center overflow-hidden cursor-pointer">
                  {product.imageUrl ? (
                    <img src={product.imageUrl} alt={product.name} className="object-cover h-full w-full group-hover:scale-105 transition-transform duration-500" />
                  ) : (
                    <span className="text-6xl opacity-30">{CATEGORY_EMOJIS[product.category] ?? "📦"}</span>
                  )}
                </div>
              </Link>
              <div className="p-4 flex flex-col flex-1">
                <Link href={`/product/${product.id}`}>
                  <h3 className="font-medium text-foreground line-clamp-2 flex-1 text-sm cursor-pointer hover:text-primary transition-colors">{product.name}</h3>
                </Link>
                <div className="mt-3 flex items-center justify-between gap-2">
                  <div className="text-primary font-bold text-lg">{formatIQD(product.price)}</div>
                  <div className="flex items-center gap-1">
                    {!product.inStock && (
                      <span className="text-xs text-destructive bg-destructive/10 px-2 py-1 rounded font-bold">غير متوفر</span>
                    )}
                    {product.inStock && (
                      <button
                        onClick={() => addItem({ id: product.id, name: product.name, price: product.price, imageUrl: product.imageUrl ?? null, category: product.category })}
                        className="text-xs bg-primary/10 hover:bg-primary/20 text-primary font-bold px-2.5 py-1.5 rounded-lg transition-colors"
                      >
                        + السلة
                      </button>
                    )}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
