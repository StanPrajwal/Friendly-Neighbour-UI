import React from "react";
import { Trophy } from "lucide-react";
import { EmptyState } from "@/components/ui/EmptyState";

export default function MatchesPage() {
  return (
    <div className="py-12">
      <EmptyState
        icon={Trophy}
        title="Matches Coming Soon in Phase 2"
        description="Captain match scheduling, slot booking with atomic locking, and team roster formation are scheduled for Phase 2."
      />
    </div>
  );
}
