"use client";

import React, { useState, useEffect } from "react";
import { createPortal } from "react-dom";
import { MessageSquarePlus, X, Send, CheckCircle, AlertCircle, Bug } from "lucide-react";
import { api } from "@/lib/api";
import { useAuth } from "@/context/AuthContext";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";

const FEEDBACK_CATEGORIES = [
  { value: "BUG", label: "🐛 Bug or Crash Report" },
  { value: "SCOREBOARD", label: "🏏 Live Scoreboard Issue" },
  { value: "MATCH_ISSUE", label: "👥 Match or Lineup Issue" },
  { value: "VENUE", label: "📍 Venue / Map Discovery Issue" },
  { value: "SUGGESTION", label: "💡 Feature Idea / Suggestion" },
  { value: "OTHER", label: "💬 General Beta Feedback" },
];

export function BetaFeedbackModal() {
  const { user } = useAuth();
  const [isOpen, setIsOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [category, setCategory] = useState("BUG");
  const [title, setTitle] = useState("");
  const [message, setMessage] = useState("");
  const [email, setEmail] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    setMounted(true);
  }, []);

  const handleOpen = () => {
    setIsOpen(true);
    setSuccess(false);
    setErrorMessage(null);
    if (user?.email) {
      setEmail(user.email);
    }
  };

  const handleClose = () => {
    setIsOpen(false);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !message.trim()) return;

    setSubmitting(true);
    setErrorMessage(null);

    try {
      await api.submitFeedback({
        category,
        title: title.trim(),
        message: message.trim(),
        contact_email: email.trim() || undefined,
      });

      setSuccess(true);
      setTitle("");
      setMessage("");
      setTimeout(() => {
        setSuccess(false);
        setIsOpen(false);
      }, 2500);
    } catch (err: unknown) {
      const e = err as { message?: string };
      setErrorMessage(e.message || "Failed to submit feedback. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      {/* Floating or header trigger button */}
      <button
        type="button"
        onClick={handleOpen}
        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 text-xs font-semibold transition-all hover:scale-105 shadow-sm"
        title="Report a bug or submit feedback"
      >
        <Bug className="w-3.5 h-3.5" />
        <span className="hidden sm:inline">Beta Feedback</span>
      </button>

      {/* Render modal directly in document.body via Portal to escape header backdrop-filter & stacking context */}
      {isOpen && mounted && createPortal(
        <div
          className="fixed inset-0 z-[99999] flex items-center justify-center p-3 sm:p-4 bg-black/80 backdrop-blur-sm overflow-y-auto"
          onClick={(e) => {
            if (e.target === e.currentTarget) handleClose();
          }}
        >
          <div className="w-full max-w-lg max-h-[90vh] flex flex-col rounded-2xl bg-zinc-900 border border-zinc-800 shadow-2xl overflow-hidden my-auto relative z-10">
            {/* Header (pinned) */}
            <div className="flex items-center justify-between p-4 sm:p-5 border-b border-zinc-800 shrink-0 bg-zinc-900">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400 shrink-0">
                  <MessageSquarePlus className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="font-bold text-sm text-zinc-100">Beta User Feedback</h3>
                  <p className="text-[11px] text-zinc-400">Help improve FriendlyNeighbour during beta</p>
                </div>
              </div>
              <button
                type="button"
                onClick={handleClose}
                className="p-1.5 rounded-lg text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800 transition-colors"
                aria-label="Close feedback modal"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Content (Scrollable if viewport is short) */}
            <div className="p-4 sm:p-5 overflow-y-auto flex-1 space-y-4">
              {success ? (
                <div className="py-8 text-center space-y-3">
                  <div className="w-12 h-12 rounded-full bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center mx-auto text-emerald-400">
                    <CheckCircle className="w-6 h-6" />
                  </div>
                  <h4 className="font-bold text-sm text-zinc-100">Thank You!</h4>
                  <p className="text-xs text-zinc-400 max-w-xs mx-auto">
                    Your report has been logged successfully. The team will review your feedback to make the app better!
                  </p>
                </div>
              ) : (
                <form id="beta-feedback-form" onSubmit={handleSubmit} className="space-y-4" autoComplete="off">
                  {errorMessage && (
                    <div className="p-3 rounded-xl bg-red-950/60 border border-red-800 text-red-300 text-xs flex items-center gap-2">
                      <AlertCircle className="w-4 h-4 shrink-0 text-red-400" />
                      <span>{errorMessage}</span>
                    </div>
                  )}

                  {/* Category Selector */}
                  <div className="flex flex-col gap-1.5">
                    <label className="text-xs font-semibold text-zinc-300">Category</label>
                    <select
                      value={category}
                      onChange={(e) => setCategory(e.target.value)}
                      className="w-full px-3 py-2.5 rounded-xl bg-zinc-950 border border-zinc-700 text-zinc-100 text-xs focus:outline-none focus:ring-1 focus:ring-emerald-500"
                    >
                      {FEEDBACK_CATEGORIES.map((cat) => (
                        <option key={cat.value} value={cat.value}>
                          {cat.label}
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Summary Title */}
                  <Input
                    label="Title / Summary"
                    placeholder="e.g. Strike didn't rotate on single"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    required
                    autoComplete="off"
                    className="text-xs"
                  />

                  {/* Description */}
                  <div className="flex flex-col gap-1.5">
                    <label className="text-xs font-semibold text-zinc-300">Details / Steps to reproduce</label>
                    <textarea
                      rows={3}
                      placeholder="Describe what happened, what device you were using, or your suggestion..."
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      required
                      autoComplete="off"
                      className="w-full px-3 py-2.5 rounded-xl bg-zinc-950 border border-zinc-700 text-zinc-100 placeholder-zinc-500 text-xs focus:outline-none focus:ring-1 focus:ring-emerald-500 resize-none"
                    />
                  </div>

                  {/* Optional Email */}
                  <Input
                    label="Contact Email (Optional)"
                    placeholder="you@example.com"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    autoComplete="off"
                    className="text-xs"
                  />
                </form>
              )}
            </div>

            {/* Footer (pinned) */}
            {!success && (
              <div className="flex items-center justify-end gap-2 p-3 sm:p-4 border-t border-zinc-800 bg-zinc-900/90 shrink-0">
                <Button type="button" variant="outline" size="sm" onClick={handleClose}>
                  Cancel
                </Button>
                <Button type="submit" form="beta-feedback-form" size="sm" isLoading={submitting}>
                  <Send className="w-3.5 h-3.5 mr-1.5" /> Submit Report
                </Button>
              </div>
            )}
          </div>
        </div>,
        document.body
      )}
    </>
  );
}
