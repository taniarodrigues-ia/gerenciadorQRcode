import { AppPageHeader } from "@/components/layout/app-page-header";

export default function LinksLoading() {
  return (
    <div className="min-h-full bg-zinc-100 px-4 py-10 text-zinc-900 sm:px-6 dark:bg-zinc-950 dark:text-zinc-100">
      <div className="mx-auto w-full max-w-3xl">
        <AppPageHeader active="list" />
        <section
          className="animate-pulse rounded-2xl border border-zinc-200 bg-white p-6 shadow-sm sm:p-8 dark:border-zinc-800 dark:bg-zinc-900"
          aria-hidden
        >
          <div className="mb-6 h-8 w-48 rounded-lg bg-zinc-200 dark:bg-zinc-800" />
          <div className="space-y-4">
            <div className="h-36 rounded-xl bg-zinc-100 dark:bg-zinc-800/80" />
            <div className="h-36 rounded-xl bg-zinc-100 dark:bg-zinc-800/80" />
          </div>
        </section>
      </div>
    </div>
  );
}
