import { IconFileTypeCsv } from "@tabler/icons-react"

import { cn } from "@/lib/utils"

/**
 * Attachment from the library, size Xs, horizontal: a card with a 28px media tile, the file's
 * name and one line about it. `action` takes the place of the library's remove button.
 */
export function Attachment({
  name,
  meta,
  action,
  className,
}: {
  name: string
  meta?: string
  action?: React.ReactNode
  className?: string
}) {
  return (
    <div
      className={cn(
        "bg-card text-card-foreground inline-flex min-h-[42px] max-w-full items-center gap-1.5 self-start rounded-lg border p-1 pr-2",
        className
      )}
    >
      <span className="bg-muted flex size-7 shrink-0 items-center justify-center rounded-md">
        <IconFileTypeCsv className="size-3.5" />
      </span>
      <span className="flex min-w-0 flex-col gap-0.5 pr-1">
        <span className="truncate text-xs font-medium">{name}</span>
        {meta && <span className="text-muted-foreground text-xs">{meta}</span>}
      </span>
      {action}
    </div>
  )
}
