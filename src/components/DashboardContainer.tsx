"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  Link2,
  BarChart3,
  Copy,
  Check,
  QrCode,
  Edit,
  Trash2,
  LogOut,
  Search,
  Plus,
  Lock,
  Unlock,
  Calendar,
  X,
  Download,
  ExternalLink,
} from "lucide-react";

interface UserInfo {
  id: string;
  name: string;
  email: string;
}

interface ShortUrl {
  id: string;
  originalUrl: string;
  shortCode: string;
  clicks: number;
  password?: string | null;
  expiresAt?: string | null;
  createdAt: string;
}

interface DashboardContainerProps {
  user: UserInfo;
}

export default function DashboardContainer({ user }: DashboardContainerProps) {
  const router = useRouter();
  const [urls, setUrls] = useState<ShortUrl[]>([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [formError, setFormError] = useState("");
  const [formSuccess, setFormSuccess] = useState("");
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // New Link Form State
  const [originalUrl, setOriginalUrl] = useState("");
  const [customAlias, setCustomAlias] = useState("");
  const [linkPassword, setLinkPassword] = useState("");
  const [expiresAt, setExpiresAt] = useState("");
  const [creating, setCreating] = useState(false);

  // QR Code Modal State
  const [qrUrl, setQrUrl] = useState<ShortUrl | null>(null);
  const [qrColor, setQrColor] = useState("000000"); // Hex representation without #

  // Edit Modal State
  const [editUrl, setEditUrl] = useState<ShortUrl | null>(null);
  const [editOriginalUrl, setEditOriginalUrl] = useState("");
  const [editPassword, setEditPassword] = useState("");
  const [editExpiresAt, setEditExpiresAt] = useState("");
  const [editClearPassword, setEditClearPassword] = useState(false);
  const [editClearExpiresAt, setEditClearExpiresAt] = useState(false);
  const [updating, setUpdating] = useState(false);
  const [editError, setEditError] = useState("");

  const baseOrigin = typeof window !== "undefined" ? window.location.origin : "https://linkforge.co";

  // Fetch user shortened URLs
  const fetchUrls = async (query = "") => {
    try {
      const res = await fetch(`/api/urls?search=${encodeURIComponent(query)}`);
      if (res.ok) {
        const data = await res.json();
        setUrls(data.urls || []);
      }
    } catch (err) {
      console.error("Failed to load URLs", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUrls();
  }, []);

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    setSearch(val);
    fetchUrls(val);
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!originalUrl.trim()) return;

    setCreating(true);
    setFormError("");
    setFormSuccess("");

    try {
      const res = await fetch("/api/urls", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          originalUrl: originalUrl.trim(),
          customAlias: customAlias.trim() || undefined,
          password: linkPassword.trim() || undefined,
          expiresAt: expiresAt || undefined,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        setFormError(data.error || "Failed to shorten link");
        setCreating(false);
        return;
      }

      setFormSuccess("URL shortened successfully!");
      setOriginalUrl("");
      setCustomAlias("");
      setLinkPassword("");
      setExpiresAt("");
      
      // Refresh list
      fetchUrls(search);
    } catch (err) {
      console.error(err);
      setFormError("An unexpected error occurred. Please try again.");
    } finally {
      setCreating(false);
    }
  };

  const handleCopy = (id: string, code: string) => {
    const link = `${baseOrigin}/${code}`;
    navigator.clipboard.writeText(link);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure you want to delete this shortened link?")) return;

    try {
      const res = await fetch(`/api/urls/${id}`, {
        method: "DELETE",
      });
      if (res.ok) {
        fetchUrls(search);
      } else {
        alert("Failed to delete link");
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleLogout = async () => {
    try {
      const res = await fetch("/api/auth/logout", { method: "POST" });
      if (res.ok) {
        router.push("/");
        router.refresh();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const openQrModal = (url: ShortUrl) => {
    setQrUrl(url);
    setQrColor("000000"); // default black
  };

  const openEditModal = (url: ShortUrl) => {
    setEditUrl(url);
    setEditOriginalUrl(url.originalUrl);
    setEditPassword("");
    setEditExpiresAt(url.expiresAt ? new Date(url.expiresAt).toISOString().split("T")[0] : "");
    setEditClearPassword(false);
    setEditClearExpiresAt(false);
    setEditError("");
  };

  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editUrl) return;

    setUpdating(true);
    setEditError("");

    try {
      const res = await fetch(`/api/urls/${editUrl.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          originalUrl: editOriginalUrl,
          password: editPassword || undefined,
          expiresAt: editExpiresAt || undefined,
          clearPassword: editClearPassword,
          clearExpiresAt: editClearExpiresAt,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        setEditError(data.error || "Failed to update link");
        setUpdating(false);
        return;
      }

      setEditUrl(null);
      fetchUrls(search);
    } catch (err) {
      console.error(err);
      setEditError("An unexpected error occurred.");
    } finally {
      setUpdating(false);
    }
  };

  const downloadQr = async (code: string) => {
    const link = `${baseOrigin}/${code}`;
    const qrApi = `https://api.qrserver.com/v1/create-qr-code/?size=500x500&color=${qrColor}&data=${encodeURIComponent(link)}`;
    
    try {
      const response = await fetch(qrApi);
      const blob = await response.blob();
      const blobUrl = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = blobUrl;
      a.download = `qr_${code}.png`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      window.URL.revokeObjectURL(blobUrl);
    } catch (e) {
      console.error("Failed to download QR code image", e);
    }
  };

  // Stats derivation
  const totalLinks = urls.length;
  const totalClicks = urls.reduce((acc, curr) => acc + curr.clicks, 0);
  const mostVisited = urls.length > 0 ? [...urls].sort((a, b) => b.clicks - a.clicks)[0] : null;

  return (
    <div className="min-h-screen bg-slate-950 flex flex-col">
      {/* Header */}
      <header className="w-full max-w-7xl mx-auto px-6 py-5 flex items-center justify-between border-b border-slate-900/60 backdrop-blur-md">
        <Link href="/dashboard" className="flex items-center gap-2 group">
          <div className="w-9 h-9 rounded-lg bg-gradient-to-tr from-violet-600 to-indigo-600 flex items-center justify-center shadow-lg shadow-violet-500/20 group-hover:scale-105 transition-transform">
            <Link2 className="w-4 h-4 text-white" />
          </div>
          <span className="text-lg font-bold text-white">LinkForge</span>
        </Link>

        <div className="flex items-center gap-4">
          <div className="text-right hidden sm:block">
            <p className="text-xs text-slate-400">Signed in as</p>
            <p className="text-sm font-semibold text-white">{user.name}</p>
          </div>
          <button
            onClick={handleLogout}
            className="flex items-center gap-1.5 border border-slate-900 hover:border-slate-800 text-slate-400 hover:text-white px-3 py-2 rounded-xl text-xs font-semibold transition-all bg-slate-900/20"
          >
            <LogOut className="w-4 h-4" />
            Logout
          </button>
        </div>
      </header>

      {/* Main Content Dashboard */}
      <main className="flex-1 w-full max-w-7xl mx-auto px-6 py-10 space-y-10">
        
        {/* Stats Panel */}
        <section className="grid grid-cols-1 sm:grid-cols-3 gap-6">
          <div className="bg-slate-900/40 backdrop-blur-md border border-slate-900 p-6 rounded-2xl">
            <p className="text-xs text-slate-500 font-semibold uppercase tracking-wider">Total Links</p>
            <h2 className="text-3xl font-extrabold text-white mt-2">{totalLinks}</h2>
          </div>
          
          <div className="bg-slate-900/40 backdrop-blur-md border border-slate-900 p-6 rounded-2xl">
            <p className="text-xs text-slate-500 font-semibold uppercase tracking-wider">Total Clicks</p>
            <h2 className="text-3xl font-extrabold text-white mt-2">{totalClicks}</h2>
          </div>

          <div className="bg-slate-900/40 backdrop-blur-md border border-slate-900 p-6 rounded-2xl">
            <p className="text-xs text-slate-500 font-semibold uppercase tracking-wider">Most Visited Link</p>
            {mostVisited ? (
              <div className="mt-2 min-w-0">
                <h2 className="text-3xl font-extrabold text-violet-400 truncate">{mostVisited.shortCode}</h2>
                <p className="text-xs text-slate-400 mt-1 truncate">{mostVisited.clicks} clicks</p>
              </div>
            ) : (
              <h2 className="text-lg font-bold text-slate-600 mt-3">No clicks logged</h2>
            )}
          </div>
        </section>

        {/* Dashboard Actions and Table */}
        <section className="grid grid-cols-1 lg:grid-cols-3 gap-10">
          
          {/* Create URL Form */}
          <div className="bg-slate-900/40 backdrop-blur-md border border-slate-900 p-6 rounded-2xl h-fit space-y-6">
            <div className="flex items-center gap-2 pb-4 border-b border-slate-900">
              <Plus className="w-5 h-5 text-violet-400" />
              <h3 className="text-lg font-bold text-white">Shorten a URL</h3>
            </div>

            <form onSubmit={handleCreate} className="space-y-4">
              {/* Target URL */}
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Target URL</label>
                <input
                  type="text"
                  value={originalUrl}
                  onChange={(e) => setOriginalUrl(e.target.value)}
                  placeholder="https://example.com/very-long-path-name"
                  className="w-full bg-slate-950/80 border border-slate-800 rounded-xl px-4 py-2.5 text-white placeholder-slate-600 text-sm focus:outline-none focus:border-violet-500 transition-colors"
                />
              </div>

              {/* Custom Alias */}
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Custom Alias (Optional)</label>
                <input
                  type="text"
                  value={customAlias}
                  onChange={(e) => setCustomAlias(e.target.value)}
                  placeholder="e.g. promo-page"
                  className="w-full bg-slate-950/80 border border-slate-800 rounded-xl px-4 py-2.5 text-white placeholder-slate-600 text-sm focus:outline-none focus:border-violet-500 transition-colors"
                />
              </div>

              {/* Password protection */}
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Password Gate (Optional)</label>
                <input
                  type="password"
                  value={linkPassword}
                  onChange={(e) => setLinkPassword(e.target.value)}
                  placeholder="Password-protect link"
                  className="w-full bg-slate-950/80 border border-slate-800 rounded-xl px-4 py-2.5 text-white placeholder-slate-600 text-sm focus:outline-none focus:border-violet-500 transition-colors"
                />
              </div>

              {/* Expiry date */}
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Link Expiry Date (Optional)</label>
                <input
                  type="date"
                  value={expiresAt}
                  min={new Date().toISOString().split("T")[0]}
                  onChange={(e) => setExpiresAt(e.target.value)}
                  className="w-full bg-slate-950/80 border border-slate-800 rounded-xl px-4 py-2.5 text-white placeholder-slate-600 text-sm focus:outline-none focus:border-violet-500 transition-colors"
                />
              </div>

              {formError && <p className="text-red-400 text-xs font-medium">{formError}</p>}
              {formSuccess && <p className="text-emerald-400 text-xs font-medium">{formSuccess}</p>}

              <button
                type="submit"
                disabled={creating || !originalUrl.trim()}
                className="w-full bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 text-white font-semibold py-3 px-4 rounded-xl shadow-lg shadow-violet-500/25 transition-all flex items-center justify-center gap-2 disabled:opacity-50"
              >
                {creating ? (
                  <span className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                ) : (
                  "Create Short Link"
                )}
              </button>
            </form>
          </div>

          {/* Links List Panel */}
          <div className="lg:col-span-2 bg-slate-900/40 backdrop-blur-md border border-slate-900 p-6 rounded-2xl space-y-6">
            
            {/* List Header & Search */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-900">
              <h3 className="text-lg font-bold text-white flex items-center gap-2">
                <Plus className="w-5 h-5 rotate-45 text-slate-500" />
                Shortened Links
              </h3>
              
              {/* Search Bar */}
              <div className="relative">
                <Search className="w-4 h-4 text-slate-500 absolute left-3 top-3" />
                <input
                  type="text"
                  value={search}
                  onChange={handleSearchChange}
                  placeholder="Search URLs or short codes..."
                  className="bg-slate-950 border border-slate-800 rounded-xl py-2 pl-9 pr-4 text-xs text-white placeholder-slate-600 focus:outline-none focus:border-violet-500 w-full sm:w-60 transition-colors"
                />
              </div>
            </div>

            {/* Links Table */}
            {loading ? (
              <div className="flex items-center justify-center py-20">
                <span className="w-8 h-8 border-4 border-violet-500/20 border-t-violet-500 rounded-full animate-spin" />
              </div>
            ) : urls.length === 0 ? (
              <div className="text-center py-20 text-slate-600">
                <p className="text-sm font-medium">No shortened links found</p>
                <p className="text-xs mt-1">Shorten a URL to begin tracking</p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs border-collapse">
                  <thead>
                    <tr className="border-b border-slate-900 text-slate-500 uppercase tracking-wider font-semibold">
                      <th className="py-3 pr-4">Short Code</th>
                      <th className="py-3 px-4 hidden md:table-cell">Original URL</th>
                      <th className="py-3 px-4 text-center">Clicks</th>
                      <th className="py-3 px-4 text-center">Security</th>
                      <th className="py-3 pl-4 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {urls.map((url) => (
                      <tr key={url.id} className="border-b border-slate-900/60 hover:bg-slate-900/20 transition-colors">
                        {/* Short code link */}
                        <td className="py-4 pr-4 font-semibold text-white">
                          <div className="flex items-center gap-1.5">
                            <a
                              href={`${baseOrigin}/${url.shortCode}`}
                              target="_blank"
                              rel="noreferrer"
                              className="text-violet-400 hover:text-violet-300 transition-colors inline-flex items-center gap-1"
                            >
                              {url.shortCode}
                              <ExternalLink className="w-3 h-3 opacity-60" />
                            </a>
                          </div>
                        </td>

                        {/* Original URL destination */}
                        <td className="py-4 px-4 max-w-[200px] truncate text-slate-400 hidden md:table-cell">
                          {url.originalUrl}
                        </td>

                        {/* Clicks count */}
                        <td className="py-4 px-4 text-center text-slate-200 font-medium">
                          {url.clicks}
                        </td>

                        {/* Security icons (expiry / password) */}
                        <td className="py-4 px-4 text-center text-slate-500">
                          <div className="inline-flex items-center gap-2">
                            {url.password ? (
                              <Lock className="w-3.5 h-3.5 text-indigo-400" title="Password protected" />
                            ) : (
                              <Unlock className="w-3.5 h-3.5 opacity-30" />
                            )}
                            {url.expiresAt ? (
                              <Calendar className="w-3.5 h-3.5 text-fuchsia-400" title={`Expires on ${new Date(url.expiresAt).toLocaleDateString()}`} />
                            ) : (
                              <Calendar className="w-3.5 h-3.5 opacity-30" />
                            )}
                          </div>
                        </td>

                        {/* Row action buttons */}
                        <td className="py-4 pl-4 text-right">
                          <div className="inline-flex items-center gap-2">
                            
                            {/* Copy button */}
                            <button
                              onClick={() => handleCopy(url.id, url.shortCode)}
                              className="p-2 border border-slate-800 rounded-lg hover:border-slate-700 hover:text-white transition-colors"
                              title="Copy Short Link"
                            >
                              {copiedId === url.id ? (
                                <Check className="w-3.5 h-3.5 text-emerald-400" />
                              ) : (
                                <Copy className="w-3.5 h-3.5" />
                              )}
                            </button>

                            {/* QR Code trigger */}
                            <button
                              onClick={() => openQrModal(url)}
                              className="p-2 border border-slate-800 rounded-lg hover:border-slate-700 hover:text-white transition-colors"
                              title="Generate QR Code"
                            >
                              <QrCode className="w-3.5 h-3.5" />
                            </button>

                            {/* Analytics Link */}
                            <Link
                              href={`/dashboard/analytics/${url.id}`}
                              className="p-2 border border-slate-800 rounded-lg hover:border-slate-700 hover:text-white transition-colors"
                              title="View Analytics"
                            >
                              <BarChart3 className="w-3.5 h-3.5 text-fuchsia-400" />
                            </Link>

                            {/* Edit parameters button */}
                            <button
                              onClick={() => openEditModal(url)}
                              className="p-2 border border-slate-800 rounded-lg hover:border-slate-700 hover:text-white transition-colors"
                              title="Edit URL Settings"
                            >
                              <Edit className="w-3.5 h-3.5" />
                            </button>

                            {/* Delete button */}
                            <button
                              onClick={() => handleDelete(url.id)}
                              className="p-2 border border-slate-800 hover:border-red-950 rounded-lg hover:text-red-400 transition-colors"
                              title="Delete Link"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </section>
      </main>

      {/* --- QR Code Modal --- */}
      {qrUrl && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-sm p-6 relative shadow-2xl">
            <button
              onClick={() => setQrUrl(null)}
              className="absolute right-4 top-4 text-slate-500 hover:text-slate-300 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>

            <h3 className="text-base font-bold text-white mb-4 flex items-center gap-2">
              <QrCode className="w-4 h-4 text-violet-400" />
              QR Code Generator
            </h3>

            {/* QR display box */}
            <div className="bg-white p-4 rounded-xl w-60 h-60 mx-auto flex items-center justify-center shadow-inner">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={`https://api.qrserver.com/v1/create-qr-code/?size=250x250&color=${qrColor}&data=${encodeURIComponent(`${baseOrigin}/${qrUrl.shortCode}`)}`}
                alt={`QR code for ${qrUrl.shortCode}`}
                className="w-full h-full"
              />
            </div>

            {/* QR customization parameter colors */}
            <div className="mt-6 space-y-2">
              <label className="text-[10px] uppercase font-bold tracking-widest text-slate-500">QR Code Color</label>
              <div className="flex items-center gap-3">
                {[
                  { name: "Black", hex: "000000", bg: "bg-black" },
                  { name: "Violet", hex: "8b5cf6", bg: "bg-violet-500" },
                  { name: "Emerald", hex: "10b981", bg: "bg-emerald-500" },
                  { name: "Indigo", hex: "6366f1", bg: "bg-indigo-500" },
                  { name: "Rose", hex: "f43f5e", bg: "bg-rose-500" },
                ].map((color) => (
                  <button
                    key={color.hex}
                    onClick={() => setQrColor(color.hex)}
                    className={`w-6 h-6 rounded-full ${color.bg} border-2 ${qrColor === color.hex ? "border-white" : "border-transparent"} transition-all`}
                    title={color.name}
                  />
                ))}
              </div>
            </div>

            {/* Download */}
            <button
              onClick={() => downloadQr(qrUrl.shortCode)}
              className="mt-6 w-full bg-slate-950 hover:bg-slate-800 text-white font-semibold py-2.5 px-4 rounded-xl border border-slate-800 flex items-center justify-center gap-2 text-xs transition-colors"
            >
              <Download className="w-4 h-4" />
              Download PNG
            </button>
          </div>
        </div>
      )}

      {/* --- Edit URL Settings Modal --- */}
      {editUrl && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-md p-6 relative shadow-2xl">
            <button
              onClick={() => setEditUrl(null)}
              className="absolute right-4 top-4 text-slate-500 hover:text-slate-300 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>

            <h3 className="text-base font-bold text-white mb-6 flex items-center gap-2">
              <Edit className="w-4 h-4 text-violet-400" />
              Edit Link Settings (/{editUrl.shortCode})
            </h3>

            <form onSubmit={handleUpdate} className="space-y-4">
              {/* Original URL */}
              <div className="space-y-1.5">
                <label className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">Destination URL</label>
                <input
                  type="text"
                  value={editOriginalUrl}
                  onChange={(e) => setEditOriginalUrl(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2 text-white text-xs focus:outline-none focus:border-violet-500"
                />
              </div>

              {/* Password modification */}
              <div className="space-y-1.5">
                <label className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">New Password Gate</label>
                <input
                  type="password"
                  value={editPassword}
                  onChange={(e) => {
                    setEditPassword(e.target.value);
                    setEditClearPassword(false);
                  }}
                  disabled={editClearPassword}
                  placeholder={editUrl.password ? "•••••••• (Password Enabled)" : "Add a password protection"}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2 text-white placeholder-slate-600 text-xs focus:outline-none focus:border-violet-500 disabled:opacity-30"
                />
                {editUrl.password && (
                  <div className="flex items-center gap-2 mt-1">
                    <input
                      type="checkbox"
                      id="clear-pwd"
                      checked={editClearPassword}
                      onChange={(e) => {
                        setEditClearPassword(e.target.checked);
                        if (e.target.checked) setEditPassword("");
                      }}
                      className="rounded accent-violet-600 bg-slate-950 border-slate-800"
                    />
                    <label htmlFor="clear-pwd" className="text-[10px] text-slate-400 cursor-pointer">
                      Remove password restriction
                    </label>
                  </div>
                )}
              </div>

              {/* Expiration date modification */}
              <div className="space-y-1.5">
                <label className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">Expiry Date</label>
                <input
                  type="date"
                  value={editExpiresAt}
                  min={new Date().toISOString().split("T")[0]}
                  disabled={editClearExpiresAt}
                  onChange={(e) => {
                    setEditExpiresAt(e.target.value);
                    setEditClearExpiresAt(false);
                  }}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2 text-white text-xs focus:outline-none focus:border-violet-500 disabled:opacity-30"
                />
                {editUrl.expiresAt && (
                  <div className="flex items-center gap-2 mt-1">
                    <input
                      type="checkbox"
                      id="clear-exp"
                      checked={editClearExpiresAt}
                      onChange={(e) => {
                        setEditClearExpiresAt(e.target.checked);
                        if (e.target.checked) setEditExpiresAt("");
                      }}
                      className="rounded accent-violet-600 bg-slate-950 border-slate-800"
                    />
                    <label htmlFor="clear-exp" className="text-[10px] text-slate-400 cursor-pointer">
                      Remove link expiry date
                    </label>
                  </div>
                )}
              </div>

              {editError && <p className="text-red-400 text-xs font-medium">{editError}</p>}

              <div className="flex gap-3 pt-4">
                <button
                  type="button"
                  onClick={() => setEditUrl(null)}
                  className="w-1/2 border border-slate-800 text-slate-400 hover:text-white py-2.5 px-4 rounded-xl text-xs transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={updating}
                  className="w-1/2 bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 text-white font-semibold py-2.5 px-4 rounded-xl text-xs transition-all shadow-lg flex items-center justify-center"
                >
                  {updating ? (
                    <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  ) : (
                    "Save Changes"
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
