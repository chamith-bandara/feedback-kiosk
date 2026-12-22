"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { Download, Filter, MessageSquare, Star, Trash2 } from "lucide-react";
import { feedbackRepo } from "@/lib/feedbackStore";
import { EN } from "@/lib/i18n";
import { RATINGS, SERVICES, type Feedback, type Rating, type ServiceType } from "@/lib/types";

const RATING_COLORS: Record<Rating, string> = {
  5: "#2E9E36",
  4: "#8CC63F",
  3: "#FFD200",
  2: "#F39200",
  1: "#E62020",
};
const SERVICE_COLORS: Record<ServiceType, string> = {
  connection: "#6C002C",
  billing: "#EAB308",
  fault: "#C2410C",
  meter: "#0F766E",
  support: "#1D4ED8",
  other: "#64748B",
};

type TimeRange = "1d" | "7d" | "1m" | "3m" | "all";
const TIME_RANGES: { key: TimeRange; label: string; days?: number }[] = [
  { key: "1d", label: "1 Day", days: 1 },
  { key: "7d", label: "7 Days", days: 7 },
  { key: "1m", label: "1 Month", days: 30 },
  { key: "3m", label: "3 Months", days: 90 },
  { key: "all", label: "All" },
];

const CSV_OPTIONS: { key: TimeRange; label: string; suffix: string }[] = [
  { key: "1d", label: "Today (1 Day)", suffix: "today" },
  { key: "7d", label: "Last 7 Days", suffix: "last_7_days" },
  { key: "1m", label: "Last Month", suffix: "last_month" },
  { key: "3m", label: "Last 3 Months", suffix: "last_3_months" },
  { key: "all", label: "All Time", suffix: "all" },
];

const avg = (xs: number[]) => (xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : 0);

function filterByRange(items: Feedback[], range: TimeRange): Feedback[] {
  const selected = TIME_RANGES.find((t) => t.key === range);
  const cutoff = selected?.days ? Date.now() - selected.days * 24 * 60 * 60 * 1000 : 0;
  return cutoff ? items.filter((d) => new Date(d.createdAt).getTime() >= cutoff) : items;
}

function csvCell(v: string | number): string {
  return `"${String(v).replace(/"/g, '""')}"`;
}

export default function AdminPage() {
  const router = useRouter();
  const [data, setData] = useState<Feedback[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [timeRange, setTimeRange] = useState<TimeRange>("all");
  const [pieRange, setPieRange] = useState<TimeRange>("all");
  const [tableRange, setTableRange] = useState<TimeRange>("all");
  const [showTableFilter, setShowTableFilter] = useState(false);
  const [totalRange, setTotalRange] = useState<TimeRange>("all");
  const [showTotalFilter, setShowTotalFilter] = useState(false);
  const [showCsvMenu, setShowCsvMenu] = useState(false);
  const [showClearConfirm, setShowClearConfirm] = useState(false);
  const [clearing, setClearing] = useState(false);

  const totalFilterRef = useRef<HTMLDivElement>(null);
  const csvMenuRef = useRef<HTMLDivElement>(null);
  const tableFilterBtnRef = useRef<HTMLButtonElement>(null);
  const tableFilterPanelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!showTotalFilter && !showCsvMenu && !showTableFilter) return;
    const onPointerDown = (e: PointerEvent) => {
      const target = e.target as Node;
      if (showTotalFilter && !totalFilterRef.current?.contains(target)) {
        setShowTotalFilter(false);
      }
      if (showCsvMenu && !csvMenuRef.current?.contains(target)) {
        setShowCsvMenu(false);
      }
      if (
        showTableFilter &&
        !tableFilterBtnRef.current?.contains(target) &&
        !tableFilterPanelRef.current?.contains(target)
      ) {
        setShowTableFilter(false);
      }
    };
    document.addEventListener("pointerdown", onPointerDown);
    return () => document.removeEventListener("pointerdown", onPointerDown);
  }, [showTotalFilter, showCsvMenu, showTableFilter]);

  const refresh = useCallback(async () => {
    setRefreshing(true);
    try {
      setData(await feedbackRepo.list());
      setLoaded(true);
    } catch {
      router.replace("/admin/login");
    } finally {
      setRefreshing(false);
    }
  }, [router]);

  async function handleLogout() {
    await fetch("/api/admin/logout", { method: "POST" });
    router.replace("/admin/login");
    router.refresh();
  }

  useEffect(() => {
    refresh();
  }, [refresh]);

  const stats = useMemo(() => {
    const totalFiltered = filterByRange(data, totalRange);
    return {
      total: totalFiltered.length,
      avgOverall: avg(data.map((d) => d.rating)),
    };
  }, [data, totalRange]);

  const barData = useMemo(() => {
    const filtered = filterByRange(data, timeRange);
    const total = filtered.length;
    return RATINGS.map((r) => {
      const count = filtered.filter((d) => d.rating === r).length;
      return {
        rating: r,
        name: EN.ratingLabels[r],
        value: total ? +((count / total) * 100).toFixed(1) : 0,
        count,
      };
    });
  }, [data, timeRange]);

  const pieData = useMemo(() => {
    const filtered = filterByRange(data, pieRange);
    const total = filtered.length;
    return SERVICES.map((s) => {
      const count = filtered.filter((d) => d.service === s).length;
      return {
        key: s,
        name: EN.services[s],
        value: total ? +((count / total) * 100).toFixed(1) : 0,
        count,
      };
    }).filter((x) => x.count > 0);
  }, [data, pieRange]);

  const tableData = useMemo(() => filterByRange(data, tableRange), [data, tableRange]);

  function exportCsv(range: TimeRange) {
    const filtered = filterByRange(data, range);
    const suffix = CSV_OPTIONS.find((o) => o.key === range)?.suffix ?? range;
    const header = [
      "Account / Mobile No", "Timestamp", "Service",
      "Satisfaction Rating", "Comment",
    ];
    const rows = filtered.map((d) => [
      d.contact ?? "",
      new Date(d.createdAt).toLocaleString(),
      EN.services[d.service],
      EN.ratingLabels[d.rating],
      d.comment,
    ]);
    const csv = [header, ...rows].map((r) => r.map(csvCell).join(",")).join("\r\n");
    // BOM so Excel reads Sinhala/Tamil correctly
    const blob = new Blob(["\ufeff" + csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `edl_feedback_log_${suffix}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    setShowCsvMenu(false);
  }

  async function confirmClearAll() {
    setClearing(true);
    try {
      await feedbackRepo.clear();
      setShowClearConfirm(false);
      await refresh();
    } finally {
      setClearing(false);
    }
  }

  return (
    <main className="min-h-screen bg-warm pb-12">
      <header className="bg-maroon text-white shadow-lg">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-6 py-4">
          <div className="flex items-center gap-3">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <div className="h-[72px] w-36 shrink-0 overflow-hidden rounded-xl bg-white px-2.5 py-1.5">
              <img src="/logo.png" alt="EDL Logo" className="h-full w-full object-contain" />
            </div>
            <div>
              <h1 className="text-2xl font-extrabold">Feedback Dashboard</h1>
              <p className="text-sm text-gold-bright">Electricity Distribution Lanka (Private) Limited</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={refresh}
              disabled={refreshing}
              className="border-2 border-gold px-4 py-2 font-semibold hover:bg-maroon-dark disabled:opacity-70"
            >
              {refreshing ? "Refreshing..." : "Refresh"}
            </button>
            <button
              type="button"
              onClick={handleLogout}
              className="border-2 border-gold bg-gold px-4 py-2 font-semibold text-maroon-dark hover:bg-gold-bright"
            >
              Logout
            </button>
          </div>
        </div>
      </header>

      <div className="mx-auto mt-8 flex max-w-7xl flex-col gap-8 px-6">
        {/* KPIs */}
        <section className="grid gap-4 md:grid-cols-2">
          <div ref={totalFilterRef} className="border border-gray-300 bg-white p-6">
            <div className="flex items-start justify-between gap-4">
              <div className="flex items-center gap-4">
                <div className="bg-maroon p-3 text-gold">
                  <MessageSquare size={30} />
                </div>
                <div>
                  <p className="text-sm font-semibold uppercase tracking-wide text-gray-500">
                    Total Feedbacks{totalRange !== "all" ? ` (${TIME_RANGES.find((t) => t.key === totalRange)?.label})` : ""}
                  </p>
                  <p className="text-4xl font-extrabold text-maroon">{stats.total}</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowTotalFilter((v) => !v)}
                aria-label="Filter total feedbacks by time range"
                className={`border border-maroon p-1.5 ${
                  showTotalFilter || totalRange !== "all" ? "bg-maroon text-white" : "text-maroon hover:bg-warm"
                }`}
              >
                <Filter size={16} />
              </button>
            </div>
            {showTotalFilter && (
              <div className="mt-4 flex flex-wrap overflow-hidden border-2 border-maroon bg-white text-xs font-semibold">
                {TIME_RANGES.map((t) => (
                  <button
                    key={t.key}
                    type="button"
                    onClick={() => setTotalRange(t.key)}
                    className={`flex-1 px-2 py-1.5 ${totalRange === t.key ? "bg-maroon text-white" : "text-maroon hover:bg-warm"}`}
                  >
                    {t.label}
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="flex items-center gap-4 border border-gray-300 bg-white p-6">
            <div className="bg-maroon p-3 text-gold">
              <Star size={30} />
            </div>
            <div>
              <p className="text-sm font-semibold uppercase tracking-wide text-gray-500">Average Overall Rating</p>
              <p className="text-4xl font-extrabold text-maroon">{stats.avgOverall.toFixed(2)} / 5</p>
            </div>
          </div>
        </section>

        {/* Charts */}
        <section className="grid gap-6 lg:grid-cols-2">
          <div ref={totalFilterRef} className="border border-gray-300 bg-white p-6">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-xl font-bold text-maroon">Satisfaction Rating Distribution</h2>
              <div className="flex overflow-hidden border-2 border-maroon text-xs font-semibold sm:text-sm">
                {TIME_RANGES.map((t) => (
                  <button
                    key={t.key}
                    type="button"
                    onClick={() => setTimeRange(t.key)}
                    className={`px-2.5 py-1 ${timeRange === t.key ? "bg-maroon text-white" : "text-maroon hover:bg-warm"}`}
                  >
                    {t.label}
                  </button>
                ))}
              </div>
            </div>
            <div className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={barData}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} />
                  <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                  <YAxis domain={[0, 100]} tickFormatter={(v) => `${v}%`} />
                  <Tooltip
                    formatter={(value, _name, item) => [
                      `${value}% (${(item.payload as { count?: number })?.count ?? 0})`,
                      "Share",
                    ]}
                  />
                  <Bar dataKey="value" name="Percentage" barSize={48} isAnimationActive={false} radius={[0, 0, 0, 0]}>
                    {barData.map((b) => (
                      <Cell key={b.rating} fill={RATING_COLORS[b.rating]} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div ref={totalFilterRef} className="border border-gray-300 bg-white p-6">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-xl font-bold text-maroon">Feedback by Service Type</h2>
              <div className="flex overflow-hidden border-2 border-maroon text-xs font-semibold sm:text-sm">
                {TIME_RANGES.map((t) => (
                  <button
                    key={t.key}
                    type="button"
                    onClick={() => setPieRange(t.key)}
                    className={`px-2.5 py-1 ${pieRange === t.key ? "bg-maroon text-white" : "text-maroon hover:bg-warm"}`}
                  >
                    {t.label}
                  </button>
                ))}
              </div>
            </div>
            <div className="h-72">
              {pieData.length === 0 ? (
                <p className="flex h-full items-center justify-center text-gray-400">No data yet</p>
              ) : (
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={pieData}
                      dataKey="value"
                      nameKey="name"
                      innerRadius={55}
                      outerRadius={90}
                      paddingAngle={2}
                      label={({ value }) => `${value}%`}
                    >
                      {pieData.map((p) => (
                        <Cell key={p.key} fill={SERVICE_COLORS[p.key]} />
                      ))}
                    </Pie>
                    <Tooltip
                      formatter={(value, _name, item) => [
                        `${value}% (${(item.payload as { count?: number })?.count ?? 0})`,
                        "Share",
                      ]}
                    />
                    <Legend />
                  </PieChart>
                </ResponsiveContainer>
              )}
            </div>
          </div>
        </section>

        {/* Table */}
        <section className="border border-gray-300 bg-white p-6">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-xl font-bold text-maroon">Feedback Log</h2>
            <div className="flex flex-wrap items-center gap-2">
              <button
                ref={tableFilterBtnRef}
                type="button"
                onClick={() => setShowTableFilter((v) => !v)}
                className={`flex items-center gap-2 border-2 border-maroon px-4 py-2 font-semibold ${
                  showTableFilter || tableRange !== "all" ? "bg-maroon text-white" : "text-maroon"
                }`}
              >
                <Filter size={18} />
                Filter{tableRange !== "all" ? `: ${TIME_RANGES.find((t) => t.key === tableRange)?.label}` : ""}
              </button>
              <button
                type="button"
                onClick={() => setShowClearConfirm(true)}
                disabled={!data.length}
                className="flex items-center gap-2 border-2 border-maroon px-4 py-2 font-semibold text-maroon disabled:opacity-40"
              >
                <Trash2 size={18} /> Clear
              </button>
              <div ref={csvMenuRef} className="relative">
                <button
                  type="button"
                  onClick={() => setShowCsvMenu((v) => !v)}
                  disabled={!data.length}
                  className="flex items-center gap-2 bg-maroon px-4 py-2 font-semibold text-white disabled:opacity-40"
                >
                  <Download size={18} /> Export CSV
                </button>
                {showCsvMenu && (
                  <div className="absolute right-0 z-20 mt-1 w-48 border-2 border-maroon bg-white shadow-lg">
                    {CSV_OPTIONS.map((opt) => (
                      <button
                        key={opt.key}
                        type="button"
                        onClick={() => exportCsv(opt.key)}
                        className="block w-full px-4 py-2 text-left text-sm font-semibold text-maroon hover:bg-warm"
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
          {showTableFilter && (
            <div ref={tableFilterPanelRef} className="mb-4 flex flex-wrap items-center gap-2 border border-gray-200 bg-warm p-3">
              <span className="text-sm font-semibold text-maroon">Time Range:</span>
              <div className="flex flex-wrap overflow-hidden border-2 border-maroon bg-white text-xs font-semibold sm:text-sm">
                {TIME_RANGES.map((t) => (
                  <button
                    key={t.key}
                    type="button"
                    onClick={() => setTableRange(t.key)}
                    className={`px-3 py-1.5 ${tableRange === t.key ? "bg-maroon text-white" : "text-maroon hover:bg-warm"}`}
                  >
                    {t.label}
                  </button>
                ))}
              </div>
            </div>
          )}
          <div className="overflow-x-auto">
            <table className="w-full min-w-[820px] text-left text-sm">
              <thead>
                <tr className="bg-maroon text-white">
                  {["Timestamp", "Account / Mobile No", "Service", "Rating", "Comment"].map((h) => (
                    <th key={h} className="px-3 py-3 font-semibold">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {!loaded || tableData.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="px-3 py-10 text-center text-gray-400">
                      {loaded ? "No feedback submitted yet." : "Loading..."}
                    </td>
                  </tr>
                ) : (
                  tableData.map((d, i) => (
                    <tr key={d.id} className={`border-b border-gray-100 ${i % 2 ? "bg-warm" : ""}`}>
                      <td className="whitespace-nowrap px-3 py-2">{new Date(d.createdAt).toLocaleString()}</td>
                      <td className="px-3 py-2">{d.contact ?? <span className="text-gray-300">—</span>}</td>
                      <td className="px-3 py-2">{EN.services[d.service]}</td>
                      <td className="px-3 py-2 font-semibold">{EN.ratingLabels[d.rating]}</td>
                      <td className="max-w-xs px-3 py-2">{d.comment || <span className="text-gray-300">—</span>}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </section>
      </div>

      {showClearConfirm && (
        <div
          onClick={(e) => {
            if (e.target === e.currentTarget && !clearing) setShowClearConfirm(false);
          }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 animate-fadeIn"
          role="dialog"
          aria-modal="true"
          aria-labelledby="clear-confirm-title"
        >
          <div className="w-full max-w-md border-2 border-maroon bg-white shadow-2xl">
            <div className="border-b-4 border-gold bg-maroon px-6 py-4 text-white">
              <h3 id="clear-confirm-title" className="flex items-center gap-2 text-lg font-bold">
                <Trash2 size={20} className="text-gold-bright" />
                Clear All Feedback?
              </h3>
            </div>
            <div className="p-6">
              <p className="text-sm leading-relaxed text-gray-700">
                Are you sure you want to delete all stored feedback records? This action cannot be undone.
              </p>
              <div className="mt-6 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setShowClearConfirm(false)}
                  disabled={clearing}
                  className="border-2 border-maroon px-5 py-2 text-sm font-semibold text-maroon hover:bg-warm disabled:opacity-50"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={confirmClearAll}
                  disabled={clearing}
                  className="bg-maroon px-5 py-2 text-sm font-semibold text-white hover:bg-maroon-dark disabled:opacity-60"
                >
                  {clearing ? "Deleting..." : "Delete All"}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}


