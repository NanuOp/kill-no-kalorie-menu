"use client";

import { use } from "react";
import Link from "next/link";
import AdminGate from "@/components/platform/AdminGate";
import AdminModelForm from "@/components/platform/AdminModelForm";
import AdminShell from "@/components/platform/AdminShell";
import { modelPath } from "@/lib/platform/adminCrud";

export default function AdminDataDetailPage({
  params,
}: {
  params: Promise<{ app: string; model: string; id: string }>;
}) {
  const { app, model, id } = use(params);
  const isNew = id === "new";
  const numericId = isNew ? "new" : Number(id);
  const title = isNew ? `Add ${model}` : `Edit ${model} #${id}`;

  return (
    <AdminGate>
      <AdminShell
        title={title}
        subtitle={
          <Link href={modelPath(app, model)} className="text-berry hover:underline">
            ← Back to list
          </Link>
        }
      >
        <AdminModelForm app={app} model={model} id={numericId as number | "new"} />
      </AdminShell>
    </AdminGate>
  );
}
