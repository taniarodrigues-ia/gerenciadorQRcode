import { AppPageHeader } from "@/components/layout/app-page-header";

export default function LinksLoading() {
  return (
    <div className="min-h-full bg-white px-4 py-8 text-zinc-900 sm:px-8 sm:py-10 dark:bg-zinc-950 dark:text-zinc-100">
      <div className="mx-auto w-full max-w-6xl">
        <AppPageHeader active="list" />
        <div className="mb-8 animate-pulse space-y-2" aria-hidden>
          <div className="h-8 w-48 rounded-lg bg-zinc-200 dark:bg-zinc-800" />
          <div className="h-4 w-32 rounded bg-zinc-100 dark:bg-zinc-800/80" />
        </div>
        <div
          className="animate-pulse rounded-xl border border-zinc-200 dark:border-zinc-800"
          aria-hidden
        >
          <div className="h-12 border-b border-zinc-100 bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-900" />
          <div className="h-14 border-b border-zinc-100 dark:border-zinc-800" />
          <div className="h-14 border-b border-zinc-100 dark:border-zinc-800" />
          <div className="h-14" />
        </div>
      </div>
    </div>
  );
}
