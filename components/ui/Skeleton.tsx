import { cn } from '@/lib/utils'

interface SkeletonProps {
  className?: string
}

export function Skeleton({ className }: SkeletonProps) {
  return (
    <div
      className={cn(
        'animate-pulse rounded-md bg-surface/60',
        className
      )}
    />
  )
}

export function MovieCardSkeleton() {
  return (
    <div className="flex-none w-[140px] sm:w-[160px] md:w-[180px]">
      <Skeleton className="aspect-[2/3] rounded-lg" />
    </div>
  )
}

export function MovieSectionSkeleton({ title }: { title: string }) {
  return (
    <section className="py-6">
      <div className="flex items-center justify-between mb-4 px-4 sm:px-6 lg:px-8">
        <h2 className="text-lg sm:text-xl font-bold text-white">{title}</h2>
      </div>
      <div className="flex gap-3 overflow-hidden px-4 sm:px-6 lg:px-8">
        {Array.from({ length: 8 }).map((_, i) => (
          <MovieCardSkeleton key={i} />
        ))}
      </div>
    </section>
  )
}

export function HeroSkeleton() {
  return (
    <div className="relative w-full h-[85vh] min-h-[500px] max-h-[800px]">
      <Skeleton className="absolute inset-0 rounded-none" />
      <div className="absolute inset-0 flex items-center px-4 sm:px-6 lg:px-8 max-w-screen-2xl mx-auto">
        <div className="max-w-xl w-full space-y-4">
          <Skeleton className="h-16 w-3/4" />
          <Skeleton className="h-4 w-1/2" />
          <Skeleton className="h-20 w-full" />
          <div className="flex gap-3">
            <Skeleton className="h-12 w-32 rounded-lg" />
            <Skeleton className="h-12 w-32 rounded-lg" />
          </div>
        </div>
      </div>
    </div>
  )
}
