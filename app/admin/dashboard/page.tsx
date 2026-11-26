"use client";

import AdminShell, { AdminStat } from "@/components/platform/AdminShell";
import AdminGate from "@/components/platform/AdminGate";
import AdminDashboard from "@/components/platform/AdminDashboard";

export default function AdminDashboardPage() {
  return (
    <AdminShell
      title="Dashboard"
      subtitle="Revenue, orders, and seasonal performance at a glance."
    >
      <AdminGate>
        <AdminDashboard />
      </AdminGate>
    </AdminShell>
  );
}