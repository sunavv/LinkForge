import Link from "next/link";
import { getSessionUser } from "@/lib/auth";
import DemoWidget from "@/components/DemoWidget";
import { Link2, BarChart3, ShieldCheck, Globe, Zap, LogIn, Sparkles } from "lucide-react";

export default async function LandingPage() {
  const user = await getSessionUser();

  return (
    <div className="min-h-screen flex flex-col relative overflow-hidden bg-slate-950">
      {/* Glow Effects */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[1000px] h-[500px] bg-gradient-to-b from-violet-600/10 via-indigo-600/5 to-transparent rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute -top-[200px] -left-[200px] w-96 h-96 bg-purple-600/10 rounded-full blur-[100px] pointer-events-none animate-pulse-slow" />

      {/* Header */}
      <header className="relative z-10 w-full max-w-7xl mx-auto px-6 py-6 flex items-center justify-between border-b border-slate-900/60 backdrop-blur-md">
        <Link href="/" className="flex items-center gap-2 group">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-violet-600 to-indigo-600 flex items-center justify-center shadow-lg shadow-violet-500/20 group-hover:scale-105 transition-transform">
            <Link2 className="w-5 h-5 text-white" />
          </div>
          <span className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-white to-slate-300">
            LinkForge
          </span>
        </Link>

        <nav className="flex items-center gap-4">
          {user ? (
            <Link
              href="/dashboard"
              className="bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 text-white px-5 py-2.5 rounded-xl font-semibold text-sm transition-all shadow-lg shadow-violet-500/25 flex items-center gap-1.5"
            >
              Dashboard
            </Link>
          ) : (
            <>
              <Link
                href="/login"
                className="text-slate-300 hover:text-white px-4 py-2 text-sm font-semibold transition-colors flex items-center gap-1.5"
              >
                <LogIn className="w-4 h-4" />
                Sign In
              </Link>
              <Link
                href="/register"
                className="bg-slate-900 border border-slate-800 hover:bg-slate-800 text-white px-5 py-2.5 rounded-xl font-semibold text-sm transition-all"
              >
                Get Started
              </Link>
            </>
          )}
        </nav>
      </header>

      {/* Hero Section */}
      <main className="flex-1 relative z-10 flex flex-col items-center px-6 pt-16 pb-24 text-center max-w-7xl mx-auto">
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full border border-violet-500/20 bg-violet-500/5 text-violet-400 text-xs font-semibold uppercase tracking-wider mb-6 animate-fade-in shadow-inner">
          <Sparkles className="w-3.5 h-3.5" />
          Now with Password Protection & Advanced Analytics
        </div>

        <h1 className="text-5xl md:text-7xl font-extrabold tracking-tight text-white mb-6 leading-[1.1] max-w-4xl">
          Shorten. Protect.{" "}
          <span className="bg-clip-text text-transparent bg-gradient-to-r from-violet-400 via-fuchsia-400 to-indigo-400 font-extrabold">
            Track with Precision.
          </span>
        </h1>

        <p className="text-slate-400 text-base md:text-xl max-w-2xl mb-12 leading-relaxed font-normal">
          Create, brand, and secure your links instantly. Monitor every click with our premium analytics suite and password-protect links with ease.
        </p>

        {/* Demo Link Shortening Widget */}
        <div className="mb-24 w-full">
          <DemoWidget />
        </div>

        {/* Features Section */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 w-full max-w-6xl text-left">
          {/* Card 1 */}
          <div className="bg-slate-900/40 backdrop-blur-md border border-slate-900 p-8 rounded-2xl transition-all hover:border-slate-800/80 group">
            <div className="w-12 h-12 bg-violet-600/10 border border-violet-500/20 rounded-xl flex items-center justify-center mb-6 group-hover:scale-105 transition-transform duration-300">
              <Zap className="w-6 h-6 text-violet-400" />
            </div>
            <h3 className="text-lg font-bold text-white mb-2">⚡ Lightning Redirects</h3>
            <p className="text-slate-400 text-sm leading-relaxed">
              Redirect visitors to their final destination instantly. Built on a low-latency routing layout for peak performance.
            </p>
          </div>

          {/* Card 2 */}
          <div className="bg-slate-900/40 backdrop-blur-md border border-slate-900 p-8 rounded-2xl transition-all hover:border-slate-800/80 group">
            <div className="w-12 h-12 bg-fuchsia-600/10 border border-fuchsia-500/20 rounded-xl flex items-center justify-center mb-6 group-hover:scale-105 transition-transform duration-300">
              <BarChart3 className="w-6 h-6 text-fuchsia-400" />
            </div>
            <h3 className="text-lg font-bold text-white mb-2">📊 Deep Analytics</h3>
            <p className="text-slate-400 text-sm leading-relaxed">
              Track clicks, referrers, devices, browsers, and countries in real-time. Make data-driven decisions with rich charts.
            </p>
          </div>

          {/* Card 3 */}
          <div className="bg-slate-900/40 backdrop-blur-md border border-slate-900 p-8 rounded-2xl transition-all hover:border-slate-800/80 group">
            <div className="w-12 h-12 bg-indigo-600/10 border border-indigo-500/20 rounded-xl flex items-center justify-center mb-6 group-hover:scale-105 transition-transform duration-300">
              <ShieldCheck className="w-6 h-6 text-indigo-400" />
            </div>
            <h3 className="text-lg font-bold text-white mb-2">🔒 Secure & Gated</h3>
            <p className="text-slate-400 text-sm leading-relaxed">
              Keep critical links safe by password protecting access and scheduling custom expiry dates. Control your links easily.
            </p>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="relative z-10 w-full border-t border-slate-900 py-8 px-6 bg-slate-950/80 backdrop-blur-md">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 rounded-md bg-gradient-to-tr from-violet-600 to-indigo-600 flex items-center justify-center">
              <Link2 className="w-3.5 h-3.5 text-white" />
            </div>
            <span className="text-sm font-semibold text-slate-300">
              LinkForge URL Shortener
            </span>
          </div>
          <p className="text-xs text-slate-500">
            &copy; {new Date().getFullYear()} LinkForge. All rights reserved. Designed for scale.
          </p>
        </div>
      </footer>
    </div>
  );
}
