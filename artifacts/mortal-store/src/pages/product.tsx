import { useRoute } from "wouter";
import { useGetProduct } from "@workspace/api-client-react";
import { formatIQD } from "@/lib/format";
import { Button } from "@/components/ui/button";
import { useCart } from "@/context/cart";

const WHATSAPP_NUMBER = "9647880548146";

const CATEGORY_EMOJIS: Record<string, string> = {
  laptops:     "💻",
  accessories: "🖱️",
  controllers: "🛞",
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

function WhatsAppIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-5 w-5 fill-current" xmlns="http://www.w3.org/2000/svg">
      <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/>
    </svg>
  );
}

export default function ProductDetail() {
  const [match, params] = useRoute("/product/:id");
  const productId = Number(params?.id);
  const { addItem } = useCart();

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

  const whatsappMsg = encodeURIComponent(`مرحباً، أريد الاستفسار عن هذا المنتج:\n${product.name}\nالسعر: ${formatIQD(product.price)}`);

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
            <img src={product.imageUrl} alt={product.name} className="object-cover w-full h-full" />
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

          {/* Action buttons */}
          <div className="flex flex-col gap-3 pt-2">
            {product.inStock && (
              <button
                onClick={() => addItem({ id: product.id, name: product.name, price: product.price, imageUrl: product.imageUrl ?? null, category: product.category })}
                className="w-full bg-primary hover:opacity-90 text-primary-foreground font-bold py-3 rounded-xl transition-colors text-base"
              >
                أضف إلى السلة 🛒
              </button>
            )}
            <a
              href={`https://wa.me/${WHATSAPP_NUMBER}?text=${whatsappMsg}`}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full bg-[#25D366] hover:bg-[#1ebe5d] text-white font-bold py-3 rounded-xl transition-colors flex items-center justify-center gap-2 text-base"
            >
              <WhatsAppIcon />
              استفسر عبر واتساب
            </a>
          </div>

          <div className="pt-2 border-t border-border text-xs text-muted-foreground">
            تمت الإضافة بتاريخ {new Date(product.createdAt).toLocaleDateString("ar-IQ")}
          </div>
        </div>
      </div>
    </div>
  );
}
