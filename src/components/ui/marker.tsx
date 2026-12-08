import { cn } from "@/lib/utils"

/** Marker from the library: an event line inside a thread. 16px icon and 14px text, both muted. */
export function Marker({
  icon,
  className,
  children,
}: {
  icon?: React.ReactNode
  className?: string
  children: React.ReactNode
}) {
  return (
    <div className={cn("text-muted-foreground flex min-h-5 shrink-0 items-center gap-2 text-sm [&_svg]:size-4 [&_svg]:shrink-0", className)}>
      {icon}
      {children}
    </div>
  )
}
