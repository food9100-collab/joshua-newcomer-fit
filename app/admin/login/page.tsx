import { AdminLoginForm } from "@/components/admin-login-form";
import { redirectToAdminIfLoggedIn } from "@/lib/admin-page";

export default function AdminLoginPage() {
  redirectToAdminIfLoggedIn();

  return (
    <main className="space-y-4">
      <header className="space-y-1">
        <h1 className="text-2xl font-semibold">릴레이 성경통독 관리자</h1>
        <p className="text-sm text-muted-foreground">관리 기능 접근을 위해 로그인하세요.</p>
      </header>
      <AdminLoginForm />
    </main>
  );
}
