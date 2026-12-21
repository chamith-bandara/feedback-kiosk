"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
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
import { Download, Filter, MessageSquare, Star, ThumbsUp, Trash2 } from "lucide-react";
import { SmileyFace } from "@/components/SmileyRating";
import { feedbackRepo } from "@/lib/feedbackStore";
import { EN, LANGS } from "@/lib/i18n";
import { RATINGS, RESOLUTIONS, SERVICES, type Feedback } from "@/lib/types";

const MAROON = "#7B1113";
const GOLD = "#F5B800";
const PIE_COLORS = [MAROON, GOLD, "#B8484A", "#FFD000", "#5C0B0D"];
const RES_COLORS: Record<string, string> = { yes: "#2E9E36", partly: "#F5B800", no: "#E62020" };

type TimeRange = "1d" | "7d" | "1m" | "3m" | "all";
const TIME_RANGES: { key: TimeRange; label: string; days?: number }[] = [
  { key: "1d", label: "1 Day", days: 1 },
  { key: "7d", label: "7 Days", days: 7 },
  { key: "1m", label: "1 Month", days: 30 },
  { key: "3m", label: "3 Months", days: 90 },
  { key: "all", label: "All" },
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
  const [data, setData] = useState<Feedback[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [pieMode, setPieMode] = useState<"service" | "resolution">("service");
  const [timeRange, setTimeRange] = useState<TimeRange>("all");
  const [pieRange, setPieRange] = useState<TimeRange>("all");
  const [tableRange, setTableRange] = useState<TimeRange>("all");
  const [showTableFilter, setShowTableFilter] = useState(false);

  const refresh = useCallback(async () => {
    setData(await feedbackRepo.list());
    setLoaded(true);
  }, []);

  useEffect(() => {
    refresh();
    return feedbackRepo.subscribe(refresh);
  }, [refresh]);

  const stats = useMemo(() => {
    const total = data.length;
    const resolvedYes = data.filter((d) => d.resolved === "yes").length;
    return {
      total,
      avgOverall: avg(data.map((d) => d.rating)),
      resolutionRate: total ? (resolvedYes / total) * 100 : 0,
    };
  }, [data]);

  const barData = useMemo(() => {
    const filtered = filterByRange(data, timeRange);
    const total = filtered.length;
    return RATINGS.map((r) => {
      const count = filtered.filter((d) => d.rating === r).length;
      return {
        name: EN.ratingLabels[r],
        value: total ? +((count / total) * 100).toFixed(1) : 0,
        count,
      };
    });
  }, [data, timeRange]);

  const pieData = useMemo(() => {
    const filtered = filterByRange(data, pieRange);
    const total = filtered.length;
    if (pieMode === "service") {
      return SERVICES.map((s) => {
        const count = filtered.filter((d) => d.service === s).length;
        return {
          key: s,
          name: EN.services[s],
          value: total ? +((count / total) * 100).toFixed(1) : 0,
          count,
        };
      }).filter((x) => x.count > 0);
    }
    return RESOLUTIONS.map((r) => {
      const count = filtered.filter((d) => d.resolved === r).length;
      return {
        key: r,
        name: EN.resolutions[r],
        value: total ? +((count / total) * 100).toFixed(1) : 0,
        count,
      };
    }).filter((x) => x.count > 0);
  }, [data, pieMode, pieRange]);

  const tableData = useMemo(() => filterByRange(data, tableRange), [data, tableRange]);

  function exportCsv() {
    const header = [
      "ID", "Timestamp", "Language", "Service",
      "Satisfaction Rating", "Resolved", "Account / Mobile No", "Comment",
    ];
    const rows = tableData.map((d) => [
      d.id,
      new Date(d.createdAt).toLocaleString(),
      LANGS.find((l) => l.code === d.language)?.label ?? d.language,
      EN.services[d.service],
      d.rating,
      EN.resolutions[d.resolved],
      d.contact ?? "",
      d.comment,
    ]);
    const csv = [header, ...rows].map((r) => r.map(csvCell).join(",")).join("\r\n");
    // BOM so Excel reads Sinhala/Tamil correctly
    const blob = new Blob(["\ufeff" + csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `ceb-feedback-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }

  async function clearAll() {
    if (window.confirm("Delete ALL stored feedback? This cannot be undone.")) {
      await feedbackRepo.clear();
      refresh();
    }
  }

  const kpis = [
    { label: "Total Feedbacks", value: String(stats.total), icon: MessageSquare },
    { label: "Average Overall Rating", value: `${stats.avgOverall.toFixed(2)} / 5`, icon: Star },
    { label: "Issue Resolution Rate", value: `${stats.resolutionRate.toFixed(1)}%`, icon: ThumbsUp },
  ];

  return (
    <main className="min-h-screen bg-warm pb-12">
      <header className="bg-maroon text-white shadow-lg">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-6 py-4">
          <div className="flex items-center gap-3">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <div className="h-14 w-24 overflow-hidden rounded-lg bg-white">
              <img src="/logo.png" alt="Logo" className="h-full w-full scale-[1.45] object-cover" />
            </div>
            <div>
              <h1 className="text-2xl font-extrabold">Feedback Dashboard</h1>
              <p className="text-sm text-gold-bright">Ceylon Electricity Board</p>
            </div>
          </div>
          <Link href="/" className="border-2 border-gold px-4 py-2 font-semibold hover:bg-maroon-dark">
            Kiosk
          </Link>
        </div>
      </header>

      <div className="mx-auto mt-8 flex max-w-7xl flex-col gap-8 px-6">
        {/* KPIs */}
        <section className="grid gap-4 md:grid-cols-3">
          {kpis.map(({ label, value, icon: Icon }) => (
            <div key={label} className="flex items-center gap-4 border border-gray-300 bg-white p-6">
              <div className="bg-maroon p-3 text-gold">
                <Icon size={30} />
              </div>
              <div>
                <p className="text-sm font-semibold uppercase tracking-wide text-gray-500">{label}</p>
                <p className="text-4xl font-extrabold text-maroon">{value}</p>
              </div>
            </div>
          ))}
        </section>

        {/* Charts */}
        <section className="grid gap-6 lg:grid-cols-2">
          <div className="border border-gray-300 bg-white p-6">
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
                  <Bar dataKey="value" name="Percentage" fill={MAROON} radius={[0, 0, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="border border-gray-300 bg-white p-6">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-xl font-bold text-maroon">
                {pieMode === "service" ? "Feedback by Service Type" : "Resolution Status"}
              </h2>
              <div className="flex flex-wrap items-center gap-2">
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
                <div className="flex overflow-hidden border-2 border-maroon text-xs font-semibold sm:text-sm">
                  {(["service", "resolution"] as const).map((m) => (
                    <button
                      key={m}
                      type="button"
                      onClick={() => setPieMode(m)}
                      className={`px-3 py-1 capitalize ${pieMode === m ? "bg-maroon text-white" : "text-maroon"}`}
                    >
                      {m}
                    </button>
                  ))}
                </div>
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
                      {pieData.map((p, i) => (
                        <Cell
                          key={p.key}
                          fill={pieMode === "resolution" ? RES_COLORS[p.key] : PIE_COLORS[i % PIE_COLORS.length]}
                        />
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
            <h2 className="text-xl font-bold text-maroon">Feedback Log ({tableData.length})</h2>
            <div className="flex flex-wrap items-center gap-2">
              <button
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
                onClick={clearAll}
                disabled={!data.length}
                className="flex items-center gap-2 border-2 border-maroon px-4 py-2 font-semibold text-maroon disabled:opacity-40"
              >
                <Trash2 size={18} /> Clear
              </button>
              <button
                onClick={exportCsv}
                disabled={!tableData.length}
                className="flex items-center gap-2 bg-maroon px-4 py-2 font-semibold text-white disabled:opacity-40"
              >
                <Download size={18} /> Export CSV
              </button>
            </div>
          </div>
          {showTableFilter && (
            <div className="mb-4 flex flex-wrap items-center gap-2 border border-gray-200 bg-warm p-3">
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
                  {["Timestamp", "Service", "Rating", "Resolved", "Account / Mobile No", "Comment"].map((h) => (
                    <th key={h} className="px-3 py-3 font-semibold">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {!loaded || tableData.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="px-3 py-10 text-center text-gray-400">
                      {loaded ? "No feedback submitted yet." : "Loading..."}
                    </td>
                  </tr>
                ) : (
                  tableData.map((d, i) => (
                    <tr key={d.id} className={`border-b border-gray-100 ${i % 2 ? "bg-warm" : ""}`}>
                      <td className="whitespace-nowrap px-3 py-2">{new Date(d.createdAt).toLocaleString()}</td>
                      <td className="px-3 py-2">{EN.services[d.service]}</td>
                      <td className="px-3 py-2">
                        <span className="flex items-center gap-1 font-semibold">
                          <SmileyFace value={d.rating} size={22} /> {EN.ratingLabels[d.rating]}
                        </span>
                      </td>
                      <td className="px-3 py-2">{EN.resolutions[d.resolved]}</td>
                      <td className="px-3 py-2">{d.contact ?? <span className="text-gray-300">—</span>}</td>
                      <td className="max-w-xs px-3 py-2">{d.comment || <span className="text-gray-300">—</span>}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </main>
  );
}


