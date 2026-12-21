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
import { BarChart3, Download, MessageSquare, Star, ThumbsUp, Trash2 } from "lucide-react";
import { SmileyFace } from "@/components/SmileyRating";
import { feedbackRepo } from "@/lib/feedbackStore";
import { EN, LANGS } from "@/lib/i18n";
import { RATINGS, RESOLUTIONS, SERVICES, type Feedback } from "@/lib/types";

const MAROON = "#7B1113";
const GOLD = "#F5B800";
const PIE_COLORS = [MAROON, GOLD, "#B8484A", "#FFD000", "#5C0B0D"];
const RES_COLORS: Record<string, string> = { yes: "#2E9E36", partly: "#F5B800", no: "#7B1113" };

const avg = (xs: number[]) => (xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : 0);

function csvCell(v: string | number): string {
  return `"${String(v).replace(/"/g, '""')}"`;
}

export default function AdminPage() {
  const [data, setData] = useState<Feedback[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [pieMode, setPieMode] = useState<"service" | "resolution">("service");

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

  const barData = useMemo(
    () =>
      RATINGS.map((r) => ({
        name: EN.ratingLabels[r],
        value: data.filter((d) => d.rating === r).length,
      })),
    [data],
  );

  const pieData = useMemo(() => {
    if (pieMode === "service") {
      return SERVICES.map((s) => ({
        key: s,
        name: EN.services[s],
        value: data.filter((d) => d.service === s).length,
      })).filter((x) => x.value > 0);
    }
    return RESOLUTIONS.map((r) => ({
      key: r,
      name: EN.resolutions[r],
      value: data.filter((d) => d.resolved === r).length,
    })).filter((x) => x.value > 0);
  }, [data, pieMode]);

  function exportCsv() {
    const header = [
      "ID", "Timestamp", "Language", "Service",
      "Satisfaction Rating", "Resolved", "Account / Mobile No", "Comment",
    ];
    const rows = data.map((d) => [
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
            <h2 className="mb-4 flex items-center gap-2 text-xl font-bold text-maroon">
              <BarChart3 size={22} /> Satisfaction Rating Distribution
            </h2>
            <div className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={barData}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} />
                  <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                  <YAxis allowDecimals={false} />
                  <Tooltip />
                  <Bar dataKey="value" name="Responses" fill={MAROON} radius={[0, 0, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="border border-gray-300 bg-white p-6">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-xl font-bold text-maroon">
                {pieMode === "service" ? "Feedback by Service Type" : "Resolution Status"}
              </h2>
              <div className="flex overflow-hidden border-2 border-maroon text-sm font-semibold">
                {(["service", "resolution"] as const).map((m) => (
                  <button
                    key={m}
                    onClick={() => setPieMode(m)}
                    className={`px-3 py-1 capitalize ${pieMode === m ? "bg-maroon text-white" : "text-maroon"}`}
                  >
                    {m}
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
                    <Pie data={pieData} dataKey="value" nameKey="name" innerRadius={60} outerRadius={100} paddingAngle={2}>
                      {pieData.map((p, i) => (
                        <Cell
                          key={p.key}
                          fill={pieMode === "resolution" ? RES_COLORS[p.key] : PIE_COLORS[i % PIE_COLORS.length]}
                        />
                      ))}
                    </Pie>
                    <Tooltip />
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
            <h2 className="text-xl font-bold text-maroon">All Feedback ({data.length})</h2>
            <div className="flex gap-2">
              <button
                onClick={clearAll}
                disabled={!data.length}
                className="flex items-center gap-2 border-2 border-maroon px-4 py-2 font-semibold text-maroon disabled:opacity-40"
              >
                <Trash2 size={18} /> Clear
              </button>
              <button
                onClick={exportCsv}
                disabled={!data.length}
                className="flex items-center gap-2 bg-maroon px-4 py-2 font-semibold text-white disabled:opacity-40"
              >
                <Download size={18} /> Export CSV
              </button>
            </div>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[900px] text-left text-sm">
              <thead>
                <tr className="bg-maroon text-white">
                  {["Timestamp", "Lang", "Service", "Rating", "Resolved", "Account / Mobile No", "Comment"].map((h) => (
                    <th key={h} className="px-3 py-3 font-semibold">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {!loaded || data.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="px-3 py-10 text-center text-gray-400">
                      {loaded ? "No feedback submitted yet." : "Loading..."}
                    </td>
                  </tr>
                ) : (
                  data.map((d, i) => (
                    <tr key={d.id} className={`border-b border-gray-100 ${i % 2 ? "bg-warm" : ""}`}>
                      <td className="whitespace-nowrap px-3 py-2">{new Date(d.createdAt).toLocaleString()}</td>
                      <td className="px-3 py-2 uppercase">{d.language}</td>
                      <td className="px-3 py-2">{EN.services[d.service]}</td>
                      <td className="px-3 py-2">
                        <span className="flex items-center gap-1 font-semibold">
                          <SmileyFace value={d.rating} size={22} /> {EN.ratingLabels[d.rating]}
                        </span>
                      </td>
                      <td className="px-3 py-2">
                        <span
                          className="px-2 py-0.5 text-xs font-bold text-white"
                          style={{ background: RES_COLORS[d.resolved] }}
                        >
                          {EN.resolutions[d.resolved]}
                        </span>
                      </td>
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


