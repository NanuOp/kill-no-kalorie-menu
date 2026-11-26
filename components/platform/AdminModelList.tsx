"use client";

import Link from "next/link";
import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import {
  cellText,
  deleteAdminModelRow,
  fetchAdminModelList,
  modelRowPath,
} from "@/lib/platform/adminCrud";

export default function AdminModelList({ app, model }: { app: string; model: string }) {
  const router = useRouter();
  const qc = useQueryClient();
  const [q, setQ] = useState("");

  const { data, isLoading, isError, error } = useQuery({
    queryKey: ["admin-model-list", app, model, q],
    queryFn: () => fetchAdminModelList(app, model, q || undefined),
    retry: 1,
  });

  const remove = useMutation({
    mutationFn: (id: number) => deleteAdminModelRow(app, model, id),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["admin-model-list", app, model] }),
  });

  const cols = data?.list_display?.length ? data.list_display : ["__str__"];

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Search…"
          className="min-w-[200px] flex-1 border border-ink/20 bg-white px-3 py-2 font-mono text-sm"
        />
        {data?.permissions.add && (
          <Link
            href={modelRowPath(app, model, "new")}
            className="border border-ink bg-ink px-4 py-2 font-mono text-[10px] uppercase tracking-widest text-paper hover:bg-berry"
          >
            Add
          </Link>
        )}
      </div>

      {isError && (
        <p className="mt-6 text-sm text-berry">{(error as Error).message}</p>
      )}

      {isLoading && <p className="mt-6 font-mono text-sm text-ink/50">Loading…</p>}

      <div className="mt-6 overflow-x-auto">
        <table className="w-full min-w-[640px] border-collapse text-left text-sm">
          <thead>
            <tr className="border-b border-ink/15 font-mono text-[10px] uppercase tracking-widest text-ink/45">
              {cols.map((c) => (
                <th key={c} className="px-3 py-2">
                  {c.replace(/_/g, " ")}
                </th>
              ))}
              <th className="px-3 py-2">Actions</th>
            </tr>
          </thead>
          <tbody>
            {data?.results.map((row) => (
              <tr key={String(row.id)} className="border-b border-ink/10 hover:bg-white/80">
                {cols.map((c) => (
                  <td key={c} className="px-3 py-2">
                    {cellText(row[c])}
                  </td>
                ))}
                <td className="px-3 py-2">
                  <div className="flex gap-2">
                    {data.permissions.change && (
                      <button
                        type="button"
                        onClick={() => router.push(modelRowPath(app, model, Number(row.id)))}
                        className="font-mono text-[9px] uppercase tracking-widest text-berry hover:underline"
                      >
                        Edit
                      </button>
                    )}
                    {data.permissions.delete && (
                      <button
                        type="button"
                        onClick={() => {
                          if (confirm("Delete this record?")) remove.mutate(Number(row.id));
                        }}
                        className="font-mono text-[9px] uppercase tracking-widest text-ink/40 hover:text-berry"
                      >
                        Delete
                      </button>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {data?.results.length === 0 && !isLoading && (
          <p className="py-12 text-center font-mono text-xs uppercase text-ink/40">No records</p>
        )}
      </div>
      {data && (
        <p className="mt-4 font-mono text-[10px] uppercase tracking-widest text-ink/40">
          {data.count} total
        </p>
      )}
    </div>
  );
}
