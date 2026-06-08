import { Link } from "wouter";

export default function NotFound() {
  return (
    <div className="min-h-[60vh] w-full flex items-center justify-center">
      <div className="text-center space-y-4">
        <p className="text-7xl">🔍</p>
        <h1 className="text-3xl font-bold text-foreground">الصفحة غير موجودة</h1>
        <p className="text-muted-foreground">الصفحة التي تبحث عنها غير موجودة أو تم نقلها.</p>
        <Link href="/">
          <button className="mt-4 bg-primary text-primary-foreground font-bold px-6 py-2.5 rounded-lg hover:opacity-90 transition">
            الرجوع للرئيسية
          </button>
        </Link>
      </div>
    </div>
  );
}
