import { useState, useRef, useEffect } from "react";
import { Link, useLocation } from "wouter";
import { useCart } from "@/context/cart";
import { CartSidebar } from "@/components/cart-sidebar";
import logoImg from "@assets/IMG_20260608_202615_248_1780939598298.jpg";

const WHATSAPP_NUMBER = "9647880545149";

const CATEGORIES = [
  { id: "laptops",     nameAr: "لاب توب",  emoji: "💻" },
  { id: "accessories", nameAr: "ملحقات",   emoji: "🖱️" },
  { id: "controllers", nameAr: "دركسون",   emoji: "🛞" },
  { id: "monitors",    nameAr: "شاشات",    emoji: "🖥️" },
  { id: "builds",      nameAr: "تجميعات",  emoji: "⚙️" },
];

export function Layout({ children }: { children: React.ReactNode }) {
  const [location] = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const { totalItems, openCart } = useCart();

  const isAdmin = location.startsWith("/admin");

  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, []);

  if (isAdmin) {
    return <div className="min-h-screen bg-background text-foreground dark flex flex-col">{children}</div>;
  }

  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col font-sans dark" dir="rtl">
      {/* Ticker */}
      <div className="bg-primary text-primary-foreground overflow-hidden w-full relative z-50">
        <div className="whitespace-nowrap py-1.5 font-bold text-sm flex gap-12 animate-marquee items-center">
          <span>⚡ توصيل سريع لكل المحافظات العراق</span>
          <span>🎧 دعم بعد البيع</span>
          <span>⚡ توصيل سريع لكل المحافظات العراق</span>
          <span>🎧 دعم بعد البيع</span>
          <span>⚡ توصيل سريع لكل المحافظات العراق</span>
          <span>🎧 دعم بعد البيع</span>
        </div>
      </div>

      {/* Header */}
      <header className="sticky top-0 z-40 w-full border-b border-border bg-card/90 backdrop-blur-md shadow-sm">
        <div className="container mx-auto px-4 h-16 flex items-center justify-between">
          {/* Logo — right in RTL, nudged slightly left */}
          <Link href="/" className="flex items-center gap-3 transition-opacity hover:opacity-80 mr-4">
            <span className="text-2xl font-bold tracking-tight lowercase">mortal</span>
            <img src={logoImg} alt="mortal store" className="h-10 w-10 object-contain rounded-md" />
          </Link>

          {/* Left side actions */}
          <div className="flex items-center gap-2">
            {/* Cart button */}
            <button
              onClick={openCart}
              className="relative w-9 h-9 flex items-center justify-center rounded-lg hover:bg-muted transition-colors"
              aria-label="السلة"
            >
              <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" />
              </svg>
              {totalItems > 0 && (
                <span className="absolute -top-1 -right-1 bg-primary text-primary-foreground text-xs font-bold rounded-full h-4 w-4 flex items-center justify-center">
                  {totalItems}
                </span>
              )}
            </button>

            {/* 3-dot menu */}
            <div className="relative" ref={menuRef}>
              <button
                onClick={() => setMenuOpen((v) => !v)}
                className="w-10 h-10 flex flex-col items-center justify-center gap-[5px] rounded-lg hover:bg-muted transition-colors"
                aria-label="القائمة"
              >
                <span className="w-1.5 h-1.5 rounded-full bg-foreground"></span>
                <span className="w-1.5 h-1.5 rounded-full bg-foreground"></span>
                <span className="w-1.5 h-1.5 rounded-full bg-foreground"></span>
              </button>

              {menuOpen && (
                <div className="absolute left-0 top-12 w-56 bg-card border border-border rounded-2xl shadow-2xl z-50 p-3 space-y-1" dir="rtl">
                  {/* Home link first */}
                  <Link href="/" onClick={() => setMenuOpen(false)}>
                    <div className="flex items-center gap-3 px-3 py-3 rounded-xl hover:bg-primary/10 hover:text-primary border border-transparent hover:border-primary/20 transition-all cursor-pointer">
                      <span className="text-lg">🏠</span>
                      <span className="font-semibold text-base">الرئيسية</span>
                    </div>
                  </Link>
                  <div className="border-t border-border my-1 mx-1" />
                  <p className="text-xs text-muted-foreground font-semibold px-2 pb-1 pt-1">الأقسام</p>
                  {CATEGORIES.map((cat) => (
                    <Link
                      key={cat.id}
                      href={`/category/${cat.id}`}
                      onClick={() => setMenuOpen(false)}
                    >
                      <div className="flex items-center gap-3 px-3 py-3 rounded-xl hover:bg-primary/10 hover:text-primary border border-transparent hover:border-primary/20 transition-all cursor-pointer">
                        <span className="text-lg">{cat.emoji}</span>
                        <span className="font-semibold text-base">{cat.nameAr}</span>
                      </div>
                    </Link>
                  ))}
                  <div className="border-t border-border my-1 mx-1" />
                  <Link href="/admin/login" onClick={() => setMenuOpen(false)}>
                    <div className="flex items-center gap-3 px-3 py-2.5 rounded-xl hover:bg-muted transition-colors cursor-pointer">
                      <span className="text-lg">🔐</span>
                      <span className="text-sm text-muted-foreground font-medium">تسجيل دخول الإدارة</span>
                    </div>
                  </Link>
                </div>
              )}
            </div>
          </div>
        </div>
      </header>

      <main className="flex-1 container mx-auto px-4 py-8">
        {children}
      </main>

      {/* Footer */}
      <footer className="border-t border-border bg-card py-10 mt-12">
        <div className="container mx-auto px-4 flex flex-col items-center gap-4 text-center">
          <p className="font-bold text-2xl text-primary lowercase">mortal</p>
          <p className="text-sm text-muted-foreground">متجر عراقي متخصص بالمنتجات التقنية</p>
          <a
            href={`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent("مرحباً، أريد التواصل معكم")}`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 bg-[#25D366] hover:bg-[#1ebe5d] text-white font-bold px-5 py-2.5 rounded-xl transition-colors text-sm"
          >
            <svg viewBox="0 0 24 24" className="h-4 w-4 fill-current" xmlns="http://www.w3.org/2000/svg">
              <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/>
            </svg>
            تواصل معنا
          </a>
        </div>
      </footer>

      {/* Floating WhatsApp button */}
      <a
        href={`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent("مرحباً، أريد الاستفسار")}`}
        target="_blank"
        rel="noopener noreferrer"
        className="fixed bottom-6 left-6 z-50 bg-[#25D366] hover:bg-[#1ebe5d] text-white rounded-full w-14 h-14 flex items-center justify-center shadow-lg transition-transform hover:scale-110"
        aria-label="واتساب"
      >
        <svg viewBox="0 0 24 24" className="h-7 w-7 fill-current" xmlns="http://www.w3.org/2000/svg">
          <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/>
        </svg>
      </a>

      <CartSidebar />
    </div>
  );
}
