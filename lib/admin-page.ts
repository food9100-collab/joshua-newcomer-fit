import { cookies } from "next/headers";
import { redirect } from "next/navigation";

import { ADMIN_COOKIE_NAME, isValidAdminSession } from "@/lib/admin-auth";

export function requireAdminPage() {
  const token = cookies().get(ADMIN_COOKIE_NAME)?.value;

  if (!isValidAdminSession(token)) {
    redirect("/admin/login");
  }
}

export function redirectToAdminIfLoggedIn() {
  const token = cookies().get(ADMIN_COOKIE_NAME)?.value;

  if (isValidAdminSession(token)) {
    redirect("/admin");
  }
}
