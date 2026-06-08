import { useRoute, useLocation } from "wouter";
import { useGetProduct } from "@workspace/api-client-react";
import { Package, ArrowLeft } from "lucide-react";
import { formatIQD } from "@/lib/format";
import { Button } from "@/components/ui/button";

export default function ProductDetail() {
  const [match, params] = useRoute("/product/:id");
  const [, navigate] = useLocation();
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
        <Package className="h-12 w-12 mx-auto mb-4 text-muted-foreground opacity-50" />
        <p className="text-lg text-muted-foreground">Product not found.</p>
        <Button variant="outline" className="mt-4" onClick={() => navigate("/")}>
          Back to home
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
        <ArrowLeft className="h-4 w-4" />
        Back
      </button>

      <div className="grid md:grid-cols-2 gap-12">
        <div className="aspect-square bg-card border border-border rounded-2xl overflow-hidden flex items-center justify-center p-8">
          {product.imageUrl ? (
            <img
              src={product.imageUrl}
              alt={product.name}
              className="object-contain w-full h-full"
            />
          ) : (
            <Package className="h-24 w-24 text-muted-foreground opacity-30" />
          )}
        </div>

        <div className="space-y-6 flex flex-col justify-center">
          <div>
            <span className="text-xs text-primary font-semibold uppercase tracking-wider bg-primary/10 px-2 py-1 rounded">
              {product.category}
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
                In Stock
              </span>
            ) : (
              <span className="inline-flex items-center gap-2 text-sm font-medium text-destructive bg-destructive/10 px-3 py-1.5 rounded-full">
                <span className="h-2 w-2 rounded-full bg-destructive"></span>
                Out of Stock
              </span>
            )}
          </div>

          <div className="pt-2 border-t border-border text-xs text-muted-foreground">
            Added {new Date(product.createdAt).toLocaleDateString("en-IQ")}
          </div>
        </div>
      </div>
    </div>
  );
}
