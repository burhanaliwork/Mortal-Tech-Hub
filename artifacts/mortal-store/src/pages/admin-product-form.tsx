import { useState, useEffect } from "react";
import { useLocation, useRoute } from "wouter";
import {
  useGetAdminMe,
  useCreateProduct,
  useUpdateProduct,
  useGetProduct,
  getListProductsQueryKey,
  getGetStatsQueryKey,
  getGetProductQueryKey,
  getGetFeaturedProductsQueryKey,
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { ArrowRight } from "lucide-react";

const CATEGORIES = [
  { id: "laptops",     label: "لاب توب" },
  { id: "accessories", label: "ملحقات" },
  { id: "controllers", label: "دركسون" },
  { id: "monitors",    label: "شاشات" },
  { id: "builds",      label: "تجميعات" },
];

function useRequireAdmin() {
  const [, navigate] = useLocation();
  const { data: session, isLoading, error } = useGetAdminMe({ query: { retry: false } });
  if (!isLoading && (error || !session?.isAdmin)) {
    navigate("/admin/login");
  }
  return { session, isLoading };
}

export default function AdminProductForm() {
  const [matchEdit, editParams] = useRoute("/admin/products/:id/edit");
  const [matchNew] = useRoute("/admin/products/new");
  const isEdit = matchEdit && !!editParams?.id;
  const productId = isEdit ? Number(editParams?.id) : null;

  const { session, isLoading: authLoading } = useRequireAdmin();
  const [, navigate] = useLocation();
  const queryClient = useQueryClient();

  const { data: existing, isLoading: loadingExisting } = useGetProduct(productId!, {
    query: { enabled: !!productId },
  });

  const [form, setForm] = useState({
    name: "",
    description: "",
    price: "",
    imageUrl: "",
    category: "laptops",
    inStock: true,
    featured: false,
  });
  const [submitError, setSubmitError] = useState("");

  useEffect(() => {
    if (existing) {
      setForm({
        name: existing.name,
        description: existing.description ?? "",
        price: String(existing.price),
        imageUrl: existing.imageUrl ?? "",
        category: existing.category,
        inStock: existing.inStock,
        featured: existing.featured ?? false,
      });
    }
  }, [existing]);

  const createProduct = useCreateProduct();
  const updateProduct = useUpdateProduct();

  const isPending = createProduct.isPending || updateProduct.isPending;

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitError("");
    const priceNum = parseFloat(form.price);
    if (isNaN(priceNum) || priceNum <= 0) {
      setSubmitError("يجب أن يكون السعر رقماً موجباً صحيحاً");
      return;
    }

    const payload = {
      name: form.name,
      description: form.description || undefined,
      price: priceNum,
      imageUrl: form.imageUrl || undefined,
      category: form.category as "laptops" | "accessories" | "controllers" | "monitors" | "builds",
      inStock: form.inStock,
      featured: form.featured,
    };

    if (isEdit && productId) {
      updateProduct.mutate(
        { id: productId, data: payload },
        {
          onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: getListProductsQueryKey() });
            queryClient.invalidateQueries({ queryKey: getGetStatsQueryKey() });
            queryClient.invalidateQueries({ queryKey: getGetProductQueryKey(productId) });
            queryClient.invalidateQueries({ queryKey: getGetFeaturedProductsQueryKey() });
            navigate("/admin");
          },
          onError: () => setSubmitError("حدث خطأ أثناء تحديث المنتج"),
        }
      );
    } else {
      createProduct.mutate(
        { data: payload },
        {
          onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: getListProductsQueryKey() });
            queryClient.invalidateQueries({ queryKey: getGetStatsQueryKey() });
            queryClient.invalidateQueries({ queryKey: getGetFeaturedProductsQueryKey() });
            navigate("/admin");
          },
          onError: () => setSubmitError("حدث خطأ أثناء إنشاء المنتج"),
        }
      );
    }
  }

  if (!matchEdit && !matchNew) return null;

  if (authLoading || (isEdit && loadingExisting)) {
    return (
      <div className="min-h-screen bg-background dark flex items-center justify-center">
        <div className="text-muted-foreground">جاري التحميل...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background text-foreground dark" dir="rtl">
      <header className="border-b border-border bg-card sticky top-0 z-40">
        <div className="max-w-3xl mx-auto px-4 h-14 flex items-center gap-4">
          <button
            onClick={() => navigate("/admin")}
            className="flex items-center gap-2 text-muted-foreground hover:text-foreground transition-colors text-sm"
          >
            <ArrowRight className="h-4 w-4" />
            رجوع
          </button>
          <h1 className="font-bold">{isEdit ? "تعديل المنتج" : "منتج جديد"}</h1>
        </div>
      </header>

      <div className="max-w-3xl mx-auto px-4 py-8">
        <form onSubmit={handleSubmit} className="space-y-6 bg-card border border-border rounded-xl p-6">
          {submitError && (
            <div className="bg-destructive/10 border border-destructive/30 text-destructive text-sm px-4 py-3 rounded-lg text-right">
              {submitError}
            </div>
          )}

          <div className="grid md:grid-cols-2 gap-6">
            <div className="md:col-span-2 space-y-2">
              <label className="text-sm font-medium text-muted-foreground block text-right">اسم المنتج *</label>
              <input
                type="text"
                value={form.name}
                onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
                required
                className="w-full bg-background border border-border rounded-lg px-4 py-2.5 text-foreground focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary transition text-right"
                placeholder="مثال: Dell XPS 15 9530"
              />
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium text-muted-foreground block text-right">السعر (IQD) *</label>
              <input
                type="number"
                value={form.price}
                onChange={(e) => setForm((f) => ({ ...f, price: e.target.value }))}
                required
                min="0"
                step="any"
                className="w-full bg-background border border-border rounded-lg px-4 py-2.5 text-foreground focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary transition text-right"
                placeholder="مثال: 1500000"
              />
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium text-muted-foreground block text-right">القسم *</label>
              <select
                value={form.category}
                onChange={(e) => setForm((f) => ({ ...f, category: e.target.value }))}
                className="w-full bg-background border border-border rounded-lg px-4 py-2.5 text-foreground focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary transition text-right"
              >
                {CATEGORIES.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="md:col-span-2 space-y-2">
              <label className="text-sm font-medium text-muted-foreground block text-right">رابط الصورة</label>
              <input
                type="url"
                value={form.imageUrl}
                onChange={(e) => setForm((f) => ({ ...f, imageUrl: e.target.value }))}
                className="w-full bg-background border border-border rounded-lg px-4 py-2.5 text-foreground focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary transition text-right"
                placeholder="https://..."
              />
              {form.imageUrl && (
                <div className="mt-2 h-20 w-20 rounded-lg bg-muted overflow-hidden">
                  <img src={form.imageUrl} alt="معاينة" className="h-full w-full object-cover" />
                </div>
              )}
            </div>

            <div className="md:col-span-2 space-y-2">
              <label className="text-sm font-medium text-muted-foreground block text-right">الوصف</label>
              <textarea
                value={form.description}
                onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
                rows={3}
                className="w-full bg-background border border-border rounded-lg px-4 py-2.5 text-foreground focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary transition resize-none text-right"
                placeholder="وصف المنتج..."
              />
            </div>

            <div className="space-y-3">
              <label className="flex items-center gap-3 cursor-pointer">
                <div
                  onClick={() => setForm((f) => ({ ...f, inStock: !f.inStock }))}
                  className={`relative w-10 h-5 rounded-full transition-colors ${form.inStock ? "bg-primary" : "bg-border"}`}
                >
                  <div
                    className={`absolute top-0.5 left-0.5 w-4 h-4 rounded-full bg-white transition-transform ${form.inStock ? "translate-x-5" : "translate-x-0"}`}
                  />
                </div>
                <span className="text-sm font-medium">متوفر في المخزن</span>
              </label>

              <label className="flex items-center gap-3 cursor-pointer">
                <div
                  onClick={() => setForm((f) => ({ ...f, featured: !f.featured }))}
                  className={`relative w-10 h-5 rounded-full transition-colors ${form.featured ? "bg-primary" : "bg-border"}`}
                >
                  <div
                    className={`absolute top-0.5 left-0.5 w-4 h-4 rounded-full bg-white transition-transform ${form.featured ? "translate-x-5" : "translate-x-0"}`}
                  />
                </div>
                <span className="text-sm font-medium">مميز في الصفحة الرئيسية ⭐</span>
              </label>
            </div>
          </div>

          <div className="flex justify-start gap-3 pt-2 border-t border-border">
            <button
              type="submit"
              disabled={isPending}
              className="px-5 py-2 text-sm font-bold bg-primary text-primary-foreground rounded-lg hover:opacity-90 transition disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isPending ? "جاري الحفظ..." : isEdit ? "حفظ التغييرات" : "إنشاء المنتج"}
            </button>
            <button
              type="button"
              onClick={() => navigate("/admin")}
              className="px-5 py-2 text-sm font-medium border border-border rounded-lg hover:bg-muted transition-colors"
            >
              إلغاء
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
