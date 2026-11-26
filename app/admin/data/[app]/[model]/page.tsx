"use client";

import { use } from "react";
import Link from "next/link";
import AdminGate from "@/components/platform/AdminGate";
import AdminModelList from "@/components/platform/AdminModelList";
import AdminShell from "@/components/platform/AdminShell";

export default function AdminDataListPage({ params }: { params: Promise<{ app: string; model: string }> }) {
  const { app, model } = use(params);
  const title = model.replace(/_/g, " ");

  return (
    <AdminGate>
      <AdminShell
        title={title}
        subtitle={
          <>
            <Link href="/admin/dashboard" className="text-berry hover:underline">
              ← Admin home
            </Link>
            {" · "}
            {app}/{model}
          </>
        }
      >
        <AdminModelList app={app} model={model} />
      </AdminShell>
    </AdminGate>
  );
}
