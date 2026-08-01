"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Link2,
  Calendar,
  MousePointerClick,
  Smartphone,
  Chrome,
  Globe,
  CornerDownRight,
  ExternalLink,
} from "lucide-react";
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
} from "recharts";

interface AnalyticsContainerProps {
  urlId: string;
}

interface AnalyticsData {
  url: {
    id: string;
    originalUrl: string;
    shortCode: string;
    clicks: number;
    createdAt: string;
  };
  dailyClicks: { date: string; clicks: number }[];
  deviceStats: { name: string; value: number }[];
  browserStats: { name: string; value: number }[];
  countryStats: { name: string; value: number }[];
  refererStats: { name: string; value: number }[];
  totalAnalytics: number;
}

const COLORS = ["#8b5cf6", "#6366f1", "#d946ef", "#10b981", "#f43f5e"];

export default function AnalyticsContainer({ urlId }: AnalyticsContainerProps) {
  const [data, setData] = useState<AnalyticsData | null>(null);
  const [loading, setLoading] = useState(true);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    const fetchAnalytics = async () => {
      try {
        const res = await fetch(`/api/urls/${urlId}/analytics`);
        if (res.ok) {
          const resData = await res.json();
          setData(resData);
        }
      } catch (err) {
        console.error("Failed to load analytics data", err);
      } finally {
        setLoading(false);
      }
    };
    fetchAnalytics();
  }, [urlId]);

  if (!mounted) return null;

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center">
        <span className="w-6 h-6 border-2 border-violet-500/20 border-t-violet-500 rounded-full animate-spin" />
      </div>
    );
  }

  if (!data) {
    return (
      <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center text-center p-6">
        <h2 className="text-sm font-bold text-white mb-2">Analytics Not Found</h2>
        <Link href="/dashboard" className="text-violet-400 text-xs hover:underline flex items-center gap-1">
          <ArrowLeft className="w-4 h-4" /> Back to Dashboard
        </Link>
      </div>
    );
  }

  const baseOrigin = typeof window !== "undefined" ? window.location.origin : "https://linkforge.co";
  const shortLink = `${baseOrigin}/${data.url.shortCode}`;

  return (
    <div className="min-h-screen bg-slate-950 flex flex-col pb-20">
      {/* Header */}
      <header className="w-full max-w-6xl mx-auto px-6 py-6 flex items-center justify-between border-b border-slate-900">
        <Link href="/dashboard" className="flex items-center gap-1.5 text-slate-500 hover:text-slate-200 transition-colors">
          <ArrowLeft className="w-4 h-4" />
          <span className="text-[11px] font-semibold">Back to Dashboard</span>
        </Link>

        <div className="flex items-center gap-2">
          <div className="w-6 h-6 rounded bg-slate-900 border border-slate-800 flex items-center justify-center">
            <Link2 className="w-3.5 h-3.5 text-violet-400" />
          </div>
          <span className="text-sm font-semibold tracking-tight text-white animate-fade-in">LinkForge</span>
        </div>
      </header>

      {/* Main Container */}
      <main className="w-full max-w-6xl mx-auto px-6 py-8 space-y-8">
        
        {/* Link Header details */}
        <section className="border border-slate-900 p-5 rounded-lg bg-slate-900/10 space-y-4">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="space-y-1 min-w-0">
              <span className="text-[9px] text-violet-400 font-bold uppercase tracking-wider">Short link</span>
              <h1 className="text-xl md:text-2xl font-bold text-white truncate flex items-center gap-1.5">
                /{data.url.shortCode}
                <a href={shortLink} target="_blank" rel="noreferrer" className="text-slate-600 hover:text-slate-400">
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </h1>
            </div>
            
            <div className="flex items-center gap-6">
              <div>
                <p className="text-[9px] text-slate-500 font-bold uppercase tracking-wider">Clicks</p>
                <div className="flex items-center gap-1 mt-1 text-slate-200">
                  <MousePointerClick className="w-4 h-4 text-violet-400" />
                  <span className="text-lg font-bold">{data.url.clicks}</span>
                </div>
              </div>

              <div className="border-l border-slate-850 pl-6">
                <p className="text-[9px] text-slate-500 font-bold uppercase tracking-wider">Created</p>
                <div className="flex items-center gap-1.5 mt-1 text-slate-350 font-medium">
                  <Calendar className="w-3.5 h-3.5 text-slate-500" />
                  <span className="text-xs">{new Date(data.url.createdAt).toLocaleDateString()}</span>
                </div>
              </div>
            </div>
          </div>

          <div className="flex items-start gap-1.5 pt-3 border-t border-slate-900 text-xs text-slate-500 min-w-0">
            <CornerDownRight className="w-3.5 h-3.5 text-slate-700 flex-shrink-0 mt-0.5" />
            <span className="font-semibold text-slate-600">Destination:</span>
            <span className="truncate text-slate-400">{data.url.originalUrl}</span>
          </div>
        </section>

        {/* Graphs layout */}
        <section className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* Clicks over time */}
          <div className="lg:col-span-2 border border-slate-900 p-5 rounded-lg space-y-6">
            <h3 className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Clicks Over Time</h3>
            <div className="w-full h-72 text-[10px]">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={data.dailyClicks} margin={{ top: 10, right: 10, left: -25, bottom: 0 }}>
                  <defs>
                    <linearGradient id="colorClicks" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.1}/>
                      <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <XAxis dataKey="date" stroke="#334155" />
                  <YAxis stroke="#334155" allowDecimals={false} />
                  <Tooltip
                    contentStyle={{ backgroundColor: "#090d16", borderColor: "#1e293b", borderRadius: "4px" }}
                    labelStyle={{ color: "#64748b", fontWeight: "bold" }}
                  />
                  <Area type="monotone" dataKey="clicks" stroke="#8b5cf6" strokeWidth={1.5} fillOpacity={1} fill="url(#colorClicks)" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Devices used */}
          <div className="border border-slate-900 p-5 rounded-lg flex flex-col justify-between space-y-6">
            <h3 className="text-[10px] font-bold text-slate-500 uppercase tracking-wider flex items-center gap-1.5">
              <Smartphone className="w-3.5 h-3.5" />
              Devices Used
            </h3>

            {data.deviceStats.length === 0 ? (
              <div className="flex-1 flex items-center justify-center text-slate-700 text-xs">
                No logs available
              </div>
            ) : (
              <>
                <div className="w-full h-44 flex items-center justify-center">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={data.deviceStats}
                        cx="50%"
                        cy="50%"
                        innerRadius={40}
                        outerRadius={60}
                        paddingAngle={3}
                        dataKey="value"
                      >
                        {data.deviceStats.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip contentStyle={{ backgroundColor: "#090d16", borderColor: "#1e293b", borderRadius: "4px" }} />
                    </PieChart>
                  </ResponsiveContainer>
                </div>

                <div className="space-y-1.5">
                  {data.deviceStats.map((item, index) => (
                    <div key={item.name} className="flex items-center justify-between text-[11px]">
                      <div className="flex items-center gap-1.5">
                        <span className="w-2 h-2 rounded-full" style={{ backgroundColor: COLORS[index % COLORS.length] }} />
                        <span className="text-slate-400">{item.name}</span>
                      </div>
                      <span className="font-semibold text-slate-200">{item.value} clicks</span>
                    </div>
                  ))}
                </div>
              </>
            )}
          </div>
        </section>

        {/* Browsers & Geographics */}
        <section className="grid grid-cols-1 md:grid-cols-2 gap-8">
          
          {/* Countries */}
          <div className="border border-slate-900 p-5 rounded-lg space-y-5">
            <h3 className="text-[10px] font-bold text-slate-500 uppercase tracking-wider flex items-center gap-1.5">
              <Globe className="w-3.5 h-3.5" />
              Top Countries
            </h3>
            
            {data.countryStats.length === 0 ? (
              <div className="py-10 text-center text-slate-700 text-xs">No geo stats logged</div>
            ) : (
              <div className="space-y-3.5">
                {data.countryStats.map((country) => {
                  const percent = Math.round((country.value / data.totalAnalytics) * 100);
                  return (
                    <div key={country.name} className="space-y-1">
                      <div className="flex justify-between text-xs">
                        <span className="text-slate-400 font-medium">{country.name}</span>
                        <span className="text-slate-300 font-bold">{country.value} ({percent}%)</span>
                      </div>
                      <div className="w-full bg-slate-900 rounded-full h-1.5">
                        <div
                          className="bg-violet-500 h-1.5 rounded-full"
                          style={{ width: `${percent}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Browsers chart */}
          <div className="border border-slate-900 p-5 rounded-lg space-y-5">
            <h3 className="text-[10px] font-bold text-slate-500 uppercase tracking-wider flex items-center gap-1.5">
              <Chrome className="w-3.5 h-3.5" />
              Top Browsers
            </h3>

            {data.browserStats.length === 0 ? (
              <div className="py-10 text-center text-slate-700 text-xs">No browser stats logged</div>
            ) : (
              <div className="w-full h-44 text-[10px]">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={data.browserStats} layout="vertical" margin={{ top: 0, right: 10, left: -20, bottom: 0 }}>
                    <XAxis type="number" hide />
                    <YAxis dataKey="name" type="category" stroke="#334155" width={55} />
                    <Tooltip contentStyle={{ backgroundColor: "#090d16", borderColor: "#1e293b", borderRadius: "4px" }} />
                    <Bar dataKey="value" fill="#8b5cf6" radius={[0, 2, 2, 0]}>
                      {data.browserStats.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            )}
          </div>
        </section>

        {/* Referrers */}
        <section className="border border-slate-900 p-5 rounded-lg space-y-5">
          <h3 className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Referrer Channels</h3>
          
          {data.refererStats.length === 0 ? (
            <div className="py-10 text-center text-slate-700 text-xs">No referrers logged</div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              {data.refererStats.map((ref) => (
                <div key={ref.name} className="border border-slate-900 p-3 rounded bg-slate-900/5 flex items-center justify-between">
                  <div className="min-w-0 text-left">
                    <p className="text-[9px] text-slate-500 font-bold uppercase tracking-wider">Source</p>
                    <p className="text-xs font-semibold text-slate-300 truncate mt-0.5">{ref.name}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-[9px] text-slate-500 font-bold uppercase tracking-wider">Clicks</p>
                    <p className="text-sm font-bold text-violet-400 mt-0.5">{ref.value}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </main>
    </div>
  );
}
