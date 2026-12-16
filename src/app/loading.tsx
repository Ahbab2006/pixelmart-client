import { Loader2 } from "lucide-react";

export default function GlobalLoading() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-3 bg-[#FAFAF9] px-4">
      <Loader2 className="h-9 w-9 animate-spin text-indigo-600" />
      <p className="text-sm font-medium text-slate-600">Loading PixelMart...</p>
    </div>
  );
}
