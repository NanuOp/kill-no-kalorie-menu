"use client";

import AdminShell from "@/components/platform/AdminShell";
import AdminGate from "@/components/platform/AdminGate";
import AdminModelBrowser from "@/components/platform/AdminModelBrowser";

export default function AdminQuestPage() {
  return (
    <AdminShell title="Quest 01" subtitle="Browse and manage data models.">
      <AdminGate>
        <AdminModelBrowser />
      </AdminGate>
    </AdminShell>
  );
}