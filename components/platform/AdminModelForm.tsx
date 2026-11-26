"use client";

import { useState } from "react";
import { useMutation, useQuery } from "@tanstack/react-query";
import {
  fetchAdminModelRow,
  createAdminModelRow,
  updateAdminModelRow,
  fetchAdminModelMeta,
} from "@/lib/platform/adminCrud";

export default function AdminModelForm({
  app,
  model,
  id,
}: {
  app: string;
  model: string;
  id: number | "new";
}) {
  const { data: meta } = useQuery({
    queryKey: ["admin-meta", app, model],
    queryFn: () => fetchAdminModelMeta(app, model),
  });

  const { data: row } = useQuery({
    queryKey: ["admin-row", app, model, id],
    queryFn: () => fetchAdminModelRow(app, model, id as number),
    enabled: id !== "new",
  });

  const create = useMutation({
    mutationFn: (body: Record<string, unknown>) => createAdminModelRow(app, model, body),
  });

  const update = useMutation({
    mutationFn: (body: Record<string, unknown>) => updateAdminModelRow(app, model, id as number, body),
  });

  return (
    <div className="space-y-6">
      <p className="font-mono text-sm text-ink/50">
        Form for {app}/{model} — {id === "new" ? "add" : `edit #${id}`}
      </p>
      <div className="flex gap-2 font-mono text-[10px] uppercase tracking-widest text-ink/45">
        <p>Model metadata:</p>
        <pre className="overflow-auto text-xs">{JSON.stringify(meta, null, 2)}</pre>
      </div>
      <div className="text-sm text-ink/50">
        <p>Row data (if editing):</p>
        <pre className="mt-2 overflow-auto text-xs">{JSON.stringify(row, null, 2)}</pre>
      </div>
    </div>
  );
}