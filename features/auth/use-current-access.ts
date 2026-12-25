"use client";

import { useEffect, useState } from "react";
import { getSupabaseBrowserClient } from "@/features/permissions/data/supabase-browser";

export type CurrentAccess = {
  userId: string;
  email: string | null;
  isSystemAdmin: boolean;
  permissions: string[];
};

export type CurrentAccessState =
  | { status: "loading" }
  | { status: "error"; message: string }
  | { status: "ready"; access: CurrentAccess };

export function useCurrentAccess(): CurrentAccessState {
  const [state, setState] = useState<CurrentAccessState>({ status: "loading" });

  useEffect(() => {
    let active = true;

    async function load() {
      try {
        const supabase = getSupabaseBrowserClient();
        const {
          data: { user },
          error: userError,
        } = await supabase.auth.getUser();
        if (userError) throw userError;
        if (!user) {
          throw new Error("انتهت الجلسة. سجّل الدخول مرة أخرى.");
        }

        const [
          { data: isSystemAdmin, error: adminError },
          { data: permissions, error: permissionError },
        ] = await Promise.all([
          supabase.rpc("web_is_system_admin"),
          supabase.rpc("web_my_permissions"),
        ]);

        if (adminError || permissionError) {
          throw new Error(
            "نظام صلاحيات Web Admin غير مهيأ في قاعدة البيانات. لم يتم تحميل أي بيانات تشغيلية. يلزم مراجعة Migration الصلاحيات وتطبيقه.",
          );
        }
        if (typeof isSystemAdmin !== "boolean" || !Array.isArray(permissions)) {
          throw new Error("أعادت قاعدة البيانات نتيجة صلاحيات غير صالحة.");
        }

        if (active) {
          setState({
            status: "ready",
            access: {
              userId: user.id,
              email: user.email ?? null,
              isSystemAdmin,
              permissions: [...new Set(permissions)],
            },
          });
        }
      } catch (cause) {
        if (!active) return;
        setState({
          status: "error",
          message:
            cause instanceof Error
              ? cause.message
              : "تعذر التحقق من صلاحيات المستخدم.",
        });
      }
    }

    void load();
    return () => {
      active = false;
    };
  }, []);

  return state;
}
