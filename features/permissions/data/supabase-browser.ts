"use client";

import { createBrowserClient } from "@supabase/ssr";
import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/types/database.types";
import { PermissionsDataError } from "./errors";

let browserClient: SupabaseClient<Database> | undefined;

export function getSupabaseBrowserClient(): SupabaseClient<Database> {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
  const publicKey =
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY?.trim() ||
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim();

  if (!url || !publicKey) {
    throw new PermissionsDataError(
      "not-configured",
      "اتصال Supabase غير مهيأ: أضف عنوان المشروع والمفتاح العام (publishable/anon) إلى إعدادات البيئة. لم يتم إرسال أي طلب.",
    );
  }

  if (isServiceRoleKey(publicKey)) {
    throw new PermissionsDataError(
      "unsafe-key",
      "تم إيقاف الاتصال: متغير المفتاح العام يحتوي على Service Role Key. لا يُسمح باستخدامه في المتصفح.",
    );
  }

  browserClient ??= createBrowserClient<Database>(url, publicKey, {
    auth: {
      autoRefreshToken: true,
      detectSessionInUrl: true,
      persistSession: true,
    },
  });

  return browserClient;
}

function isServiceRoleKey(key: string) {
  if (key.startsWith("sb_secret_") || key.startsWith("sb_service_role_")) return true;
  const payload = key.split(".")[1];
  if (!payload) return false;

  try {
    const decoded = atob(payload.replace(/-/g, "+").replace(/_/g, "/"));
    const claims: unknown = JSON.parse(decoded);
    return typeof claims === "object" && claims !== null && "role" in claims && claims.role === "service_role";
  } catch (error) {
    if (error instanceof SyntaxError || error instanceof DOMException) {
      throw new PermissionsDataError("invalid-public-key", "تعذر التحقق من صيغة مفتاح Supabase العام.");
    }
    throw error;
  }
}
