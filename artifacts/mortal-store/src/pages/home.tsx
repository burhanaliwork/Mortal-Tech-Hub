import { useListCategories, useListProducts } from "@workspace/api-client-react";
import { Link } from "wouter";
import { formatIQD } from "@/lib/format";

const CATEGORY_EMOJIS: Record<string, string> = {
  laptops:     "💻",
  accessories: "🖱️",
  controllers: "🎮",
  monitors:    "🖥️",
  builds:      "⚙️",
};

const CATEGORY_AR: Record<string, string> = {
  laptops:     "لاب توب",
  accessories: "ملحقات",
  controllers: "دركسون",
  monitors:    "شاشات",
  builds:      "تجميعات",
};

export default function Home() {
  const { data: categories, isLoading: loadingCats } = useListCategories();
  const { data: featured, isLoading: loadingFeatured } = useListProducts();

  const featuredProducts = featured?.filter(p => p.featured).slice(0, 4) || [];

  return (
    <div className="space-y-16">
      {/* Hero */}
      <section className="relative rounded-2xl overflow-hidden bg-card border border-border p-8 md:p-16 flex flex-col items-center justify-center text-center shadow-xl">
        <div className="absolute inset-0 bg-gradient-to-tr from-background to-primary/10 opacity-50"></div>
        <div className="relative z-10 max-w-3xl space-y-6">
          <h1 className="text-4xl md:text-6xl font-bold text-foreground">
            قطع جادة. <br/> <span className="text-primary">تجميعات نظيفة.</span>
          </h1>
          <p className="text-lg md:text-xl text-muted-foreground max-w-xl mx-auto">
            متجر عراقي متخصص بأرقى قطع البي سي واللابتوبات.
          </p>
        </div>
      </section>

      {/* Categories */}
      <section className="space-y-6">
        <h2 className="text-2xl font-bold tracking-tight">الأقسام</h2>

        {loadingCats ? (
          <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
            {[1,2,3,4,5].map(i => <div key={i} className="h-36 bg-card rounded-xl animate-pulse" />)}
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
            {categories?.map((cat) => (
              <Link key={cat.id} href={`/category/${cat.id}`}>
                <div className="bg-card border border-border rounded-xl p-6 flex flex-col items-center justify-center gap-3 hover:border-primary transition-all cursor-pointer group hover:shadow-[0_0_20px_rgba(0,188,212,0.15)]">
                  <span className="text-4xl group-hover:scale-110 transition-transform">{CATEGORY_EMOJIS[cat.id] ?? "📦"}</span>
                  <div className="text-center">
                    <div className="font-bold text-sm">{cat.nameAr}</div>
                    {cat.count > 0 && (
                      <div className="text-xs text-muted-foreground mt-0.5">{cat.count} منتج</div>
                    )}
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </section>

      {/* Featured Products */}
      <section className="space-y-6">
        <h2 className="text-2xl font-bold tracking-tight">منتجات مميزة ⭐</h2>

        {loadingFeatured ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-6">
            {[1,2,3,4].map(i => <div key={i} className="h-80 bg-card rounded-xl animate-pulse" />)}
          </div>
        ) : featuredProducts.length === 0 ? (
          <div className="text-center py-12 text-muted-foreground">
            <span className="text-4xl block mb-3">📦</span>
            <p>لا توجد منتجات مميزة حالياً</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-6">
            {featuredProducts.map((product) => (
              <Link key={product.id} href={`/product/${product.id}`}>
                <div className="bg-card border border-border rounded-xl overflow-hidden group cursor-pointer hover:border-primary transition-all flex flex-col h-full">
                  <div className="aspect-square bg-muted relative flex items-center justify-center overflow-hidden">
                    {product.imageUrl ? (
                      <img src={product.imageUrl} alt={product.name} className="object-cover h-full w-full group-hover:scale-105 transition-transform duration-500" />
                    ) : (
                      <span className="text-6xl opacity-40">{CATEGORY_EMOJIS[product.category] ?? "📦"}</span>
                    )}
                    <div className={`absolute top-3 right-3 text-xs font-bold px-2 py-1 rounded ${product.inStock ? "bg-primary/20 text-primary" : "bg-destructive/20 text-destructive"}`}>
                      {product.inStock ? "متوفر" : "غير متوفر"}
                    </div>
                  </div>
                  <div className="p-4 flex flex-col flex-1">
                    <h3 className="font-medium text-foreground line-clamp-2 flex-1 text-sm">{product.name}</h3>
                    <div className="mt-3 text-primary font-bold text-lg">
                      {formatIQD(product.price)}
                    </div>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
