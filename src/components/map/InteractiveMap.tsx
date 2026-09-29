"use client";

import dynamic from "next/dynamic";
import { InteractiveMapProps } from "./types";
import { Loader2 } from "lucide-react";

const LeafletMap = dynamic(() => import("./LeafletMap"), {
  ssr: false,
  loading: () => (
    <div className="h-[450px] w-full rounded-2xl bg-gray-100 dark:bg-gray-900 border border-gray-200 dark:border-gray-800 flex flex-col items-center justify-center text-gray-500 gap-3">
      <Loader2 className="w-7 h-7 animate-spin text-emerald-600" />
      <p className="text-sm font-medium">Loading interactive sports map...</p>
    </div>
  ),
});

export default function InteractiveMap(props: InteractiveMapProps) {
  return <LeafletMap {...props} />;
}
