import { useState, useRef, useEffect } from "react";
import { Link, useLocation } from "wouter";
import logoImg from "@assets/IMG_20260608_202615_248_1780939598298.jpg";

const CATEGORIES = [
  { id: "laptops",     nameAr: "لاب توب",  emoji: "💻" },
  { id: "accessories", nameAr: "ملحقات",   emoji: "🖱️" },
  { id: "controllers", nameAr: "دركسون",   emoji: "🎮" },
  { id: "monitors",    nameAr: "شاشات",    emoji: "🖥️" },
  { id: "builds",      nameAr: "تجميعات",  emoji: "⚙️" },
];

export function Layout({ children }: { children: React.ReactNode }) {
  const [location] = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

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

      {/* Header — RTL: logo on right, menu on left */}
      <header className="sticky top-0 z-40 w-full border-b border-border bg-card/90 backdrop-blur-md shadow-sm">
        <div className="container mx-auto px-4 h-16 flex items-center justify-between">
          {/* Logo — first in HTML = right side in RTL */}
          <Link href="/" className="flex items-center gap-3 transition-opacity hover:opacity-80">
            <span className="text-2xl font-bold tracking-tight lowercase">mortal</span>
            <img src={logoImg} alt="mortal store" className="h-10 w-10 object-contain rounded-md" />
          </Link>

          {/* 3-dot menu — second in HTML = left side in RTL */}
          <div className="relative" ref={menuRef}>
            <button
              onClick={() => setMenuOpen((v) => !v)}
              className="w-9 h-9 flex flex-col items-center justify-center gap-1.5 rounded-lg hover:bg-muted transition-colors"
              aria-label="القائمة"
            >
              <span className="w-1 h-1 rounded-full bg-foreground"></span>
              <span className="w-1 h-1 rounded-full bg-foreground"></span>
              <span className="w-1 h-1 rounded-full bg-foreground"></span>
            </button>

            {menuOpen && (
              <div className="absolute right-0 top-12 w-52 bg-card border border-border rounded-xl shadow-xl overflow-hidden z-50">
                <div className="px-3 pt-3 pb-1">
                  <p className="text-xs text-muted-foreground font-medium">الأقسام</p>
                </div>
                {CATEGORIES.map((cat) => (
                  <Link
                    key={cat.id}
                    href={`/category/${cat.id}`}
                    onClick={() => setMenuOpen(false)}
                  >
                    <div className="flex items-center gap-3 px-3 py-2.5 hover:bg-muted transition-colors cursor-pointer">
                      <span className="text-xl">{cat.emoji}</span>
                      <span className="text-sm font-medium">{cat.nameAr}</span>
                    </div>
                  </Link>
                ))}
                <div className="border-t border-border mx-3 my-1" />
                <Link href="/admin/login" onClick={() => setMenuOpen(false)}>
                  <div className="flex items-center gap-3 px-3 py-2.5 hover:bg-muted transition-colors cursor-pointer mb-1">
                    <span className="text-xl">🔐</span>
                    <span className="text-sm font-medium text-muted-foreground">تسجيل دخول الإدارة</span>
                  </div>
                </Link>
              </div>
            )}
          </div>
        </div>
      </header>

      <main className="flex-1 container mx-auto px-4 py-8">
        {children}
      </main>

      {/* Footer */}
      <footer className="border-t border-border bg-card py-12 mt-12">
        <div className="container mx-auto px-4 text-center">
          <p className="font-bold text-2xl text-primary mb-6 lowercase">mortal</p>
          <div className="flex items-center justify-center gap-8 flex-wrap">
            {CATEGORIES.map((cat) => (
              <Link key={cat.id} href={`/category/${cat.id}`}>
                <div className="flex flex-col items-center gap-2 group cursor-pointer">
                  <span className="text-3xl group-hover:scale-110 transition-transform">{cat.emoji}</span>
                  <span className="text-sm text-muted-foreground group-hover:text-primary transition-colors">{cat.nameAr}</span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </footer>
    </div>
  );
}
