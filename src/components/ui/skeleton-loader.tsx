import { cn } from '@/lib/utils';

interface SkeletonProps {
  className?: string;
}

export function Skeleton({ className }: SkeletonProps) {
  return (
    <div className={cn('skeleton', className)} />
  );
}

export function ProductCardSkeleton() {
  return (
    <div className="bg-card rounded-xl border border-border overflow-hidden">
      <Skeleton className="aspect-square" />
      <div className="p-4 lg:p-5 space-y-3">
        <Skeleton className="h-5 w-3/4" />
        <div className="flex items-center justify-between">
          <Skeleton className="h-6 w-24" />
          <Skeleton className="h-9 w-20" />
        </div>
      </div>
    </div>
  );
}

export function OrderRowSkeleton() {
  return (
    <div className="flex items-center gap-4 p-4 border-b border-border">
      <Skeleton className="h-5 w-24" />
      <Skeleton className="h-5 w-32" />
      <Skeleton className="h-5 w-20" />
      <Skeleton className="h-6 w-20 rounded-full" />
      <Skeleton className="h-5 w-24" />
      <Skeleton className="h-8 w-8 rounded-lg" />
    </div>
  );
}

export function KPICardSkeleton() {
  return (
    <div className="p-5 rounded-xl border border-border bg-card">
      <div className="flex items-start justify-between">
        <div className="space-y-2">
          <Skeleton className="h-4 w-24" />
          <Skeleton className="h-8 w-20" />
        </div>
        <Skeleton className="w-12 h-12 rounded-xl" />
      </div>
    </div>
  );
}
