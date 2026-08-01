"use client";

import { useState } from "react";
import { Link2, Copy, Check } from "lucide-react";

export default function DemoWidget() {
  const [url, setUrl] = useState("");
  const [shortUrl, setShortUrl] = useState("");
  const [copied, setCopied] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleShorten = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!url.trim()) return;

    setLoading(true);
    setError("");
    setShortUrl("");

    try {
      const res = await fetch("/api/urls", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ originalUrl: url.trim() }),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.error || "Failed to shorten link");
        setLoading(false);
        return;
      }

      const base = typeof window !== "undefined" ? window.location.origin : "https://linkforge.co";
      setShortUrl(`${base}/${data.url.shortCode}`);
    } catch (err) {
      console.error(err);
      setError("Failed to connect to the server.");
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(shortUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="w-full max-w-xl mx-auto space-y-4">
      <form onSubmit={handleShorten} className="flex gap-2">
        <div className="relative flex-1">
          <div className="absolute left-3.5 top-3 text-slate-500">
            <Link2 className="w-4 h-4" />
          </div>
          <input
            type="text"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            placeholder="Paste your long link here..."
            className="w-full bg-slate-900 border border-slate-800/80 rounded-lg px-4 py-2.5 pl-10 text-white placeholder-slate-500 text-xs focus:outline-none focus:border-slate-700 transition-colors"
          />
        </div>
        <button
          type="submit"
          disabled={loading || !url.trim()}
          className="bg-white hover:bg-slate-200 text-slate-950 text-xs font-semibold px-5 py-2.5 rounded-lg transition-colors disabled:opacity-50 flex-shrink-0"
        >
          {loading ? "Shortening..." : "Shorten"}
        </button>
      </form>

      {error && (
        <p className="text-red-400 text-[10px] text-left ml-1 font-medium">{error}</p>
      )}

      {shortUrl && (
        <div className="p-3 bg-slate-900/60 border border-slate-850 rounded-lg flex items-center justify-between gap-3 text-left">
          <span className="text-[11px] font-medium text-slate-400 truncate">{shortUrl}</span>
          <button
            onClick={handleCopy}
            className="flex items-center gap-1 text-[11px] font-semibold text-violet-400 hover:text-violet-300 transition-colors cursor-pointer"
          >
            {copied ? (
              <>
                <Check className="w-3.5 h-3.5 text-emerald-400" />
                Copied
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5" />
                Copy
              </>
            )}
          </button>
        </div>
      )}
    </div>
  );
}
