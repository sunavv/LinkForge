import Link from "next/link";
import { Clock, AlertTriangle } from "lucide-react";

export default function ExpiredPage() {
  return (
    <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center p-4 relative overflow-hidden">
      {/* Background decoration */}
      <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-red-600/10 rounded-full blur-3xl animate-pulse-slow" />
      
      <div className="w-full max-w-md bg-slate-900/60 backdrop-blur-xl border border-slate-800 p-8 rounded-2xl shadow-2xl text-center relative z-10">
        <div className="w-16 h-16 bg-gradient-to-tr from-red-600 to-amber-600 rounded-2xl flex items-center justify-center shadow-lg shadow-red-500/20 mx-auto mb-6 animate-float">
          <Clock className="w-8 h-8 text-white" />
        </div>
        
        <h1 className="text-2xl font-bold text-white mb-3">Link Expired</h1>
        <p className="text-slate-400 text-sm mb-8 leading-relaxed">
          The link you are trying to access has reached its expiration date and is no longer active. Contact the link creator if you require a new URL.
        </p>

        <div className="space-y-4">
          <Link
            href="/"
            className="block w-full bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 text-white font-semibold py-3 px-4 rounded-xl transition-all shadow-lg shadow-violet-500/25"
          >
            Go to Homepage
          </Link>
        </div>
      </div>
      
      <p className="mt-8 text-slate-600 text-xs relative z-10">
        Powered by URL Shortener SaaS
      </p>
    </div>
  );
}
