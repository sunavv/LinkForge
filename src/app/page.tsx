import Link from "next/link";
import { getSessionUser } from "@/lib/auth";
import DemoWidget from "@/components/DemoWidget";
import { Link2, LogIn, ArrowRight } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function LandingPage() {
  const user = await getSessionUser();

  return (
    <div className="min-h-screen flex flex-col bg-slate-950 text-slate-100 selection:bg-violet-500/30">
      {/* Navigation */}
      <header className="w-full max-w-5xl mx-auto px-6 py-8 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2 group">
          <div className="w-8 h-8 rounded-lg bg-slate-900 border border-slate-800 flex items-center justify-center group-hover:border-violet-500 transition-colors">
            <Link2 className="w-4 h-4 text-violet-400" />
          </div>
          <span className="text-sm font-semibold tracking-tight text-white">
            LinkForge
          </span>
        </Link>

        <nav className="flex items-center gap-6">
          {user ? (
            <Link
              href="/dashboard"
              className="text-xs font-semibold text-violet-400 hover:text-violet-300 transition-colors flex items-center gap-1"
            >
              Dashboard
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          ) : (
            <>
              <Link
                href="/login"
                className="text-xs font-semibold text-slate-400 hover:text-slate-200 transition-colors flex items-center gap-1"
              >
                <LogIn className="w-3.5 h-3.5" />
                Sign In
              </Link>
              <Link
                href="/register"
                className="text-xs font-semibold bg-white text-slate-950 px-4 py-2 rounded-lg hover:bg-slate-200 transition-colors"
              >
                Get Started
              </Link>
            </>
          )}
        </nav>
      </header>

      {/* Hero Section */}
      <main className="flex-1 flex flex-col items-center justify-center px-6 py-20 text-center max-w-4xl mx-auto space-y-8">
        <div className="space-y-4">
          <h1 className="text-4xl sm:text-6xl font-extrabold tracking-tight text-white leading-tight">
            Minimal Links. <br/>
            <span className="text-slate-400">Deep Metrics.</span>
          </h1>
          <p className="text-slate-500 text-sm sm:text-base max-w-md mx-auto leading-relaxed">
            A fast URL shortener with real-time analytics dashboards, password protection, and custom aliases.
          </p>
        </div>

        {/* Demo Widget */}
        <div className="w-full">
          <DemoWidget />
        </div>

        {/* Minimal Features List */}
        <div className="pt-12 border-t border-slate-900 w-full max-w-md grid grid-cols-3 gap-4 text-left">
          <div>
            <p className="text-[10px] uppercase tracking-wider font-bold text-slate-500">Speed</p>
            <p className="text-xs text-slate-400 mt-1 font-medium">Instant Redirects</p>
          </div>
          <div>
            <p className="text-[10px] uppercase tracking-wider font-bold text-slate-500">Security</p>
            <p className="text-xs text-slate-400 mt-1 font-medium">Password Gated</p>
          </div>
          <div>
            <p className="text-[10px] uppercase tracking-wider font-bold text-slate-500">Insights</p>
            <p className="text-xs text-slate-400 mt-1 font-medium">Device & Geo Log</p>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="w-full max-w-5xl mx-auto px-6 py-8 border-t border-slate-900 flex items-center justify-between text-[11px] text-slate-600">
        <p>&copy; {new Date().getFullYear()} LinkForge.</p>
        <p>Built for scale.</p>
      </footer>
    </div>
  );
}
