import Link from "next/link";
import { Clock } from "lucide-react";

export default function ExpiredPage() {
  return (
    <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center p-4">
      <div className="w-full max-w-sm border border-slate-900 bg-slate-900/10 p-6 rounded-lg shadow-xl text-center space-y-6">
        <div className="space-y-2">
          <div className="w-10 h-10 rounded border border-slate-800 bg-slate-900/60 flex items-center justify-center mx-auto text-red-400">
            <Clock className="w-4 h-4" />
          </div>
          <h1 className="text-base font-bold text-white">Link expired</h1>
          <p className="text-slate-500 text-xs leading-relaxed max-w-xs mx-auto">
            The link you are trying to access has reached its expiration date and is no longer active.
          </p>
        </div>

        <Link
          href="/"
          className="block w-full bg-white hover:bg-slate-200 text-slate-950 font-semibold py-2 px-4 rounded text-xs transition-colors"
        >
          Go to home
        </Link>
      </div>

      <p className="mt-6 text-[10px] text-slate-700">
        Powered by LinkForge
      </p>
    </div>
  );
}
