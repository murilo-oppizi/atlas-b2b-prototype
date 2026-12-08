import { DetailRows } from "@/components/atlas/chat"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { ACC, SC, num, type State } from "@/lib/atlas"

/**
 * The final go, at the end of the conversation: what the search costs and what is left after,
 * then Deny or Allow. With too few tokens it offers to buy some instead.
 */
export function GoCard({ st, onAct }: { st: State; onAct: (action: string) => void }) {
  const c = st.c
  const s = SC[c.sc]
  const miss = s.tok - c.tokens
  const own = ACC[st.acc].own
  return (
    <Card className="fade-rise shrink-0 gap-3">
      <h3 className="text-base font-medium">
        {miss > 0
          ? "You need about " + s.tok + " tokens, you have " + num(c.tokens)
          : "Build this audience for about " + s.tok + " tokens?"}
      </h3>
      <DetailRows
        rows={[
          ["Search", "1 token per person found" + (own ? ", at cost (our own account)" : "")],
          ["Balance", num(c.tokens) + " tokens" + (miss > 0 ? "" : " now, about " + num(c.tokens - s.tok) + " after")],
          ["Matching", "no extra token, included in your Atlas B2B plan"],
        ]}
      />
      <div className="flex justify-end gap-2">
        <Button variant="outline" onClick={() => onAct("deny")}>
          {miss > 0 ? "Not now" : "Deny"}
        </Button>
        {miss > 0 ? (
          <Button onClick={() => onAct("tokens")}>Buy tokens</Button>
        ) : (
          <Button onClick={() => onAct("allow")}>Allow</Button>
        )}
      </div>
    </Card>
  )
}
