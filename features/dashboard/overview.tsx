"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Activity,
  Banknote,
  Building2,
  CarFront,
  LoaderCircle,
  PackageCheck,
  RefreshCw,
  UsersRound,
  Warehouse,
} from "lucide-react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
} from "recharts";
import { getSupabaseBrowserClient } from "@/features/permissions/data/supabase-browser";

type OverviewData = {
  metrics: {
    key: string;
    label: string;
    value: number;
    icon: typeof UsersRound;
    color: string;
  }[];
  loadingByDay: { day: string; count: number }[];
  recentActivity: {
    id: number;
    action: string;
    entity_type: string;
    entity_id: string | null;
    created_at: string;
  }[];
  updatedAt: string;
};

const metricDefinitions = [
  {
    permission: "employees.view",
    table: "employees",
    label: "الموظفون",
    icon: UsersRound,
    color: "#5A3A22",
  },
  {
    permission: "departments.view",
    table: "departments",
    label: "الأقسام",
    icon: Building2,
    color: "#746291",
  },
  {
    permission: "inventory.view",
    table: "glass_products",
    label: "المنتجات",
    icon: PackageCheck,
    color: "#39734A",
  },
  {
    permission: "loading.view",
    table: "car",
    label: "السيارات الحالية",
    icon: CarFront,
    color: "#C47A25",
  },
  {
    permission: "waiting.view",
    table: "waiting_cars",
    label: "سيارات الانتظار",
    icon: Activity,
    color: "#8b6242",
  },
  {
    permission: "storage.view",
    table: "new_storage",
    label: "عمليات التخزين",
    icon: Warehouse,
    color: "#39734A",
  },
  {
    permission: "salaries.view",
    table: "salary_details",
    label: "سجلات الرواتب",
    icon: Banknote,
    color: "#746291",
  },
] as const;

export function Overview({ permissions }: { permissions: string[] }) {
  const [data, setData] = useState<OverviewData | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const permissionKey = useMemo(
    () => [...permissions].sort().join("|"),
    [permissions],
  );

  const load = useCallback(async (quiet = false) => {
    if (quiet) setRefreshing(true);
    else setLoading(true);
    setError("");

    try {
      const supabase = getSupabaseBrowserClient();
      const allowed = new Set(permissionKey.split("|").filter(Boolean));
      const visibleMetrics = metricDefinitions.filter((metric) =>
        allowed.has(metric.permission),
      );

      const metricResults = await Promise.all(
        visibleMetrics.map(async (metric) => {
          const { count, error: queryError } = await supabase
            .from(metric.table)
            .select("id", { count: "exact", head: true });
          if (queryError) throw queryError;
          if (count === null) {
            throw new Error(`لم تُرجع قاعدة البيانات عدد سجلات ${metric.label}.`);
          }
          return {
            key: metric.table,
            label: metric.label,
            value: count,
            icon: metric.icon,
            color: metric.color,
          };
        }),
      );

      const loadingByDay = allowed.has("history.view") || allowed.has("storage.view")
        ? await loadLoadingChart(supabase)
        : [];
      const recentActivity = allowed.has("permissions.audit")
        ? await loadRecentActivity(supabase)
        : [];

      setData({
        metrics: metricResults,
        loadingByDay,
        recentActivity,
        updatedAt: new Date().toISOString(),
      });
    } catch (cause) {
      setError(
        cause instanceof Error
          ? cause.message
          : "تعذر تحميل مؤشرات لوحة التحكم من Supabase.",
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [permissionKey]);

  useEffect(() => {
    let supabase: ReturnType<typeof getSupabaseBrowserClient>;
    try {
      supabase = getSupabaseBrowserClient();
    } catch (cause) {
      setLoading(false);
      setError(
        cause instanceof Error
          ? cause.message
          : "تعذر تهيئة اتصال Supabase.",
      );
      return;
    }

    void load();

    const channel = supabase
      .channel("apg-admin-overview")
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "departments" },
        () => void load(true),
      )
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "employees" },
        () => void load(true),
      )
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "glass_products" },
        () => void load(true),
      )
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "car" },
        () => void load(true),
      )
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "waiting_cars" },
        () => void load(true),
      )
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "new_storage" },
        () => void load(true),
      )
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "salary_details" },
        () => void load(true),
      )
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "web_admin_audit_log" },
        () => void load(true),
      )
      .subscribe();
    const refreshInterval = window.setInterval(() => void load(true), 60_000);

    return () => {
      window.clearInterval(refreshInterval);
      void supabase.removeChannel(channel);
    };
  }, [load]);

  if (loading && !data) {
    return (
      <div
        className="flex min-h-72 flex-col items-center justify-center gap-3 rounded-2xl border border-[#ebe5de] bg-white text-[#82766b] dark:border-white/10 dark:bg-[#201d19] dark:text-[#c4b9ae]"
        role="status"
      >
        <LoaderCircle size={24} className="animate-spin text-[#8b6242]" />
        <p className="text-xs font-semibold">جارٍ تحميل بيانات APG الفعلية...</p>
      </div>
    );
  }

  return (
    <section className="space-y-5">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
        <div>
          <h2 className="text-xl font-extrabold text-[#34271e] dark:text-white">
            نظرة عامة
          </h2>
          <p className="mt-1 text-[11px] text-[#95877b]">
            مؤشرات مباشرة من جداول Supabase التي تسمح صلاحياتك بقراءتها.
          </p>
        </div>
        <button
          type="button"
          onClick={() => void load(true)}
          disabled={refreshing}
          className="inline-flex w-fit items-center gap-2 rounded-xl border border-[#e9e3dc] bg-white px-3 py-2 text-[10px] font-bold text-[#5A3A22] disabled:cursor-wait disabled:opacity-50 dark:border-white/10 dark:bg-white/[0.04] dark:text-[#e6c48e]"
        >
          <RefreshCw size={13} className={refreshing ? "animate-spin" : ""} />
          تحديث البيانات
        </button>
      </div>

      {error && (
        <div
          role="alert"
          className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-[11px] leading-5 text-red-800 dark:border-red-500/30 dark:bg-red-500/10 dark:text-red-200"
        >
          تعذر تحميل المؤشرات: {error}
        </div>
      )}

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {data?.metrics.map((metric) => {
          const Icon = metric.icon;
          return (
            <article
              key={metric.key}
              className="rounded-2xl border border-[#ebe5de] bg-white p-4 shadow-sm dark:border-white/10 dark:bg-[#201d19]"
            >
              <div className="flex items-center justify-between gap-3">
                <span className="text-[10px] font-semibold text-[#82766b] dark:text-[#c1b5a9]">
                  {metric.label}
                </span>
                <span
                  className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#f4ede6] dark:bg-white/[0.06]"
                  style={{ color: metric.color }}
                >
                  <Icon size={16} />
                </span>
              </div>
              <p className="mt-3 text-2xl font-extrabold">
                {metric.value.toLocaleString("ar-EG")}
              </p>
              <p className="mt-1 text-[9px] text-[#a09489]">
                من البيانات المسموح بها لحسابك
              </p>
            </article>
          );
        })}
        {!data?.metrics.length && (
          <div className="rounded-2xl border border-dashed border-[#d9cfc4] bg-white/60 p-5 text-[11px] text-[#82766b] dark:border-white/15 dark:bg-white/[0.02] dark:text-[#c4b9ae]">
            لا توجد مؤشرات متاحة للصلاحيات المسندة إلى حسابك.
          </div>
        )}
      </div>

      <article className="rounded-2xl border border-[#ebe5de] bg-white p-4 dark:border-white/10 dark:bg-[#201d19] sm:p-5">
        <div className="mb-4 flex items-start justify-between gap-3">
          <div>
            <h3 className="text-xs font-extrabold">عمليات التخزين خلال 7 أيام</h3>
            <p className="mt-1 text-[10px] text-[#9b8d80]">
              عدد سجلات new_storage حسب وقت التحميل المسجل.
            </p>
          </div>
          <Activity size={16} className="text-[#8b6242]" />
        </div>
        {data?.loadingByDay.length ? (
          <div className="h-64 w-full" dir="ltr">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data.loadingByDay} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
                <CartesianGrid stroke="#eee8e1" strokeDasharray="4 4" vertical={false} />
                <XAxis dataKey="day" tickLine={false} axisLine={false} tick={{ fontSize: 10 }} />
                <Tooltip
                  cursor={{ fill: "rgba(196,154,85,0.08)" }}
                  formatter={(value) => [Number(value).toLocaleString("ar-EG"), "عمليات"]}
                />
                <Bar dataKey="count" fill="#C49A55" radius={[6, 6, 0, 0]} maxBarSize={36} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        ) : (
          <div className="flex min-h-40 items-center justify-center text-center text-[10px] text-[#95877b]">
            لا توجد بيانات تخزين خلال الفترة، أو لا تملك صلاحية عرضها.
          </div>
        )}
        <p className="mt-2 text-left text-[9px] text-[#aa9f95]" dir="ltr">
          {data ? `آخر تحديث: ${new Date(data.updatedAt).toLocaleTimeString("ar-EG")}` : ""}
        </p>
      </article>
      {data?.recentActivity.length ? (
        <article className="rounded-2xl border border-[#ebe5de] bg-white p-4 dark:border-white/10 dark:bg-[#201d19] sm:p-5">
          <h3 className="text-xs font-extrabold">أحدث العمليات الإدارية</h3>
          <ul className="mt-3 divide-y divide-[#eee8e1] dark:divide-white/10">
            {data.recentActivity.map((event) => (
              <li
                key={event.id}
                className="flex flex-wrap items-center justify-between gap-2 py-2 text-[10px]"
              >
                <span className="font-bold">{event.action}</span>
                <span className="text-[#82766b] dark:text-[#c1b5a9]">
                  {event.entity_type}
                  {event.entity_id ? ` · ${event.entity_id}` : ""}
                </span>
                <time className="text-[#aa9f95]" dateTime={event.created_at}>
                  {new Date(event.created_at).toLocaleString("ar-EG")}
                </time>
              </li>
            ))}
          </ul>
        </article>
      ) : null}
    </section>
  );
}

async function loadLoadingChart(supabase: ReturnType<typeof getSupabaseBrowserClient>) {
  const today = new Date();
  const start = new Date(today);
  start.setDate(today.getDate() - 6);
  start.setHours(0, 0, 0, 0);

  const { data, error } = await supabase
    .from("new_storage")
    .select("loaded_at")
    .gte("loaded_at", start.toISOString());
  if (error) throw error;

  const days = Array.from({ length: 7 }, (_, index) => {
    const date = new Date(start);
    date.setDate(start.getDate() + index);
    return {
      key: date.toISOString().slice(0, 10),
      day: new Intl.DateTimeFormat("ar-EG", { weekday: "short" }).format(date),
      count: 0,
    };
  });
  const dayCounts = new Map(days.map((day) => [day.key, day]));

  for (const row of data) {
    if (!row.loaded_at) continue;
    const key = new Date(row.loaded_at).toISOString().slice(0, 10);
    const day = dayCounts.get(key);
    if (day) day.count += 1;
  }

  return days.map(({ day, count }) => ({ day, count }));
}

async function loadRecentActivity(
  supabase: ReturnType<typeof getSupabaseBrowserClient>,
) {
  const { data, error } = await supabase
    .from("web_admin_audit_log")
    .select("id,action,entity_type,entity_id,created_at")
    .order("created_at", { ascending: false })
    .limit(5);
  if (error) throw error;
  return data;
}
