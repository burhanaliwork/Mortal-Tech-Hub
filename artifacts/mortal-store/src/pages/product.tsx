import { useRoute } from "wouter";
import { useGetProduct } from "@workspace/api-client-react";
import { formatIQD } from "@/lib/format";
import { Button } from "@/components/ui/button";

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

export default function ProductDetail() {
  const [match, params] = useRoute("/product/:id");
  const productId = Number(params?.id);

  const { data: product, isLoading, error } = useGetProduct(productId, {
    query: { enabled: !!productId && !isNaN(productId) },
  });

  if (!match) return null;

  if (isLoading) {
    return (
      <div className="max-w-5xl mx-auto">
        <div className="grid md:grid-cols-2 gap-12">
          <div className="aspect-square bg-card rounded-2xl animate-pulse" />
          <div className="space-y-4">
            <div className="h-8 bg-card rounded animate-pulse w-3/4" />
            <div className="h-6 bg-card rounded animate-pulse w-1/3" />
            <div className="h-24 bg-card rounded animate-pulse" />
          </div>
        </div>
      </div>
    );
  }

  if (error || !product) {
    return (
      <div className="text-center py-20">
        <span className="text-5xl block mb-4">📦</span>
        <p className="text-lg text-muted-foreground">المنتج غير موجود</p>
        <Button variant="outline" className="mt-4" onClick={() => window.history.back()}>
          رجوع
        </Button>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto space-y-8">
      <button
        onClick={() => window.history.back()}
        className="flex items-center gap-2 text-muted-foreground hover:text-foreground transition-colors text-sm"
      >
        <span>→</span>
        رجوع
      </button>

      <div className="grid md:grid-cols-2 gap-12">
        <div className="aspect-square bg-card border border-border rounded-2xl overflow-hidden flex items-center justify-center">
          {product.imageUrl ? (
            <img
              src={product.imageUrl}
              alt={product.name}
              className="object-cover w-full h-full"
            />
          ) : (
            <span className="text-8xl opacity-20">{CATEGORY_EMOJIS[product.category] ?? "📦"}</span>
          )}
        </div>

        <div className="space-y-6 flex flex-col justify-center">
          <div>
            <span className="text-xs text-primary font-semibold bg-primary/10 px-2 py-1 rounded inline-flex items-center gap-1.5">
              <span>{CATEGORY_EMOJIS[product.category]}</span>
              <span>{CATEGORY_AR[product.category] ?? product.category}</span>
            </span>
            <h1 className="text-3xl font-bold mt-3 text-foreground">{product.name}</h1>
          </div>

          {product.description && (
            <p className="text-muted-foreground leading-relaxed">{product.description}</p>
          )}

          <div className="text-4xl font-bold text-primary">{formatIQD(product.price)}</div>

          <div>
            {product.inStock ? (
              <span className="inline-flex items-center gap-2 text-sm font-medium text-green-400 bg-green-400/10 px-3 py-1.5 rounded-full">
                <span className="h-2 w-2 rounded-full bg-green-400"></span>
                متوفر في المخزن
              </span>
            ) : (
              <span className="inline-flex items-center gap-2 text-sm font-medium text-destructive bg-destructive/10 px-3 py-1.5 rounded-full">
                <span className="h-2 w-2 rounded-full bg-destructive"></span>
                غير متوفر حالياً
              </span>
            )}
          </div>

          <div className="pt-2 border-t border-border text-xs text-muted-foreground">
            تمت الإضافة بتاريخ {new Date(product.createdAt).toLocaleDateString("ar-IQ")}
          </div>
        </div>
      </div>
    </div>
  );
}
