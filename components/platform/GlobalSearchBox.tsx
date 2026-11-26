"use client";

import { useInfiniteQuery } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { globalSearch } from "@/lib/platform/client";

const PAGE_SIZE = 20;

export default function GlobalSearchBox() {
  const [q, setQ] = useState("");
  const debounced = useDebounced(q, 300);

  const { data, isFetching, isFetchingNextPage, fetchNextPage, hasNextPage } = useInfiniteQuery({
    queryKey: ["search", debounced],
    queryFn: ({ pageParam }) => globalSearch(debounced, undefined, pageParam, PAGE_SIZE),
    initialPageParam: 1,
    getNextPageParam: (last) => (last.has_more ? last.page + 1 : undefined),
    enabled: debounced.length >= 2,
  });

  const hits = data?.pages.flatMap((p) => p.results) ?? [];
  const total = data?.pages[0]?.count ?? 0;

  return (
    <div className="mx-auto max-w-3xl px-6 py-16 text-ink">
      <h1 className="font-display text-4xl uppercase tracking-tight">Search</h1>
      <input
        value={q}
        onChange={(e) => setQ(e.target.value)}
        placeholder="Menu, cities, FAQs…"
        className="mt-6 w-full border border-ink/20 bg-paper px-4 py-3 font-mono text-sm"
      />
      {isFetching && !isFetchingNextPage && (
        <p className="mt-3 font-mono text-xs text-ink/50">Searching…</p>
      )}
      {total > 0 && debounced.length >= 2 && (
        <p className="mt-3 font-mono text-[10px] uppercase tracking-widest text-ink/45">
          {hits.length} of {total} result{total === 1 ? "" : "s"}
        </p>
      )}
      <ul className="mt-6 space-y-3">
        {hits.map((hit, i) => (
          <li key={`${hit.type}-${hit.id ?? hit.slug ?? hit.title}-${i}`} className="border border-ink/10 p-4">
            <span className="font-mono text-[10px] uppercase tracking-widest text-berry">{hit.type}</span>
            <p className="font-display text-xl">{hit.title}</p>
            {hit.subtitle && <p className="text-sm text-ink/60">{hit.subtitle}</p>}
          </li>
        ))}
      </ul>
      {hasNextPage && (
        <button
          type="button"
          disabled={isFetchingNextPage}
          onClick={() => fetchNextPage()}
          className="mt-6 inline-flex min-h-11 items-center border border-ink/20 px-6 font-mono text-[10px] uppercase tracking-widest text-ink/70 transition-colors hover:bg-ink hover:text-paper disabled:opacity-50"
        >
          {isFetchingNextPage ? "Loading…" : "Load more"}
        </button>
      )}
    </div>
  );
}

function useDebounced(value: string, ms: number) {
  const [v, setV] = useState(value);
  useEffect(() => {
    const t = setTimeout(() => setV(value), ms);
    return () => clearTimeout(t);
  }, [value, ms]);
  return v;
}
