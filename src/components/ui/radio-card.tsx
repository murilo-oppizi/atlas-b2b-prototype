import { cn } from "@/lib/utils"

/**
 * Radio Group, Type=Box, from the library: a choice card with 16px padding and a 10px radius.
 * Selected, its border is interaction/ring and its fill interaction/outline-background; the
 * 16px indicator gets an 8px dot in action/primary.
 */
export function RadioCard({
  checked,
  onSelect,
  title,
  description,
}: {
  checked: boolean
  onSelect: () => void
  title: string
  description?: string
}) {
  return (
    <button
      type="button"
      role="radio"
      aria-checked={checked}
      onClick={onSelect}
      className={cn(
        "flex flex-1 items-start gap-3 rounded-lg border p-[15px] text-left outline-none",
        "transition-[background-color,border-color,box-shadow] duration-150",
        "focus-visible:border-ring focus-visible:shadow-[var(--ds-focus-default)]",
        checked && "bg-outline-bg border-ring"
      )}
    >
      <span className="bg-outline-bg mt-0.5 flex size-4 shrink-0 items-center justify-center rounded-full border">
        {checked && <span className="bg-primary size-2 rounded-full" />}
      </span>
      <span className="flex min-w-0 flex-col gap-1">
        <span className="text-sm font-medium">{title}</span>
        {description && <span className="text-muted-foreground text-sm">{description}</span>}
      </span>
    </button>
  )
}
