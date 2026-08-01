"use client";

import { useState } from "react";
import { Link2, Copy, Check, Sparkles } from "lucide-react";

export default function DemoWidget() {
  const [url, setUrl] = useState("");
  const [shortUrl, setShortUrl] = useState("");
  const [copied, setCopied] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleShorten = (e: React.FormEvent) => {
    e.preventDefault();
    if (!url.trim()) return;

    setLoading(true);
    setTimeout(() => {
      const code = Math.random().toString(36).substring(2, 8);
      // Fallback to absolute or relative URL
      const base = typeof window !== "undefined" ? window.location.origin : "https://linkforge.co";
      setShortUrl(`${base}/${code}`);
      setLoading(false);
    }, 800);
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(shortUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="w-full max-w-xl bg-slate-900/60 backdrop-blur-xl border border-slate-800 p-6 rounded-2xl shadow-2xl relative mx-auto">
      <div className="absolute -top-3 -right-3 bg-gradient-to-r from-violet-600 to-indigo-600 text-white text-[10px] uppercase font-bold tracking-widest px-3 py-1 rounded-full flex items-center gap-1 shadow-lg shadow-violet-500/20">
        <Sparkles className="w-3 h-3" />
        Interactive Demo
      </div>

      <form onSubmit={handleShorten} className="space-y-4">
        <div className="relative">
          <div className="absolute left-4 top-4 text-slate-500">
            <Link2 className="w-5 h-5" />
          </div>
          <input
            type="text"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            placeholder="Paste your long link here..."
            className="w-full bg-slate-950/80 border border-slate-800 rounded-xl px-4 py-3.5 pl-12 text-white placeholder-slate-500 focus:outline-none focus:border-violet-500 transition-colors pr-28 text-sm"
          />
          <button
            type="submit"
            disabled={loading || !url.trim()}
            className="absolute right-2 top-2 bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 text-white font-medium text-xs px-4 py-2.5 rounded-lg transition-all shadow-md shadow-violet-500/10 disabled:opacity-50"
          >
            {loading ? "Shortening..." : "Shorten Link"}
          </button>
        </div>
      </form>

      {shortUrl && (
        <div className="mt-6 p-4 bg-slate-950/90 border border-slate-800 rounded-xl flex items-center justify-between gap-3 animate-fade-in">
          <div className="flex-1 min-w-0 text-left">
            <p className="text-[10px] text-slate-500 font-semibold uppercase tracking-wider">Shortened Link</p>
            <p className="text-violet-400 font-medium text-sm truncate mt-1">{shortUrl}</p>
          </div>
          <button
            onClick={handleCopy}
            className="flex items-center gap-1.5 bg-slate-900 border border-slate-800 text-slate-300 hover:text-white px-3 py-2 rounded-lg text-xs font-semibold hover:border-slate-700 transition-all"
          >
            {copied ? (
              <>
                <Check className="w-4 h-4 text-emerald-400" />
                Copied!
              </>
            ) : (
              <>
                <Copy className="w-4 h-4" />
                Copy
              </>
            )}
          </button>
        </div>
      )}
    </div>
  );
}
