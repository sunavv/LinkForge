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
  const [qrColor, setQrColor] = useState("000000");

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
      fetchUrls(search);
    } catch (err) {
      console.error(err);
      setFormError("An unexpected error occurred.");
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
    if (!confirm("Are you sure you want to delete this link?")) return;

    try {
      const res = await fetch(`/api/urls/${id}`, { method: "DELETE" });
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
    setQrColor("000000");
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
      console.error(e);
    }
  };

  const totalLinks = urls.length;
  const totalClicks = urls.reduce((acc, curr) => acc + curr.clicks, 0);
  const mostVisited = urls.length > 0 ? [...urls].sort((a, b) => b.clicks - a.clicks)[0] : null;

  return (
    <div className="min-h-screen bg-slate-950 flex flex-col font-sans">
      {/* Minimal Header */}
      <header className="w-full max-w-6xl mx-auto px-6 py-6 flex items-center justify-between border-b border-slate-900">
        <Link href="/dashboard" className="flex items-center gap-2">
          <div className="w-6 h-6 rounded bg-slate-900 border border-slate-800 flex items-center justify-center">
            <Link2 className="w-3.5 h-3.5 text-violet-400" />
          </div>
          <span className="text-sm font-semibold tracking-tight text-white">LinkForge</span>
        </Link>

        <div className="flex items-center gap-6">
          <div className="text-right hidden sm:block">
            <p className="text-[10px] text-slate-500 font-medium">Signed in as</p>
            <p className="text-xs font-semibold text-slate-300">{user.name}</p>
          </div>
          <button
            onClick={handleLogout}
            className="text-[11px] font-semibold text-slate-500 hover:text-slate-200 transition-colors flex items-center gap-1 cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            Logout
          </button>
        </div>
      </header>

      {/* Main Workspace */}
      <main className="flex-1 w-full max-w-6xl mx-auto px-6 py-8 space-y-8">
        
        {/* Minimal Stats */}
        <section className="grid grid-cols-3 gap-6">
          <div className="border border-slate-900 p-4 rounded-lg bg-slate-900/10">
            <p className="text-[10px] text-slate-500 font-bold uppercase tracking-wider">Links</p>
            <h2 className="text-xl font-bold text-white mt-1">{totalLinks}</h2>
          </div>
          
          <div className="border border-slate-900 p-4 rounded-lg bg-slate-900/10">
            <p className="text-[10px] text-slate-500 font-bold uppercase tracking-wider">Clicks</p>
            <h2 className="text-xl font-bold text-white mt-1">{totalClicks}</h2>
          </div>

          <div className="border border-slate-900 p-4 rounded-lg bg-slate-900/10">
            <p className="text-[10px] text-slate-500 font-bold uppercase tracking-wider">Top Link</p>
            {mostVisited ? (
              <p className="text-xs font-semibold text-violet-400 mt-1.5 truncate">
                /{mostVisited.shortCode} ({mostVisited.clicks})
              </p>
            ) : (
              <p className="text-xs text-slate-600 mt-1.5">-</p>
            )}
          </div>
        </section>

        <section className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* Create Form */}
          <div className="border border-slate-900 p-5 rounded-lg space-y-5 h-fit bg-slate-900/5">
            <h3 className="text-xs font-bold text-white uppercase tracking-wider pb-3 border-b border-slate-900 flex items-center gap-1.5">
              <Plus className="w-4 h-4 text-slate-500" />
              Shorten link
            </h3>

            <form onSubmit={handleCreate} className="space-y-4">
              <div className="space-y-1">
                <label className="text-[10px] text-slate-500 font-bold uppercase tracking-wider">Destination URL</label>
                <input
                  type="text"
                  value={originalUrl}
                  onChange={(e) => setOriginalUrl(e.target.value)}
                  placeholder="https://example.com/long-link"
                  className="w-full bg-slate-950 border border-slate-900 rounded px-3 py-2 text-white placeholder-slate-700 text-xs focus:outline-none focus:border-slate-800"
                />
              </div>

              <div className="space-y-1">
                <label className="text-[10px] text-slate-500 font-bold uppercase tracking-wider">Custom Alias</label>
                <input
                  type="text"
                  value={customAlias}
                  onChange={(e) => setCustomAlias(e.target.value)}
                  placeholder="alias (optional)"
                  className="w-full bg-slate-950 border border-slate-900 rounded px-3 py-2 text-white placeholder-slate-700 text-xs focus:outline-none focus:border-slate-800"
                />
              </div>

              <div className="space-y-1">
                <label className="text-[10px] text-slate-500 font-bold uppercase tracking-wider">Password Protected</label>
                <input
                  type="password"
                  value={linkPassword}
                  onChange={(e) => setLinkPassword(e.target.value)}
                  placeholder="passcode (optional)"
                  className="w-full bg-slate-950 border border-slate-900 rounded px-3 py-2 text-white placeholder-slate-700 text-xs focus:outline-none focus:border-slate-800"
                />
              </div>

              <div className="space-y-1">
                <label className="text-[10px] text-slate-500 font-bold uppercase tracking-wider">Expiry Date</label>
                <input
                  type="date"
                  value={expiresAt}
                  min={new Date().toISOString().split("T")[0]}
                  onChange={(e) => setExpiresAt(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-900 rounded px-3 py-2 text-white placeholder-slate-700 text-xs focus:outline-none focus:border-slate-800"
                />
              </div>

              {formError && <p className="text-red-400 text-[10px] font-medium">{formError}</p>}
              {formSuccess && <p className="text-emerald-400 text-[10px] font-medium">{formSuccess}</p>}

              <button
                type="submit"
                disabled={creating || !originalUrl.trim()}
                className="w-full bg-white hover:bg-slate-200 text-slate-950 font-semibold py-2.5 px-4 rounded text-xs transition-colors disabled:opacity-50"
              >
                {creating ? "Creating..." : "Shorten"}
              </button>
            </form>
          </div>

          {/* Links List */}
          <div className="lg:col-span-2 border border-slate-900 p-5 rounded-lg space-y-5 bg-slate-900/5">
            <div className="flex items-center justify-between gap-4 pb-3 border-b border-slate-900">
              <h3 className="text-xs font-bold text-white uppercase tracking-wider flex items-center gap-1.5">
                <Link2 className="w-4 h-4 text-slate-500" />
                Active links
              </h3>
              
              <div className="relative">
                <Search className="w-3.5 h-3.5 text-slate-600 absolute left-2.5 top-2.5" />
                <input
                  type="text"
                  value={search}
                  onChange={handleSearchChange}
                  placeholder="Filter links..."
                  className="bg-slate-950 border border-slate-900 rounded py-1.5 pl-8 pr-3 text-[11px] text-white placeholder-slate-700 focus:outline-none focus:border-slate-800 w-48 sm:w-56"
                />
              </div>
            </div>

            {loading ? (
              <div className="flex items-center justify-center py-20">
                <span className="w-6 h-6 border-2 border-violet-500/20 border-t-violet-500 rounded-full animate-spin" />
              </div>
            ) : urls.length === 0 ? (
              <div className="text-center py-20 text-slate-700 text-xs">
                No links created yet.
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-slate-900 text-slate-500 font-bold uppercase tracking-wider text-[10px]">
                      <th className="py-2.5 pr-4">Short Code</th>
                      <th className="py-2.5 px-4 hidden md:table-cell">Original Link</th>
                      <th className="py-2.5 px-4 text-center">Clicks</th>
                      <th className="py-2.5 px-4 text-center">Gates</th>
                      <th className="py-2.5 pl-4 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {urls.map((url) => (
                      <tr key={url.id} className="border-b border-slate-900/60 hover:bg-slate-900/10">
                        {/* Link */}
                        <td className="py-3 pr-4 font-semibold">
                          <a
                            href={`${baseOrigin}/${url.shortCode}`}
                            target="_blank"
                            rel="noreferrer"
                            className="text-violet-400 hover:underline inline-flex items-center gap-1"
                          >
                            /{url.shortCode}
                            <ExternalLink className="w-3 h-3 opacity-60" />
                          </a>
                        </td>

                        {/* Destination */}
                        <td className="py-3 px-4 max-w-[150px] truncate text-slate-500 hidden md:table-cell">
                          {url.originalUrl}
                        </td>

                        {/* Clicks */}
                        <td className="py-3 px-4 text-center text-slate-300 font-medium">
                          {url.clicks}
                        </td>

                        {/* Gating attributes */}
                        <td className="py-3 px-4 text-center text-slate-600">
                          <div className="inline-flex items-center gap-2.5 justify-center">
                            {url.password ? (
                              <Lock className="w-3.5 h-3.5 text-slate-400" title="Password gated" />
                            ) : (
                              <Unlock className="w-3.5 h-3.5 opacity-20" />
                            )}
                            {url.expiresAt ? (
                              <Calendar className="w-3.5 h-3.5 text-slate-400" title={`Expiry: ${new Date(url.expiresAt).toLocaleDateString()}`} />
                            ) : (
                              <Calendar className="w-3.5 h-3.5 opacity-20" />
                            )}
                          </div>
                        </td>

                        {/* Row Actions */}
                        <td className="py-3 pl-4 text-right">
                          <div className="inline-flex items-center gap-2.5">
                            <button
                              onClick={() => handleCopy(url.id, url.shortCode)}
                              className="text-slate-400 hover:text-slate-200 cursor-pointer"
                              title="Copy URL"
                            >
                              {copiedId === url.id ? (
                                <Check className="w-3.5 h-3.5 text-emerald-500" />
                              ) : (
                                <Copy className="w-3.5 h-3.5" />
                              )}
                            </button>

                            <button
                              onClick={() => openQrModal(url)}
                              className="text-slate-400 hover:text-slate-200 cursor-pointer"
                              title="QR Code"
                            >
                              <QrCode className="w-3.5 h-3.5" />
                            </button>

                            <Link
                              href={`/dashboard/analytics/${url.id}`}
                              className="text-slate-400 hover:text-slate-200 cursor-pointer"
                              title="Analytics"
                            >
                              <BarChart3 className="w-3.5 h-3.5" />
                            </Link>

                            <button
                              onClick={() => openEditModal(url)}
                              className="text-slate-400 hover:text-slate-200 cursor-pointer"
                              title="Edit"
                            >
                              <Edit className="w-3.5 h-3.5" />
                            </button>

                            <button
                              onClick={() => handleDelete(url.id)}
                              className="text-slate-500 hover:text-red-400 cursor-pointer"
                              title="Delete"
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
        <div className="fixed inset-0 z-50 bg-slate-950/85 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-lg w-full max-w-xs p-5 relative shadow-2xl">
            <button
              onClick={() => setQrUrl(null)}
              className="absolute right-3.5 top-3.5 text-slate-500 hover:text-slate-300"
            >
              <X className="w-4.5 h-4.5" />
            </button>

            <h3 className="text-xs font-bold text-white uppercase tracking-wider mb-4 flex items-center gap-1.5">
              <QrCode className="w-4 h-4 text-violet-400" />
              QR Generator
            </h3>

            <div className="bg-white p-3 rounded mx-auto w-48 h-48 flex items-center justify-center">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={`https://api.qrserver.com/v1/create-qr-code/?size=250x250&color=${qrColor}&data=${encodeURIComponent(`${baseOrigin}/${qrUrl.shortCode}`)}`}
                alt={`QR code for ${qrUrl.shortCode}`}
                className="w-full h-full"
              />
            </div>

            <div className="mt-5 space-y-1.5 text-left">
              <label className="text-[9px] uppercase font-bold tracking-widest text-slate-500">Color</label>
              <div className="flex gap-2">
                {[
                  { name: "Black", hex: "000000", bg: "bg-black" },
                  { name: "Violet", hex: "8b5cf6", bg: "bg-violet-500" },
                  { name: "Emerald", hex: "10b981", bg: "bg-emerald-500" },
                  { name: "Indigo", hex: "6366f1", bg: "bg-indigo-500" },
                ].map((color) => (
                  <button
                    key={color.hex}
                    onClick={() => setQrColor(color.hex)}
                    className={`w-5 h-5 rounded-full ${color.bg} border ${qrColor === color.hex ? "border-white" : "border-transparent"}`}
                    title={color.name}
                  />
                ))}
              </div>
            </div>

            <button
              onClick={() => downloadQr(qrUrl.shortCode)}
              className="mt-5 w-full bg-slate-950 hover:bg-slate-800 text-white font-semibold py-2 rounded text-xs border border-slate-850 flex items-center justify-center gap-1.5"
            >
              <Download className="w-3.5 h-3.5" />
              Download
            </button>
          </div>
        </div>
      )}

      {/* --- Edit URL Modal --- */}
      {editUrl && (
        <div className="fixed inset-0 z-50 bg-slate-950/85 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-lg w-full max-w-sm p-5 relative shadow-2xl">
            <button
              onClick={() => setEditUrl(null)}
              className="absolute right-3.5 top-3.5 text-slate-500 hover:text-slate-300"
            >
              <X className="w-4.5 h-4.5" />
            </button>

            <h3 className="text-xs font-bold text-white uppercase tracking-wider mb-5 flex items-center gap-1.5">
              <Edit className="w-4 h-4 text-violet-400" />
              Edit Settings (/{editUrl.shortCode})
            </h3>

            <form onSubmit={handleUpdate} className="space-y-4 text-left">
              <div className="space-y-1">
                <label className="text-[10px] font-semibold uppercase tracking-wider text-slate-500">Destination URL</label>
                <input
                  type="text"
                  value={editOriginalUrl}
                  onChange={(e) => setEditOriginalUrl(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-900 rounded px-3 py-2 text-white text-xs focus:outline-none"
                />
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-semibold uppercase tracking-wider text-slate-500">Password</label>
                <input
                  type="password"
                  value={editPassword}
                  onChange={(e) => {
                    setEditPassword(e.target.value);
                    setEditClearPassword(false);
                  }}
                  disabled={editClearPassword}
                  placeholder={editUrl.password ? "••••••••" : "Add passcode"}
                  className="w-full bg-slate-950 border border-slate-900 rounded px-3 py-2 text-white placeholder-slate-700 text-xs focus:outline-none disabled:opacity-30"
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
                      className="rounded accent-violet-650 bg-slate-950 border-slate-850"
                    />
                    <label htmlFor="clear-pwd" className="text-[10px] text-slate-500 cursor-pointer">
                      Remove password restriction
                    </label>
                  </div>
                )}
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-semibold uppercase tracking-wider text-slate-500">Expiry Date</label>
                <input
                  type="date"
                  value={editExpiresAt}
                  min={new Date().toISOString().split("T")[0]}
                  disabled={editClearExpiresAt}
                  onChange={(e) => {
                    setEditExpiresAt(e.target.value);
                    setEditClearExpiresAt(false);
                  }}
                  className="w-full bg-slate-950 border border-slate-900 rounded px-3 py-2 text-white text-xs focus:outline-none disabled:opacity-30"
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
                      className="rounded accent-violet-650 bg-slate-950 border-slate-850"
                    />
                    <label htmlFor="clear-exp" className="text-[10px] text-slate-500 cursor-pointer">
                      Remove link expiry date
                    </label>
                  </div>
                )}
              </div>

              {editError && <p className="text-red-400 text-[10px] font-medium">{editError}</p>}

              <div className="flex gap-2 pt-3">
                <button
                  type="button"
                  onClick={() => setEditUrl(null)}
                  className="w-1/2 border border-slate-900 text-slate-500 hover:text-slate-300 py-2 rounded text-xs"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={updating}
                  className="w-1/2 bg-white hover:bg-slate-200 text-slate-950 font-semibold py-2 rounded text-xs transition-colors flex items-center justify-center"
                >
                  {updating ? "Saving..." : "Save"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
