import { cn } from "@/lib/utils"

/**
 * Toggle Group from the library, single choice: a 36px bordered group whose items sit flush;
 * the chosen one is filled with neutral/accent.
 */
export function ToggleGroup<T extends string>({
  value,
  onValueChange,
  options,
  "aria-label": ariaLabel,
}: {
  value: T
  onValueChange: (value: T) => void
  options: { value: T; label: string }[]
  "aria-label": string
}) {
  return (
    <div role="group" aria-label={ariaLabel} className="bg-card border-input inline-flex h-9 shrink-0 rounded-md border shadow-xs">
      {options.map((option) => (
        <button
          key={option.value}
          type="button"
          aria-pressed={value === option.value}
          onClick={() => onValueChange(option.value)}
          className={cn(
            "focus-ring -my-px flex h-9 items-center rounded-md px-3 text-sm font-medium transition-colors first:-ml-px last:-mr-px hover:bg-accent active:opacity-60",
            value === option.value && "bg-accent text-accent-foreground"
          )}
        >
          {option.label}
        </button>
      ))}
    </div>
  )
}
