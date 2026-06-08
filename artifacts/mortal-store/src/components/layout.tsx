import { Link, useLocation } from "wouter";
import { User } from "lucide-react";
import logoImg from "@assets/IMG_20260608_202615_248_1780939598298.jpg";

export function Layout({ children }: { children: React.ReactNode }) {
  const [location] = useLocation();
  const isAdmin = location.startsWith("/admin");

  if (isAdmin) {
    return <div className="min-h-screen bg-background text-foreground dark flex flex-col">{children}</div>;
  }

  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col font-sans dark">
      <div className="bg-primary text-primary-foreground overflow-hidden w-full relative z-50">
        <div className="whitespace-nowrap py-1.5 font-bold text-sm flex gap-12 animate-marquee items-center" dir="rtl">
          <span>⚡ توصيل سريع لكل المحافظات العراق</span>
          <span>✓ شغل نظيف</span>
          <span>🎧 دعم بعد البيع</span>
          <span>⚡ توصيل سريع لكل المحافظات العراق</span>
          <span>✓ شغل نظيف</span>
          <span>🎧 دعم بعد البيع</span>
          <span>⚡ توصيل سريع لكل المحافظات العراق</span>
          <span>✓ شغل نظيف</span>
          <span>🎧 دعم بعد البيع</span>
        </div>
      </div>

      <header className="sticky top-0 z-40 w-full border-b border-border bg-card/90 backdrop-blur-md shadow-sm">
        <div className="container mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-6">
            <Link href="/" className="flex items-center gap-3 transition-opacity hover:opacity-80">
              <img src={logoImg} alt="mortal store" className="h-10 w-10 object-contain rounded-md" />
              <span className="text-2xl font-bold tracking-tight lowercase">mortal</span>
            </Link>
          </div>
          
          <div className="flex items-center gap-4">
            <Link href="/admin" className="text-muted-foreground hover:text-primary transition-colors flex items-center gap-2 text-sm font-medium">
              <User className="h-5 w-5" />
              <span>Admin</span>
            </Link>
          </div>
        </div>
      </header>

      <main className="flex-1 container mx-auto px-4 py-8">
        {children}
      </main>

      <footer className="border-t border-border bg-card py-12 mt-12">
        <div className="container mx-auto px-4 text-center text-muted-foreground">
          <p className="lowercase font-bold text-2xl text-primary mb-2">mortal</p>
          <p className="text-sm">Premium Iraqi Tech Store. Baghdad, Basra.</p>
        </div>
      </footer>
    </div>
  );
}