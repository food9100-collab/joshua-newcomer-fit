import { AdminNavPanel } from "@/components/admin-nav-panel";
import { requireAdminPage } from "@/lib/admin-page";

export default function AdminPage() {
  requireAdminPage();

  return (
    <main className="space-y-6">
      <section className="rounded-2xl border border-border/70 bg-white/85 p-6 shadow-sm">
        <h1 className="text-3xl font-semibold">관리자 대시보드</h1>
        <p className="mt-2 text-sm text-muted-foreground">본문 편집, 기록 조회, CSV 다운로드를 수행할 수 있습니다.</p>
      </section>

      <AdminNavPanel />
    </main>
  );
}
