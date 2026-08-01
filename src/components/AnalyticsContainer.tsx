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
        <span className="w-10 h-10 border-4 border-violet-500/20 border-t-violet-500 rounded-full animate-spin" />
      </div>
    );
  }

  if (!data) {
    return (
      <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center text-center p-6">
        <h2 className="text-xl font-bold text-white mb-2">Analytics Not Found</h2>
        <p className="text-slate-400 text-sm mb-6">We could not load analytics for the specified link.</p>
        <Link href="/dashboard" className="text-violet-400 hover:underline flex items-center gap-1">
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
      <header className="w-full max-w-7xl mx-auto px-6 py-5 flex items-center justify-between border-b border-slate-900/60 backdrop-blur-md">
        <Link href="/dashboard" className="flex items-center gap-2 group text-slate-400 hover:text-white transition-colors">
          <ArrowLeft className="w-4 h-4" />
          <span className="text-xs font-semibold">Back to Dashboard</span>
        </Link>

        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-violet-600 to-indigo-600 flex items-center justify-center">
            <Link2 className="w-4 h-4 text-white" />
          </div>
          <span className="text-sm font-bold text-white">LinkForge</span>
        </div>
      </header>

      {/* Main Body */}
      <main className="w-full max-w-7xl mx-auto px-6 py-10 space-y-10">
        
        {/* Link Header details */}
        <section className="bg-slate-900/40 backdrop-blur-md border border-slate-900 p-6 rounded-2xl space-y-4">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="space-y-1.5 min-w-0">
              <span className="text-[10px] text-violet-400 font-bold uppercase tracking-wider">Short Code URL</span>
              <h1 className="text-2xl md:text-3xl font-extrabold text-white truncate flex items-center gap-2">
                /{data.url.shortCode}
                <a href={shortLink} target="_blank" rel="noreferrer" className="text-slate-500 hover:text-slate-300">
                  <ExternalLink className="w-4 h-4" />
                </a>
              </h1>
            </div>
            
            <div className="flex items-center gap-6">
              <div className="text-left">
                <p className="text-[10px] text-slate-500 font-bold uppercase tracking-wider">Clicks</p>
                <div className="flex items-center gap-1.5 mt-1">
                  <MousePointerClick className="w-5 h-5 text-violet-400" />
                  <span className="text-2xl font-black text-white">{data.url.clicks}</span>
                </div>
              </div>

              <div className="text-left border-l border-slate-800 pl-6">
                <p className="text-[10px] text-slate-500 font-bold uppercase tracking-wider">Created</p>
                <div className="flex items-center gap-1.5 mt-1 text-slate-300 font-medium">
                  <Calendar className="w-4 h-4 text-fuchsia-400" />
                  <span className="text-sm">{new Date(data.url.createdAt).toLocaleDateString()}</span>
                </div>
              </div>
            </div>
          </div>

          <div className="flex items-start gap-2 pt-2 border-t border-slate-900 text-xs text-slate-400 min-w-0">
            <CornerDownRight className="w-4 h-4 text-slate-600 flex-shrink-0 mt-0.5" />
            <span className="font-semibold text-slate-500 mr-1.5">Destination:</span>
            <span className="truncate text-slate-300">{data.url.originalUrl}</span>
          </div>
        </section>

        {/* Charts Container */}
        <section className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* Clicks over time (AreaChart) */}
          <div className="lg:col-span-2 bg-slate-900/40 backdrop-blur-md border border-slate-900 p-6 rounded-2xl space-y-6">
            <h3 className="text-sm font-bold text-white uppercase tracking-wider">Clicks Over Time (Last 7 Days)</h3>
            <div className="w-full h-80 text-xs">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={data.dailyClicks} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <defs>
                    <linearGradient id="colorClicks" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.2}/>
                      <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <XAxis dataKey="date" stroke="#475569" />
                  <YAxis stroke="#475569" allowDecimals={false} />
                  <Tooltip
                    contentStyle={{ backgroundColor: "#0f172a", borderColor: "#1e293b", borderRadius: "8px" }}
                    labelStyle={{ color: "#94a3b8", fontWeight: "bold" }}
                  />
                  <Area type="monotone" dataKey="clicks" stroke="#8b5cf6" strokeWidth={2} fillOpacity={1} fill="url(#colorClicks)" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Device Split (PieChart) */}
          <div className="bg-slate-900/40 backdrop-blur-md border border-slate-900 p-6 rounded-2xl flex flex-col justify-between space-y-6">
            <h3 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-1.5">
              <Smartphone className="w-4 h-4 text-violet-400" />
              Devices Used
            </h3>

            {data.deviceStats.length === 0 ? (
              <div className="flex-1 flex items-center justify-center text-slate-600 text-xs">
                No device stats logged
              </div>
            ) : (
              <>
                <div className="w-full h-52 flex items-center justify-center">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={data.deviceStats}
                        cx="50%"
                        cy="50%"
                        innerRadius={50}
                        outerRadius={75}
                        paddingAngle={4}
                        dataKey="value"
                      >
                        {data.deviceStats.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip contentStyle={{ backgroundColor: "#0f172a", borderColor: "#1e293b", borderRadius: "8px" }} />
                    </PieChart>
                  </ResponsiveContainer>
                </div>

                <div className="space-y-2">
                  {data.deviceStats.map((item, index) => (
                    <div key={item.name} className="flex items-center justify-between text-xs">
                      <div className="flex items-center gap-2">
                        <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: COLORS[index % COLORS.length] }} />
                        <span className="text-slate-400">{item.name}</span>
                      </div>
                      <span className="font-semibold text-white">{item.value} ({Math.round((item.value / data.totalAnalytics) * 100)}%)</span>
                    </div>
                  ))}
                </div>
              </>
            )}
          </div>
        </section>

        {/* Browser & Geography section */}
        <section className="grid grid-cols-1 md:grid-cols-2 gap-8">
          
          {/* Top Countries */}
          <div className="bg-slate-900/40 backdrop-blur-md border border-slate-900 p-6 rounded-2xl space-y-6">
            <h3 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-1.5">
              <Globe className="w-4 h-4 text-violet-400" />
              Top Countries
            </h3>
            
            {data.countryStats.length === 0 ? (
              <div className="py-10 text-center text-slate-600 text-xs">No geo stats logged</div>
            ) : (
              <div className="space-y-4">
                {data.countryStats.map((country, index) => {
                  const percent = Math.round((country.value / data.totalAnalytics) * 100);
                  return (
                    <div key={country.name} className="space-y-1.5">
                      <div className="flex justify-between text-xs">
                        <span className="text-slate-300 font-medium">{country.name}</span>
                        <span className="text-slate-400 font-bold">{country.value} clicks ({percent}%)</span>
                      </div>
                      <div className="w-full bg-slate-950 rounded-full h-2">
                        <div
                          className="bg-gradient-to-r from-violet-600 to-indigo-600 h-2 rounded-full"
                          style={{ width: `${percent}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Top Browsers */}
          <div className="bg-slate-900/40 backdrop-blur-md border border-slate-900 p-6 rounded-2xl space-y-6">
            <h3 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-1.5">
              <Chrome className="w-4 h-4 text-violet-400" />
              Top Browsers
            </h3>

            {data.browserStats.length === 0 ? (
              <div className="py-10 text-center text-slate-600 text-xs">No browser stats logged</div>
            ) : (
              <div className="w-full h-52 text-xs">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={data.browserStats} layout="vertical" margin={{ top: 0, right: 10, left: -10, bottom: 0 }}>
                    <XAxis type="number" stroke="#475569" hide />
                    <YAxis dataKey="name" type="category" stroke="#475569" width={60} />
                    <Tooltip contentStyle={{ backgroundColor: "#0f172a", borderColor: "#1e293b", borderRadius: "8px" }} />
                    <Bar dataKey="value" fill="#8b5cf6" radius={[0, 4, 4, 0]}>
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

        {/* Referrers Section */}
        <section className="bg-slate-900/40 backdrop-blur-md border border-slate-900 p-6 rounded-2xl space-y-6">
          <h3 className="text-sm font-bold text-white uppercase tracking-wider">Top Referrer Channels</h3>
          
          {data.refererStats.length === 0 ? (
            <div className="py-10 text-center text-slate-600 text-xs">No referrer stats logged</div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
              {data.refererStats.map((ref, idx) => (
                <div key={ref.name} className="bg-slate-950/80 border border-slate-800 p-4 rounded-xl flex items-center justify-between">
                  <div className="min-w-0">
                    <p className="text-[10px] text-slate-500 uppercase tracking-widest font-bold">Source</p>
                    <p className="text-sm font-bold text-white truncate mt-1">{ref.name}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-[10px] text-slate-500 uppercase tracking-widest font-bold">Clicks</p>
                    <p className="text-lg font-black text-violet-400 mt-0.5">{ref.value}</p>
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
