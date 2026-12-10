import { IconCircleCheckFilled, IconCoins, IconWallet } from "@tabler/icons-react"

import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { ACC, SC, num, type State } from "@/lib/atlas"
import { cn } from "@/lib/utils"

/** With too few tokens: one of the two numbers above the bar. A small label, the number, and a line about it. */
function Figure({
  label,
  value,
  note,
  right,
  dot,
}: {
  label: string
  value: string
  note?: string
  right?: boolean
  /** The colour of this number's part of the bar, as a class; none when the number is the whole bar. */
  dot?: string
}) {
  return (
    <div className={cn("flex min-w-0 flex-col", right && "items-end text-right")}>
      <dt className="text-muted-foreground flex items-center gap-1.5 text-xs">
        {dot && <i className={cn("size-2 shrink-0 rounded-full", dot)} />}
        {label}
      </dt>
      <dd className="mt-0.5 text-2xl leading-8 font-semibold tracking-tight tabular-nums">{value}</dd>
      {note && <dd className="text-muted-foreground text-xs">{note}</dd>}
    </div>
  )
}

/**
 * A secondary fact of the card: a small label with a 14px icon before it, in the same grey, then
 * the value in medium weight and a line about it. The icon is part of the label's line, so the
 * fact keeps its three lines.
 */
function Fact({ icon, label, value, note }: { icon: React.ReactNode; label: string; value: string; note: string }) {
  return (
    <div className="flex min-w-0 flex-col">
      <dt className="text-muted-foreground flex items-center gap-1 text-xs [&_svg]:size-3.5 [&_svg]:shrink-0">
        {icon}
        {label}
      </dt>
      <dd className="text-sm font-medium tabular-nums">{value}</dd>
      <dd className="text-muted-foreground text-xs">{note}</dd>
    </div>
  )
}

/**
 * The final go, at the end of the conversation. It is the decision, and only that: the estimate
 * is the one large figure, since the cost comes from it (a token is a person found), then the
 * cost and the balance after under a line, and the cost once more on the button, where the client
 * commits to it. What the audience is made of is in the Plan panel beside the conversation and
 * in Atlas's sentence above, and is not repeated here; the Plan in turn says nothing of the cost.
 *
 * With too few tokens the card is about the cost, since that is what stops the build: the balance
 * and the cost are the two large figures above one bar that is the cost. The balance fills it in
 * brand/border as far as it goes, and what is missing is an empty part with a dashed red outline,
 * named "Shortfall" right under it; the card offers to buy tokens.
 */
export function GoCard({ st, onAct }: { st: State; onAct: (action: string) => void }) {
  const c = st.c
  const s = SC[c.sc]
  const miss = s.tok - c.tokens
  const short = miss > 0
  const own = ACC[st.acc].own
  const cost = "~" + s.tok + " tokens"
  const perPerson = "1 token per person found" + (own ? ", at cost (our own account)" : "")
  const gap = "border-destructive bg-destructive/10 border border-dashed"
  // How far the balance goes towards the cost, when it is short.
  const filled = Math.round((100 * c.tokens) / s.tok)

  return (
    <Card className="fade-rise shrink-0 gap-5">
      {short ? (
        <>
          <div className="flex flex-col gap-1">
            <h3 className="text-base font-medium">Insufficient token balance</h3>
            <p className="text-muted-foreground text-sm">
              This audience requires {cost}. Your balance is {num(c.tokens)} tokens.
            </p>
          </div>
          <div className="flex flex-col gap-3">
            <dl className="flex items-start justify-between gap-6">
              <Figure label="Current balance" value={num(c.tokens) + " tokens"} dot="bg-brand-border" />
              <Figure label="Cost of this audience" value={cost} note={perPerson} right />
            </dl>
            <div role="img" aria-label={`Your balance covers ${filled}% of the cost`} className="flex h-2 gap-0.5">
              <div className="bg-brand-border h-full rounded-full" style={{ width: filled + "%" }} />
              <div className={cn("h-full flex-1 rounded-full", gap)} />
            </div>
            <p className="flex items-center justify-end gap-1.5 text-sm">
              <i className={cn("size-2 shrink-0 rounded-full", gap)} />
              <span className="text-muted-foreground">Shortfall</span>{" "}
              <span className="text-destructive font-medium tabular-nums">~{num(miss)} tokens</span>
            </p>
          </div>
        </>
      ) : (
        <>
          <h3 className="text-base font-medium">Build this audience?</h3>
          <div className="flex flex-col">
            <p className="text-muted-foreground text-xs">Estimated audience</p>
            {/* The same number as the cost, since a token is a person found: the two figures agree. */}
            <p className="text-2xl leading-8 font-semibold tracking-tight tabular-nums">{s.est}</p>
          </div>
          <dl className="grid grid-cols-2 gap-6 border-t pt-4">
            <Fact icon={<IconCoins />} label="Cost" value={cost} note={perPerson} />
            <Fact icon={<IconWallet />} label="Balance after" value={"~" + num(c.tokens - s.tok) + " tokens"} note={"of " + num(c.tokens) + " today"} />
          </dl>
        </>
      )}

      <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3 border-t pt-4">
        <p className="text-muted-foreground flex min-w-0 items-center gap-1.5 text-xs">
          <IconCircleCheckFilled className="text-success-solid size-4 shrink-0" />
          <span>
            <span className="text-foreground font-medium">Address matching</span> is included in your plan at no extra cost
          </span>
        </p>
        <div className="ml-auto flex gap-2">
          <Button variant="outline" onClick={() => onAct("deny")}>
            Cancel
          </Button>
          {short ? (
            <Button onClick={() => onAct("tokens")}>Buy tokens</Button>
          ) : (
            <Button onClick={() => onAct("allow")}>Build for {cost}</Button>
          )}
        </div>
      </div>
    </Card>
  )
}
