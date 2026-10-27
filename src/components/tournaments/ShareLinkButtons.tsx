"use client";

import React, { useState } from "react";
import { Check, Link2, MessageCircle } from "lucide-react";
import { whatsappShareUrl } from "@/lib/share";

/** WhatsApp + copy buttons for a ready-made message. */
export const ShareLinkButtons: React.FC<{ text: () => string; whatsappLabel?: string; copyLabel?: string }> = ({
  text,
  whatsappLabel = "Share on WhatsApp",
  copyLabel = "Copy",
}) => {
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text());
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      window.prompt("Copy this:", text());
    }
  };
  return (
    <div className="flex flex-wrap items-center gap-2">
      <button
        type="button"
        onClick={() => window.open(whatsappShareUrl(text()), "_blank", "noopener,noreferrer")}
        className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-xl bg-[#25D366] hover:bg-[#1ebe5b] text-zinc-950"
      >
        <MessageCircle className="w-3.5 h-3.5" /> {whatsappLabel}
      </button>
      <button
        type="button"
        onClick={copy}
        className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-xl border border-zinc-700 hover:bg-zinc-800/60 text-zinc-200"
      >
        {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Link2 className="w-3.5 h-3.5" />}
        {copied ? "Copied" : copyLabel}
      </button>
    </div>
  );
};
