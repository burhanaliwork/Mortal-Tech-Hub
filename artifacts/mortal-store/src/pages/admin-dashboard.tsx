import { useLocation } from "wouter";
import {
  useGetAdminMe,
  useGetStats,
  useListProducts,
  useDeleteProduct,
  getGetStatsQueryKey,
  getListProductsQueryKey,
  useAdminLogout,
  getGetAdminMeQueryKey,
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { formatIQD } from "@/lib/format";
import { Link } from "wouter";
import { Package, Plus, Pencil, Trash2, LogOut, BarChart3, CheckCircle, XCircle } from "lucide-react";
import logoImg from "@assets/IMG_20260608_202615_248_1780939598298.jpg";
import { useState } from "react";

const CATEGORY_AR: Record<string, string> = {
  laptops:     "لاب توب",
  accessories: "ملحقات",
  controllers: "دركسون",
  monitors:    "شاشات",
  builds:      "تجميعات",
};

function useRequireAdmin() {
  const [, navigate] = useLocation();
  const { data: session, isLoading, error } = useGetAdminMe({ query: { retry: false } });
  if (!isLoading && (error || !session?.isAdmin)) {
    navigate("/admin/login");
  }
  return { session, isLoading };
}

export default function AdminDashboard() {
  const { session, isLoading: authLoading } = useRequireAdmin();
  const [, navigate] = useLocation();
  const queryClient = useQueryClient();
  const [deletingId, setDeletingId] = useState<number | null>(null);
  const [search, setSearch] = useState("");

  const { data: stats } = useGetStats({ query: { enabled: !!session?.isAdmin } });
  const { data: products, isLoading: loadingProducts } = useListProducts(
    { search: search || undefined },
    { query: { enabled: !!session?.isAdmin } }
  );

  const deleteProduct = useDeleteProduct();
  const logout = useAdminLogout();

  function handleDelete(id: number) {
    if (!confirm("هل أنت متأكد من حذف هذا المنتج؟")) return;
    setDeletingId(id);
    deleteProduct.mutate(
      { id },
      {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: getListProductsQueryKey() });
          queryClient.invalidateQueries({ queryKey: getGetStatsQueryKey() });
          setDeletingId(null);
        },
        onError: () => setDeletingId(null),
      }
    );
  }

  function handleLogout() {
    logout.mutate(undefined, {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getGetAdminMeQueryKey() });
        navigate("/admin/login");
      },
    });
  }

  if (authLoading) {
    return (
      <div className="min-h-screen bg-background dark flex items-center justify-center">
        <div className="text-muted-foreground">جاري التحميل...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background text-foreground dark" dir="rtl">
      {/* Admin Header */}
      <header className="border-b border-border bg-card sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 h-14 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <img src={logoImg} alt="mortal" className="h-7 w-7 object-contain" />
            <span className="font-bold text-lg lowercase">mortal</span>
            <span className="text-muted-foreground text-sm">/ لوحة التحكم</span>
          </div>
          <div className="flex items-center gap-4">
            <Link href="/" className="text-sm text-muted-foreground hover:text-foreground transition-colors">
              عرض المتجر
            </Link>
            <button
              onClick={handleLogout}
              className="flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors"
            >
              <LogOut className="h-4 w-4" />
              تسجيل الخروج
            </button>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 py-8 space-y-8">
        {/* Stats */}
        {stats && (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {[
              { label: "إجمالي المنتجات", value: stats.totalProducts, icon: Package, color: "text-primary" },
              { label: "الأقسام", value: stats.totalCategories, icon: BarChart3, color: "text-primary" },
              { label: "متوفر", value: stats.inStockCount, icon: CheckCircle, color: "text-green-400" },
              { label: "غير متوفر", value: stats.outOfStockCount, icon: XCircle, color: "text-destructive" },
            ].map(({ label, value, icon: Icon, color }) => (
              <div key={label} className="bg-card border border-border rounded-xl p-4 flex items-center gap-4">
                <Icon className={`h-8 w-8 ${color}`} />
                <div>
                  <div className="text-2xl font-bold">{value}</div>
                  <div className="text-xs text-muted-foreground">{label}</div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Products Table */}
        <div className="bg-card border border-border rounded-xl overflow-hidden">
          <div className="p-4 border-b border-border flex items-center justify-between gap-4 flex-wrap">
            <h2 className="font-bold text-lg">المنتجات</h2>
            <div className="flex items-center gap-3">
              <input
                type="search"
                placeholder="ابحث عن منتج..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="bg-background border border-border rounded-lg px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary transition w-48 text-right"
              />
              <Link href="/admin/products/new">
                <button className="flex items-center gap-2 bg-primary text-primary-foreground text-sm font-bold px-4 py-1.5 rounded-lg hover:opacity-90 transition">
                  <Plus className="h-4 w-4" />
                  إضافة منتج
                </button>
              </Link>
            </div>
          </div>

          {loadingProducts ? (
            <div className="p-8 text-center text-muted-foreground">جاري تحميل المنتجات...</div>
          ) : products?.length === 0 ? (
            <div className="p-12 text-center">
              <Package className="h-10 w-10 mx-auto mb-3 text-muted-foreground opacity-50" />
              <p className="text-muted-foreground">لا توجد منتجات.</p>
              <Link href="/admin/products/new">
                <button className="mt-4 text-primary text-sm hover:underline">أضف أول منتج</button>
              </Link>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="border-b border-border bg-muted/30">
                  <tr className="text-right">
                    <th className="px-4 py-3 font-medium text-muted-foreground">المنتج</th>
                    <th className="px-4 py-3 font-medium text-muted-foreground">القسم</th>
                    <th className="px-4 py-3 font-medium text-muted-foreground">السعر</th>
                    <th className="px-4 py-3 font-medium text-muted-foreground">الحالة</th>
                    <th className="px-4 py-3 font-medium text-muted-foreground">إجراءات</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {products?.map((product) => (
                    <tr key={product.id} className="hover:bg-muted/20 transition-colors">
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-3">
                          <div className="h-10 w-10 rounded-lg bg-muted flex items-center justify-center overflow-hidden shrink-0">
                            {product.imageUrl ? (
                              <img src={product.imageUrl} alt={product.name} className="h-full w-full object-cover" />
                            ) : (
                              <Package className="h-5 w-5 text-muted-foreground opacity-50" />
                            )}
                          </div>
                          <div>
                            <div className="font-medium">{product.name}</div>
                            {product.featured && (
                              <span className="text-xs text-primary">مميز ⭐</span>
                            )}
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3 text-muted-foreground">
                        {CATEGORY_AR[product.category] ?? product.category}
                      </td>
                      <td className="px-4 py-3 font-medium text-primary">{formatIQD(product.price)}</td>
                      <td className="px-4 py-3">
                        {product.inStock ? (
                          <span className="text-xs text-green-400 bg-green-400/10 px-2 py-0.5 rounded-full font-medium">متوفر</span>
                        ) : (
                          <span className="text-xs text-destructive bg-destructive/10 px-2 py-0.5 rounded-full font-medium">غير متوفر</span>
                        )}
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2">
                          <Link href={`/admin/products/${product.id}/edit`}>
                            <button className="p-1.5 text-muted-foreground hover:text-primary transition-colors" title="تعديل">
                              <Pencil className="h-4 w-4" />
                            </button>
                          </Link>
                          <button
                            onClick={() => handleDelete(product.id)}
                            disabled={deletingId === product.id}
                            className="p-1.5 text-muted-foreground hover:text-destructive transition-colors disabled:opacity-50"
                            title="حذف"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
