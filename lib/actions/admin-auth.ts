"use server";

import { redirect } from "next/navigation";
import { createAdminSupabaseClient } from "@/lib/supabase/admin";
import { verifyPassword } from "@/lib/auth/password";
import { createAdminSession, destroyAdminSession } from "@/lib/auth/session";
import type { Admin } from "@/lib/types";

export interface AdminLoginResult {
  ok: boolean;
  error?: string;
}

export async function loginAdmin(formData: FormData): Promise<AdminLoginResult> {
  const login = String(formData.get("login") ?? "").trim();
  const password = String(formData.get("password") ?? "");

  if (!login || !password) {
    return { ok: false, error: "Введите логин и пароль." };
  }

  const supabase = createAdminSupabaseClient();
  const { data, error } = await supabase
    .from("admins")
    .select("id, login, password_hash")
    .eq("login", login)
    .maybeSingle<Pick<Admin, "id" | "login" | "password_hash">>();

  if (error || !data || !verifyPassword(password, data.password_hash)) {
    return { ok: false, error: "Неверный логин или пароль." };
  }

  await createAdminSession(data.id, data.login);
  return { ok: true };
}

export async function logoutAdmin() {
  await destroyAdminSession();
  redirect("/admin/login");
}
