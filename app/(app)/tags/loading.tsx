import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { elevatedAccentCardClassName } from "@/lib/hover-surfaces";
import { cn } from "@/lib/utils";

export default function TagsLoading() {
  return (
    <div className="mx-auto w-full max-w-4xl flex-1 space-y-6 px-4 py-6 sm:px-6 sm:py-8">
      <div className="space-y-2">
        <Skeleton className="h-9 w-28" />
        <Skeleton className="h-4 w-full max-w-md" />
      </div>
      <Card className={cn(elevatedAccentCardClassName(), "ring-0")}>
        <CardContent className="space-y-3 py-5">
          <Skeleton className="h-9 w-full" />
          {Array.from({ length: 4 }).map((_, index) => (
            <Skeleton key={index} className="h-12 w-full" />
          ))}
        </CardContent>
      </Card>
    </div>
  );
}
