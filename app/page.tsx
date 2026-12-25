"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { useRouter } from "next/navigation";
import {
  Bell,
  ChevronLeft,
  CircleHelp,
  Clock3,
  Command,
  LayoutDashboard,
  Menu,
  Moon,
  Search,
  ShieldCheck,
  Sun,
  X,
} from "lucide-react";
import { dashboardModules, type ModuleId } from "@/lib/navigation";
import { moduleViewPermission } from "@/lib/permissions";
import { useCurrentAccess } from "@/features/auth/use-current-access";
import { Overview } from "@/features/dashboard/overview";
import { ResourceWorkspace } from "@/features/modules/resource-workspace";
import PermissionCenter from "@/features/permissions/permission-center";
import { getSupabaseBrowserClient } from "@/features/permissions/data/supabase-browser";

const groupLabels = {
  main: "عام",
  operations: "العمليات",
  management: "الإدارة",
} as const;

export default function Home() {
  const accessState = useCurrentAccess();
  const router = useRouter();
  const [activeModule, setActiveModule] = useState<ModuleId>("overview");
  const [darkMode, setDarkMode] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [today, setToday] = useState("");

  useEffect(() => {
    const storedTheme = window.localStorage.getItem("apg-theme");
    const prefersDark = window.matchMedia(
      "(prefers-color-scheme: dark)",
    ).matches;
    const shouldUseDark = storedTheme ? storedTheme === "dark" : prefersDark;
    setDarkMode(shouldUseDark);
    document.documentElement.classList.toggle("dark", shouldUseDark);
    setToday(
      new Intl.DateTimeFormat("ar-EG", { dateStyle: "full" }).format(
        new Date(),
      ),
    );
  }, []);

  if (accessState.status === "loading") {
    return <AccessStatus title="جارٍ التحقق من الجلسة والصلاحيات..." />;
  }

  if (accessState.status === "error") {
    return (
      <AccessStatus
        title="تعذر إثبات صلاحيات الحساب"
        description={accessState.message}
        actionLabel="تسجيل الخروج"
        onAction={async () => {
          await getSupabaseBrowserClient().auth.signOut();
          router.replace("/login");
          router.refresh();
        }}
      />
    );
  }

  const { access } = accessState;
  const effectivePermissions = access.permissions;
  const accessibleModules = dashboardModules.filter((module) => {
    if (access.isSystemAdmin) return true;
    if (module.id === "permissions") {
      return (
        effectivePermissions.includes("permissions.positions") ||
        effectivePermissions.includes("permissions.assignments")
      );
    }
    const requiredPermission = moduleViewPermission[module.id];
    return requiredPermission !== undefined && effectivePermissions.includes(requiredPermission);
  });
  const safeActiveModule = accessibleModules.some((module) => module.id === activeModule)
    ? activeModule
    : accessibleModules[0]?.id;

  if (!safeActiveModule) {
    return (
      <AccessStatus
        title="لا توجد وحدات متاحة للحساب"
        description="لم يتم منح الحساب صلاحيات عرض. لم تُقرأ بيانات تشغيلية."
        actionLabel="تسجيل الخروج"
        onAction={async () => {
          await getSupabaseBrowserClient().auth.signOut();
          router.replace("/login");
          router.refresh();
        }}
      />
    );
  }

  function toggleTheme() {
    const nextDarkMode = !darkMode;
    setDarkMode(nextDarkMode);
    document.documentElement.classList.toggle("dark", nextDarkMode);
    window.localStorage.setItem("apg-theme", nextDarkMode ? "dark" : "light");
  }

  function navigateTo(moduleId: ModuleId) {
    setActiveModule(moduleId);
    setMobileMenuOpen(false);
    setSearchOpen(false);
    setNotificationsOpen(false);
  }

  const activeItem = accessibleModules.find(
    (module) => module.id === safeActiveModule,
  );
  const filteredModules = accessibleModules
    .filter((module) => module.label.includes(searchQuery.trim()))
    .slice(0, 6);

  return (
    <div className="min-h-screen bg-[#F5F3F0] text-[#302820] transition-colors duration-200 dark:bg-[#171512] dark:text-[#f4efe8]">
      {mobileMenuOpen && (
        <button
          aria-label="إغلاق القائمة"
          className="fixed inset-0 z-40 bg-black/40 backdrop-blur-[2px] lg:hidden"
          onClick={() => setMobileMenuOpen(false)}
        />
      )}

      <aside
        className={`fixed inset-y-0 right-0 z-50 flex w-[280px] flex-col border-l border-[#e9e3dc] bg-white transition-transform duration-300 dark:border-white/10 dark:bg-[#201d19] lg:translate-x-0 ${mobileMenuOpen ? "translate-x-0" : "translate-x-full lg:translate-x-0"}`}
        aria-label="القائمة الرئيسية"
      >
        <div className="flex h-[88px] items-center justify-between border-b border-[#f0ece7] px-6 dark:border-white/10">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#5A3A22] text-[#f3d9ab] shadow-sm">
              <span className="text-[15px] font-extrabold tracking-wide">
                APG
              </span>
            </div>
            <div>
              <p className="text-sm font-extrabold text-[#3b2b20] dark:text-white">
                APG Dashboard
              </p>
              <p className="mt-0.5 text-[10px] font-semibold text-[#9b8d80]">
                الإدارة المؤسسية
              </p>
            </div>
          </div>
          <button
            className="rounded-lg p-2 text-[#8d8176] hover:bg-[#f5f3f0] lg:hidden dark:hover:bg-white/10"
            onClick={() => setMobileMenuOpen(false)}
            aria-label="إغلاق القائمة"
          >
            <X size={18} />
          </button>
        </div>

        <div className="px-4 pt-5">
          <div className="flex items-center gap-3 rounded-2xl bg-[#f7f4f0] p-3 dark:bg-white/[0.04]">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white text-[#5A3A22] shadow-sm dark:bg-white/10 dark:text-[#d9b98e]">
              <Building2Icon />
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate text-xs font-bold">الشركة العربية</p>
              <p className="mt-1 truncate text-[10px] text-[#95877b]">
                للزجاج الدوائي
              </p>
            </div>
            <ChevronLeft size={15} className="text-[#a4988c]" />
          </div>
        </div>

        <nav
          className="custom-scrollbar flex-1 overflow-y-auto px-3 pb-5 pt-5"
          aria-label="وحدات النظام"
        >
          {(["main", "operations", "management"] as const).map((group) => {
            const items = accessibleModules.filter(
              (module) => module.group === group,
            );
            return (
              <div key={group} className="mb-5">
                <p className="mb-2 px-3 text-[10px] font-bold tracking-wide text-[#a69b90]">
                  {groupLabels[group]}
                </p>
                <div className="space-y-1">
                  {items.map((item) => {
                    const Icon = item.icon;
                    const selected = item.id === safeActiveModule;
                    return (
                      <button
                        key={item.id}
                        onClick={() => navigateTo(item.id)}
                        aria-current={selected ? "page" : undefined}
                        className={`group flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-right text-[12px] font-semibold transition-colors ${selected ? "bg-[#5A3A22] text-white shadow-md shadow-[#5A3A22]/15" : "text-[#766b61] hover:bg-[#f7f4f0] hover:text-[#4b392b] dark:text-[#c4b9ae] dark:hover:bg-white/[0.06] dark:hover:text-white"}`}
                      >
                        <Icon size={17} strokeWidth={selected ? 2.2 : 1.8} />
                        <span className="flex-1">{item.label}</span>
                        {selected && (
                          <span className="h-1.5 w-1.5 rounded-full bg-[#e7c58e]" />
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </nav>

        <div className="border-t border-[#f0ece7] p-4 dark:border-white/10">
          <div className="rounded-2xl bg-[#f7f4f0] p-3.5 dark:bg-white/[0.04]">
            <div className="mb-2 flex items-center gap-2 text-[#5A3A22] dark:text-[#d9b98e]">
              <CircleHelp size={15} />
              <span className="text-[11px] font-bold">تحتاج مساعدة؟</span>
            </div>
            <p className="text-[10px] leading-5 text-[#8e8277]">
              تواصل مع مسؤول النظام للحصول على الدعم.
            </p>
          </div>
          <p className="mt-3 text-center text-[9px] text-[#aa9f95]">
            APG Enterprise · الإصدار التأسيسي
          </p>
        </div>
      </aside>

      <div className="min-h-screen lg:pr-[280px]">
        <header className="sticky top-0 z-30 flex h-[76px] items-center justify-between border-b border-[#e9e3dc] bg-[#F5F3F0]/90 px-4 backdrop-blur-xl dark:border-white/10 dark:bg-[#171512]/90 sm:px-7 lg:px-9">
          <div className="flex min-w-0 items-center gap-3">
            <button
              className="rounded-xl border border-[#e9e3dc] bg-white p-2.5 text-[#5A3A22] lg:hidden dark:border-white/10 dark:bg-white/[0.04] dark:text-[#d9b98e]"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="فتح القائمة"
            >
              <Menu size={18} />
            </button>
            <div className="min-w-0">
              <div className="flex items-center gap-2 text-[10px] font-semibold text-[#9b8d80]">
                <span>APG</span>
                <span>/</span>
                <span className="truncate">{activeItem?.label}</span>
              </div>
              <h1 className="mt-0.5 truncate text-base font-extrabold text-[#34271e] dark:text-white sm:text-lg">
                {activeItem?.label}
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            <div className="hidden items-center gap-2 rounded-xl border border-[#e9e3dc] bg-white px-3 py-2 text-[10px] text-[#8e8277] dark:border-white/10 dark:bg-white/[0.04] sm:flex">
              <Clock3 size={14} />
              <span>{today || "..."}</span>
            </div>
            <button
              className="hidden rounded-xl border border-[#e9e3dc] bg-white p-2.5 text-[#8e8277] transition hover:text-[#5A3A22] dark:border-white/10 dark:bg-white/[0.04] dark:hover:text-white sm:block"
              aria-label="البحث في وحدات النظام"
              aria-expanded={searchOpen}
              onClick={() => {
                setSearchOpen((open) => !open);
                setNotificationsOpen(false);
              }}
            >
              <Search size={17} />
            </button>
            <button
              className="relative hidden rounded-xl border border-[#e9e3dc] bg-white p-2.5 text-[#8e8277] transition hover:text-[#5A3A22] dark:border-white/10 dark:bg-white/[0.04] dark:hover:text-white sm:block"
              aria-label="الإشعارات"
              aria-expanded={notificationsOpen}
              onClick={() => {
                setNotificationsOpen((open) => !open);
                setSearchOpen(false);
              }}
            >
              <Bell size={17} />
              <span className="absolute left-2 top-2 h-1.5 w-1.5 rounded-full bg-[#C49A55]" />
            </button>
            <button
              onClick={toggleTheme}
              className="rounded-xl border border-[#e9e3dc] bg-white p-2.5 text-[#8e8277] transition hover:text-[#5A3A22] dark:border-white/10 dark:bg-white/[0.04] dark:hover:text-[#e7c58e]"
              aria-label={
                darkMode ? "تفعيل الوضع الفاتح" : "تفعيل الوضع الداكن"
              }
              title={darkMode ? "الوضع الفاتح" : "الوضع الداكن"}
            >
              {darkMode ? <Sun size={17} /> : <Moon size={17} />}
            </button>
            <button
              type="button"
              onClick={async () => {
                const { error } = await getSupabaseBrowserClient().auth.signOut();
                if (error) return;
                router.replace("/login");
                router.refresh();
              }}
              className="mr-1 hidden h-9 w-9 items-center justify-center rounded-xl bg-[#e9ddcf] text-xs font-extrabold text-[#5A3A22] dark:bg-[#5A3A22]/40 dark:text-[#e7c58e] sm:flex"
              aria-label={`تسجيل الخروج${access.email ? `: ${access.email}` : ""}`}
              title={access.email ?? "تسجيل الخروج"}
            >
              {access.email?.slice(0, 1).toLocaleUpperCase("ar-EG") ?? "خ"}
            </button>
          </div>
          {searchOpen && (
            <div
              className="absolute left-4 top-[68px] z-50 w-[min(92vw,360px)] rounded-2xl border border-[#ebe5de] bg-white p-3 shadow-xl dark:border-white/10 dark:bg-[#201d19] sm:left-7 lg:left-9"
              role="dialog"
              aria-label="البحث في الوحدات"
            >
              <label
                htmlFor="module-search"
                className="mb-2 block px-1 text-[10px] font-bold text-[#766b61] dark:text-[#c4b9ae]"
              >
                انتقل إلى وحدة
              </label>
              <div className="flex items-center gap-2 rounded-xl bg-[#f7f4f0] px-3 dark:bg-white/[0.05]">
                <Search size={15} className="text-[#9b8d80]" />
                <input
                  id="module-search"
                  autoFocus
                  value={searchQuery}
                  onChange={(event) => setSearchQuery(event.target.value)}
                  placeholder="ابحث باسم الوحدة..."
                  className="h-10 w-full bg-transparent text-xs outline-none placeholder:text-[#aa9f95]"
                />
              </div>
              <div className="mt-2 max-h-64 overflow-y-auto">
                {filteredModules.length ? (
                  filteredModules.map((module) => {
                    const Icon = module.icon;
                    return (
                      <button
                        key={module.id}
                        onClick={() => navigateTo(module.id)}
                        className="flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-right text-[11px] font-semibold text-[#5b5047] hover:bg-[#f7f4f0] dark:text-[#e7ded4] dark:hover:bg-white/[0.06]"
                      >
                        <Icon size={15} />
                        {module.label}
                      </button>
                    );
                  })
                ) : (
                  <p className="px-2 py-4 text-center text-[10px] text-[#95877b]">
                    لا توجد وحدة بهذا الاسم
                  </p>
                )}
              </div>
            </div>
          )}
          {notificationsOpen && (
            <div
              className="absolute left-4 top-[68px] z-50 w-[min(92vw,320px)] rounded-2xl border border-[#ebe5de] bg-white p-4 shadow-xl dark:border-white/10 dark:bg-[#201d19] sm:left-7 lg:left-9"
              role="status"
            >
              <p className="text-xs font-extrabold">الإشعارات</p>
              <p className="mt-2 text-[10px] leading-5 text-[#95877b]">
                لا توجد إشعارات بعد. ستظهر هنا التنبيهات الفعلية بعد ربط مصادرها
                والتحقق من الصلاحيات.
              </p>
            </div>
          )}
        </header>

        <main className="mx-auto max-w-[1600px] px-4 py-6 sm:px-7 sm:py-8 lg:px-9">
          <AnimatePresence mode="wait">
            {safeActiveModule === "overview" ? (
              <motion.div
                key="overview"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -5 }}
                transition={{ duration: 0.2 }}
              >
                <section className="relative mb-6 overflow-hidden rounded-[24px] bg-[#5A3A22] px-6 py-7 text-white shadow-xl shadow-[#5A3A22]/10 sm:px-8 sm:py-8">
                  <div className="absolute -left-10 -top-24 h-64 w-64 rounded-full border border-white/[0.08]" />
                  <div className="absolute -left-2 -top-16 h-48 w-48 rounded-full border border-white/[0.08]" />
                  <div className="absolute bottom-0 left-[30%] h-36 w-36 rounded-full bg-[#C49A55]/10 blur-3xl" />
                  <div className="relative flex flex-col justify-between gap-6 sm:flex-row sm:items-center">
                    <div>
                      <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.08] px-3 py-1 text-[10px] font-semibold text-[#ead8bd]">
                        <Command size={12} /> بوابة الإدارة المؤسسية
                      </div>
                      <h2 className="text-xl font-extrabold sm:text-2xl">
                        أهلاً بك في لوحة إدارة APG
                      </h2>
                      <p className="mt-2 max-w-xl text-xs leading-6 text-white/70 sm:text-sm">
                        متابعة عمليات الشركة ومواردها من بيانات Supabase الفعلية،
                        مع تحقق الوصول قبل تحميل كل وحدة.
                      </p>
                    </div>
                    <div className="flex shrink-0 items-center gap-3 rounded-2xl border border-white/15 bg-white/[0.08] px-4 py-3">
                      <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#C49A55]/20 text-[#f0d6a9]">
                        <LayoutDashboard size={19} />
                      </div>
                      <div>
                        <p className="text-[10px] text-white/60">حالة المنصة</p>
                        <p className="mt-1 text-xs font-bold">
                          {access.isSystemAdmin ? "مسؤول النظام" : "وصول مقيّد بالصلاحيات"}
                        </p>
                      </div>
                    </div>
                  </div>
                </section>

                <div className="mb-6 flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
                  <div>
                    <h2 className="text-sm font-extrabold text-[#3b2e24] dark:text-[#f4efe8]">
                      نظرة عامة
                    </h2>
                    <p className="mt-1 text-[11px] text-[#95877b]">
                      بيانات فعلية من Supabase وفق الصلاحيات النشطة
                    </p>
                  </div>
                  <div className="text-[10px] font-semibold text-[#a09489]">
                    {today}
                  </div>
                </div>

                <section className="mb-6" aria-label="ملخص المؤشرات">
                  <Overview permissions={effectivePermissions} />
                </section>
              </motion.div>
            ) : (
              <motion.section
                key={safeActiveModule}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -5 }}
                transition={{ duration: 0.2 }}
                className="flex min-h-[65vh] flex-col items-center justify-center rounded-[24px] border border-[#ebe5de] bg-white px-6 text-center dark:border-white/10 dark:bg-[#201d19]"
              >
                <div className="mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-[#f4ede6] text-[#5A3A22] dark:bg-[#5A3A22]/30 dark:text-[#d9b98e]">
                  {activeItem && <activeItem.icon size={27} />}
                </div>
                <span className="mb-2 rounded-full bg-[#f7f4f0] px-3 py-1 text-[9px] font-bold text-[#8c7c6d] dark:bg-white/[0.05] dark:text-[#c1b5a9]">
                  وحدة محمية بصلاحيات الحساب
                </span>
                <h2 className="text-lg font-extrabold">{activeItem?.label}</h2>
                {safeActiveModule === "permissions" ? (
                  <div className="mt-5 w-full text-right">
                    <PermissionCenter />
                  </div>
                ) : safeActiveModule === "settings" ? (
                  <div className="mt-5 w-full text-right">
                    <SettingsPanel email={access.email} />
                  </div>
                ) : (
                  <div className="mt-5 w-full text-right">
                    <ResourceWorkspace
                      moduleId={safeActiveModule}
                      permissions={effectivePermissions}
                    />
                  </div>
                )}
              </motion.section>
            )}
          </AnimatePresence>
          <footer className="flex flex-col items-center justify-between gap-2 py-6 text-[9px] text-[#aa9f95] sm:flex-row">
            <span>
              © {new Date().getFullYear()} الشركة العربية للزجاج الدوائي
            </span>
            <span>نظام الإدارة المؤسسية APG</span>
          </footer>
        </main>
      </div>
    </div>
  );
}

function Building2Icon() {
  return <span className="text-base font-black leading-none">ش</span>;
}

function AccessStatus({
  title,
  description,
  actionLabel,
  onAction,
}: {
  title: string;
  description?: string;
  actionLabel?: string;
  onAction?: () => void | Promise<void>;
}) {
  return (
    <main className="flex min-h-screen items-center justify-center bg-[#F5F3F0] px-4 py-10 text-[#302820] dark:bg-[#171512] dark:text-[#f4efe8]">
      <section className="w-full max-w-xl rounded-3xl border border-[#ebe5de] bg-white p-6 text-center shadow-xl shadow-[#3b2e24]/5 dark:border-white/10 dark:bg-[#201d19] sm:p-8">
        <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-[#fffaf1] text-[#C47A25] dark:bg-[#C47A25]/10">
          <ShieldCheck size={22} />
        </div>
        <h1 className="text-base font-extrabold">{title}</h1>
        {description && (
          <p className="mt-3 text-[11px] leading-6 text-[#82766b] dark:text-[#c1b5a9]">
            {description}
          </p>
        )}
        {actionLabel && onAction && (
          <button
            type="button"
            onClick={() => void onAction()}
            className="mt-5 rounded-xl bg-[#5A3A22] px-4 py-2.5 text-[10px] font-bold text-white hover:bg-[#704a2c]"
          >
            {actionLabel}
          </button>
        )}
      </section>
    </main>
  );
}

function SettingsPanel({ email }: { email: string | null }) {
  const router = useRouter();
  const [message, setMessage] = useState("");
  const projectUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const projectHost = projectUrl
    ? new URL(projectUrl).host
    : "غير مهيأ";

  async function signOut() {
    const { error } = await getSupabaseBrowserClient().auth.signOut();
    if (error) {
      setMessage(`تعذر تسجيل الخروج: ${error.message}`);
      return;
    }
    router.replace("/login");
    router.refresh();
  }

  return (
    <section className="mx-auto max-w-3xl space-y-4">
      <article className="rounded-2xl border border-[#ebe5de] bg-white p-5 dark:border-white/10 dark:bg-[#201d19]">
        <h2 className="text-sm font-extrabold">جلسة المستخدم</h2>
        <dl className="mt-4 grid gap-3 sm:grid-cols-2">
          <div className="rounded-xl bg-[#faf8f5] p-3 dark:bg-white/[0.035]">
            <dt className="text-[9px] text-[#95877b]">البريد المسجل</dt>
            <dd className="mt-1 break-all text-[10px] font-bold" dir="ltr">
              {email ?? "غير متاح"}
            </dd>
          </div>
          <div className="rounded-xl bg-[#faf8f5] p-3 dark:bg-white/[0.035]">
            <dt className="text-[9px] text-[#95877b]">مشروع Supabase</dt>
            <dd className="mt-1 break-all font-mono text-[10px] font-bold" dir="ltr">
              {projectHost}
            </dd>
          </div>
        </dl>
      </article>

      <article className="rounded-2xl border border-[#ead8b8] bg-[#fffaf1] p-5 text-[#765629] dark:border-[#C49A55]/25 dark:bg-[#C49A55]/[0.08] dark:text-[#e6c48e]">
        <h2 className="text-xs font-extrabold">حالة مراجعة الأمان</h2>
        <p className="mt-2 text-[10px] leading-5">
          واجهة الإدارة لا تستخدم Service Role Key، وتتحقق من الجلسة والصلاحيات
          قبل تحميل الوحدات. طُبقت سياسات RLS وتقييد EXECUTE على Supabase؛
          صور الموظفين والرئيس في حاويات خاصة وتُعرض بروابط موقعة قصيرة الأجل.
          يلزم إنشاء مسؤول Web Admin واختبار حسابات بأدوار مختلفة قبل الإطلاق.
        </p>
      </article>

      {message && <p className="text-[10px] text-red-700" role="alert">{message}</p>}
      <button
        type="button"
        onClick={() => void signOut()}
        className="rounded-xl border border-[#e9e3dc] bg-white px-4 py-2.5 text-[10px] font-bold text-[#5A3A22] hover:bg-[#f7f4f0] dark:border-white/10 dark:bg-[#201d19] dark:text-[#e6c48e]"
      >
        تسجيل الخروج
      </button>
    </section>
  );
}
