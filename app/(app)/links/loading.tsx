import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { elevatedAccentCardClassName } from "@/lib/hover-surfaces";
import { cn } from "@/lib/utils";

export default function LinksLoading() {
  return (
    <div className="mx-auto w-full max-w-[88rem] flex-1 space-y-6 px-4 py-6 sm:px-6 sm:py-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-2">
          <Skeleton className="h-9 w-32" />
          <Skeleton className="h-4 w-40" />
        </div>
        <Skeleton className="h-10 w-32" />
      </div>
      <Card
        className={cn(
          elevatedAccentCardClassName(),
          "overflow-visible ring-0 [--card-spacing:--spacing(6)]",
        )}
      >
        <CardHeader className="border-b">
          <Skeleton className="h-9 w-full max-w-xl" />
        </CardHeader>
        <CardContent className="space-y-3 pt-6">
          <Skeleton className="h-10 w-full" />
          <Skeleton className="h-64 w-full rounded-lg" />
        </CardContent>
      </Card>
    </div>
  );
}
