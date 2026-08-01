"use client";

import { useState } from "react";
import { Lock, ArrowRight, Eye, EyeOff } from "lucide-react";

interface PasswordFormProps {
  shortCode: string;
}

export default function PasswordForm({ shortCode }: PasswordFormProps) {
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!password.trim()) {
      setError("Please enter password");
      return;
    }

    setLoading(true);
    setError("");

    try {
      const res = await fetch("/api/urls/verify-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ shortCode, password: password.trim() }),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.error || "Incorrect password");
        setLoading(false);
        return;
      }

      window.location.href = data.originalUrl;
    } catch (err) {
      console.error(err);
      setError("An unexpected error occurred.");
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center p-4">
      <div className="w-full max-w-sm border border-slate-900 bg-slate-900/10 p-6 rounded-lg shadow-xl text-center space-y-6">
        <div className="space-y-2">
          <div className="w-10 h-10 rounded border border-slate-800 bg-slate-900/60 flex items-center justify-center mx-auto text-violet-400">
            <Lock className="w-4 h-4" />
          </div>
          <h1 className="text-base font-bold text-white">Protected link</h1>
          <p className="text-slate-500 text-xs leading-relaxed max-w-xs mx-auto">
            This shortened link is password protected. Enter the credentials to proceed.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 text-left">
          <div className="space-y-1.5">
            <label className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
              Passcode
            </label>
            <div className="relative">
              <input
                type={showPassword ? "text" : "password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter password..."
                className="w-full bg-slate-950 border border-slate-900 rounded px-3 py-2 text-white placeholder-slate-700 text-xs focus:outline-none focus:border-slate-850 pr-10"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-2.5 text-slate-600 hover:text-slate-400"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
            {error && <p className="text-red-400 text-[10px] mt-1 font-medium">{error}</p>}
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-white hover:bg-slate-200 text-slate-950 font-semibold py-2 px-4 rounded text-xs transition-colors flex items-center justify-center gap-1.5 disabled:opacity-50"
          >
            {loading ? (
              <span className="w-4 h-4 border-2 border-slate-950/20 border-t-slate-950 rounded-full animate-spin" />
            ) : (
              <>
                Access link
                <ArrowRight className="w-3.5 h-3.5" />
              </>
            )}
          </button>
        </form>
      </div>
      
      <p className="mt-6 text-[10px] text-slate-700">
        Powered by LinkForge
      </p>
    </div>
  );
}
