import { cn } from "@/lib/utils"

/**
 * Tabs from the library: a 36px neutral/muted track with 4px of padding and a 10px radius.
 * A trigger is 28px high with 8px of padding each side, an 8px radius and text-sm/medium in
 * neutral/muted-foreground; the active one is on interaction/outline-background with shadow/sm
 * and its text in surface/foreground. The track hugs its triggers here; the library's also
 * comes filling its width.
 */
export function Tabs<T extends string>({
  value,
  onValueChange,
  options,
  "aria-label": ariaLabel,
}: {
  value: T
  onValueChange: (value: T) => void
  /** `count`: how many are behind the tab, shown after its label in a lighter weight. */
  options: { value: T; label: string; count?: number }[]
  "aria-label": string
}) {
  return (
    <div role="tablist" aria-label={ariaLabel} className="bg-muted inline-flex h-9 shrink-0 items-center rounded-lg p-1">
      {options.map((option) => {
        const active = value === option.value
        return (
          <button
            key={option.value}
            type="button"
            role="tab"
            aria-selected={active}
            tabIndex={active ? 0 : -1}
            onClick={() => onValueChange(option.value)}
            onKeyDown={(event) => {
              // Arrow keys move between tabs, as on a tab list.
              const step = event.key === "ArrowRight" ? 1 : event.key === "ArrowLeft" ? -1 : 0
              if (!step) return
              event.preventDefault()
              const i = options.findIndex((o) => o.value === value)
              const next = options[(i + step + options.length) % options.length]
              onValueChange(next.value)
              const tabs = event.currentTarget.parentElement?.querySelectorAll<HTMLButtonElement>('[role="tab"]')
              tabs?.[options.indexOf(next)]?.focus()
            }}
            className={cn(
              "flex h-full items-center justify-center gap-1.5 rounded-md border border-transparent px-2 text-sm font-medium whitespace-nowrap outline-none transition-[color,background-color,box-shadow]",
              "focus-visible:border-ring focus-visible:shadow-[var(--ds-focus-default)]",
              active ? "bg-outline-bg text-foreground shadow-sm" : "text-muted-foreground hover:text-foreground"
            )}
          >
            {option.label}
            {option.count !== undefined && (
              <span className={cn("font-normal tabular-nums", active && "text-muted-foreground")}>
                {option.count.toLocaleString("en-US")}
              </span>
            )}
          </button>
        )
      })}
    </div>
  )
}
