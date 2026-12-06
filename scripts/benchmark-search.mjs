/**
 * Mede latência de listLinksPage (mesma lógica do app) contra o Supabase remoto.
 * Uso: node --env-file=.env.local scripts/benchmark-search.mjs
 */
import { createClient } from "@supabase/supabase-js";
import { performance } from "node:perf_hooks";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
const PAGE_SIZE = 25;

if (!url || !anonKey) {
  console.error(
    "Defina NEXT_PUBLIC_SUPABASE_URL e NEXT_PUBLIC_SUPABASE_ANON_KEY",
  );
  process.exit(1);
}

function escapeIlikePattern(value) {
  return value.replace(/\\/g, "\\\\").replace(/%/g, "\\%").replace(/_/g, "\\_");
}

function searchSuggestsNoExpiration(rawQuery) {
  const normalized = rawQuery
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .toLowerCase();
  return (
    normalized.includes("sem expiracao") || normalized.includes("sem expira")
  );
}

function brazilDayRangeUtc(year, month, day) {
  const probe = new Date(Date.UTC(year, month - 1, day, 15, 0, 0, 0));
  if (
    probe.getUTCFullYear() !== year ||
    probe.getUTCMonth() !== month - 1 ||
    probe.getUTCDate() !== day
  ) {
    return null;
  }
  const start = new Date(Date.UTC(year, month - 1, day, 3, 0, 0, 0));
  const end = new Date(Date.UTC(year, month - 1, day + 1, 2, 59, 59, 999));
  return { start: start.toISOString(), end: end.toISOString() };
}

function extractCreatedAtDayRanges(rawQuery) {
  const ranges = [];
  const seen = new Set();
  const pattern = /\b(\d{1,2}\/\d{1,2}\/\d{4})\b/g;
  for (const match of rawQuery.matchAll(pattern)) {
    const token = match[1];
    const parts = token.split("/");
    const day = Number.parseInt(parts[0], 10);
    const month = Number.parseInt(parts[1], 10);
    const year = Number.parseInt(parts[2], 10);
    const range = brazilDayRangeUtc(year, month, day);
    if (!range) continue;
    const key = `${range.start}|${range.end}`;
    if (seen.has(key)) continue;
    seen.add(key);
    ranges.push(range);
  }
  return ranges;
}

function buildSearchOrFilter(rawQuery, tagLinkIds) {
  const trimmed = rawQuery.trim();
  if (!trimmed) return null;
  const pattern = escapeIlikePattern(trimmed);
  const parts = [
    `title.ilike.%${pattern}%`,
    `slug.ilike.%${pattern}%`,
    `destination_url.ilike.%${pattern}%`,
  ];
  if (searchSuggestsNoExpiration(trimmed)) {
    parts.push("expires_at.is.null");
  }
  if (tagLinkIds.length > 0) {
    parts.push(`id.in.(${tagLinkIds.join(",")})`);
  }
  for (const dayRange of extractCreatedAtDayRanges(rawQuery)) {
    parts.push(
      `and(created_at.gte.${dayRange.start},created_at.lte.${dayRange.end})`,
    );
  }
  return parts.join(",");
}

async function findLinkIdsByTagName(supabase, term) {
  if (!term) return [];
  const { data, error } = await supabase
    .from("link_tags")
    .select("link_id, tags!inner(name)")
    .ilike("tags.name", `%${term}%`);
  if (error) return [];
  return [...new Set((data ?? []).map((row) => row.link_id))];
}

async function listLinksPage(supabase, { page = 1, q = "" }) {
  const searchQuery = q.trim();
  const tagLinkIds = searchQuery
    ? await findLinkIdsByTagName(supabase, escapeIlikePattern(searchQuery))
    : [];
  const orFilter = buildSearchOrFilter(searchQuery, tagLinkIds);

  const provisionalPage = Math.max(1, page);
  const from = (provisionalPage - 1) * PAGE_SIZE;
  const to = from + PAGE_SIZE - 1;

  let countQuery = supabase
    .from("links")
    .select("id", { count: "exact", head: true });
  let dataQuery = supabase
    .from("links")
    .select("id, slug, title")
    .order("created_at", { ascending: false })
    .range(from, to);
  if (orFilter) {
    countQuery = countQuery.or(orFilter);
    dataQuery = dataQuery.or(orFilter);
  }

  const [{ count, error: countError }, { data, error: dataError }] =
    await Promise.all([countQuery, dataQuery]);
  if (countError) throw new Error(countError.message);
  if (dataError) throw new Error(dataError.message);

  const totalCount = count ?? 0;
  const totalPages = Math.max(1, Math.ceil(totalCount / PAGE_SIZE));
  const safePage = Math.min(provisionalPage, totalPages);

  return {
    totalCount,
    itemCount: data?.length ?? 0,
    page: safePage,
    tagHits: tagLinkIds.length,
  };
}

async function timedRun(supabase, label, q, runs = 5) {
  const times = [];
  let last = null;
  for (let i = 0; i < runs; i++) {
    const t0 = performance.now();
    last = await listLinksPage(supabase, { page: 1, q });
    times.push(performance.now() - t0);
  }
  times.sort((a, b) => a - b);
  const median = times[Math.floor(times.length / 2)];
  const avg = times.reduce((a, b) => a + b, 0) / times.length;
  return { label, q, medianMs: median, avgMs: avg, ...last };
}

const supabase = createClient(url, anonKey);

const scenarios = [
  { label: "lista sem busca", q: "" },
  { label: "termo google", q: "google" },
  { label: "slug exato", q: "b000123" },
  { label: "sem expiração", q: "sem expiração" },
  { label: "data criação", q: "15/08/2025" },
  { label: "sem resultado", q: "xyzxyzxyznotfound" },
];

console.log("Benchmark listLinksPage (5 execuções, mediana em ms)\n");
const results = [];
for (const scenario of scenarios) {
  const row = await timedRun(supabase, scenario.label, scenario.q);
  results.push(row);
  console.log(
    `${row.label.padEnd(18)} | q="${scenario.q}" | ${row.medianMs.toFixed(0)} ms mediana | total=${row.totalCount} | página=${row.itemCount}`,
  );
}

const slow = results.filter((r) => r.medianMs > 800);
console.log("\n---");
if (slow.length === 0) {
  console.log("OK: todas as medições ficaram abaixo de 800 ms (mediana).");
} else {
  console.log(
    "Atenção: cenários lentos (>800 ms mediana):",
    slow.map((s) => s.label).join(", "),
  );
}
