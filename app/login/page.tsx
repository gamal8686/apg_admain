"use client";

import { FormEvent, Suspense, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { AlertCircle, LoaderCircle, ShieldCheck } from "lucide-react";
import { getSupabaseBrowserClient } from "@/features/permissions/data/supabase-browser";

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <main className="flex min-h-screen items-center justify-center bg-[#F5F3F0] dark:bg-[#171512]">
          <span className="text-xs text-[#82766b]">جارٍ فتح صفحة الدخول...</span>
        </main>
      }
    >
      <LoginForm />
    </Suspense>
  );
}

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function signIn(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError("");

    try {
      const supabase = getSupabaseBrowserClient();
      const { error: signInError } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });

      if (signInError) {
        setError("تعذر تسجيل الدخول. راجع البريد الإلكتروني وكلمة المرور.");
        return;
      }

      router.replace("/");
      router.refresh();
    } catch (cause) {
      setError(
        cause instanceof Error
          ? cause.message
          : "تعذر الاتصال بخدمة تسجيل الدخول.",
      );
    } finally {
      setBusy(false);
    }
  }

  const setupRequired = searchParams.get("setup") === "supabase";
  const sessionError = searchParams.get("error") === "session";

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#F5F3F0] px-4 py-10 text-[#302820] dark:bg-[#171512] dark:text-[#f4efe8]">
      <section className="w-full max-w-md rounded-3xl border border-[#ebe5de] bg-white p-6 shadow-xl shadow-[#3b2e24]/5 dark:border-white/10 dark:bg-[#201d19] sm:p-8">
        <div className="mb-6 flex items-center gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#5A3A22] text-[#f3d9ab]">
            <ShieldCheck size={22} />
          </div>
          <div>
            <p className="text-sm font-extrabold">APG Admin</p>
            <p className="mt-1 text-[10px] text-[#95877b]">
              تسجيل الدخول إلى لوحة الإدارة
            </p>
          </div>
        </div>

        <h1 className="text-xl font-extrabold">تسجيل الدخول</h1>
        <p className="mt-2 text-xs leading-6 text-[#82766b] dark:text-[#c1b5a9]">
          استخدم حساب Supabase الخاص بك. لا تُحمّل بيانات الإدارة قبل نجاح فحص الصلاحيات.
        </p>

        {(setupRequired || sessionError || error) && (
          <div
            className="mt-5 flex items-start gap-2 rounded-xl border border-[#ead8b8] bg-[#fffaf1] p-3 text-[10px] leading-5 text-[#765629] dark:border-[#C49A55]/25 dark:bg-[#C49A55]/[0.08] dark:text-[#e6c48e]"
            role="alert"
          >
            <AlertCircle size={15} className="mt-0.5 shrink-0" />
            <span>
              {setupRequired
                ? "إعداد Supabase غير مكتمل. أضف عنوان المشروع والمفتاح العام إلى متغيرات البيئة."
                : sessionError
                  ? "انتهت الجلسة أو تعذر التحقق منها. سجّل الدخول مرة أخرى."
                  : error}
            </span>
          </div>
        )}

        <form onSubmit={signIn} className="mt-6 space-y-4">
          <label className="block text-[11px] font-bold">
            البريد الإلكتروني
            <input
              required
              type="email"
              autoComplete="username"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              dir="ltr"
              className="mt-2 h-11 w-full rounded-xl border border-[#e9e3dc] bg-white px-3 text-left text-sm outline-none focus:border-[#C49A55] dark:border-white/10 dark:bg-white/[0.03]"
            />
          </label>
          <label className="block text-[11px] font-bold">
            كلمة المرور
            <input
              required
              type="password"
              autoComplete="current-password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              dir="ltr"
              className="mt-2 h-11 w-full rounded-xl border border-[#e9e3dc] bg-white px-3 text-left text-sm outline-none focus:border-[#C49A55] dark:border-white/10 dark:bg-white/[0.03]"
            />
          </label>
          <button
            type="submit"
            disabled={busy || setupRequired}
            className="flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-[#5A3A22] text-xs font-bold text-white transition hover:bg-[#704a2c] disabled:cursor-not-allowed disabled:opacity-55"
          >
            {busy && <LoaderCircle size={16} className="animate-spin" />}
            {busy ? "جارٍ التحقق..." : "دخول"}
          </button>
        </form>
        <p className="mt-5 text-center text-[9px] leading-5 text-[#a09489]">
          لا تُستخدم مفاتيح الخدمة في المتصفح. يلزم حساب مرتبط بمسؤول Web Admin أو منصب مفعّل.
        </p>
      </section>
    </main>
  );
}
