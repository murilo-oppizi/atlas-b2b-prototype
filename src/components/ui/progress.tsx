/** Progress from the library: an 8px track in neutral/muted, filled with action/primary. */
export function Progress({ value, "aria-label": ariaLabel }: { value: number; "aria-label": string }) {
  return (
    <div role="progressbar" aria-label={ariaLabel} aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(value)} className="bg-muted h-2 w-full overflow-hidden rounded-full">
      <div className="bg-primary h-full rounded-full transition-[width] duration-300" style={{ width: value + "%" }} />
    </div>
  )
}
