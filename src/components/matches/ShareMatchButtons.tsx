"use client";

import React, { useState } from "react";
import { Check, Link2, MessageCircle } from "lucide-react";
import { Match } from "@/types";
import { buildMatchInviteText, whatsappShareUrl } from "@/lib/share";

export const ShareMatchButtons: React.FC<{ match: Match }> = ({ match }) => {
  const [copied, setCopied] = useState(false);

  const matchUrl = () => `${window.location.origin}/matches/${match.id}`;

  const handleWhatsApp = () => {
    window.open(whatsappShareUrl(buildMatchInviteText(match, matchUrl())), "_blank", "noopener,noreferrer");
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(buildMatchInviteText(match, matchUrl()));
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard can be blocked (e.g. insecure context); fall back to the bare link
      window.prompt("Copy this link:", matchUrl());
    }
  };

  return (
    <div className="flex items-center gap-2">
      <button
        type="button"
        onClick={handleWhatsApp}
        className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-xl bg-[#25D366] hover:bg-[#1ebe5b] text-zinc-950 transition-colors"
      >
        <MessageCircle className="w-3.5 h-3.5" /> Invite on WhatsApp
      </button>
      <button
        type="button"
        onClick={handleCopy}
        title="Copy invite message"
        className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-xl border border-zinc-700 hover:bg-zinc-800/60 text-zinc-200 transition-colors"
      >
        {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Link2 className="w-3.5 h-3.5" />}
        {copied ? "Copied" : "Copy invite"}
      </button>
    </div>
  );
};
