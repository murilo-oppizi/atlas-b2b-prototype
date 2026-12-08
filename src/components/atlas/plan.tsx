import { IconCheck } from "@tabler/icons-react"

import { STEPS, findTxt, matchTxt, order, progOf, type Client } from "@/lib/atlas"
import { cn } from "@/lib/utils"

type StepState = "done" | "current" | "next"

/** The numbered dot of a step: filled with the foreground once done, with the primary colour while current. */
function StepDot({ state, n }: { state: StepState; n: number }) {
  return (
    <span
      className={cn(
        "flex size-5 shrink-0 items-center justify-center rounded-full text-xs font-medium",
        state === "done" && "bg-foreground text-background",
        state === "current" && "bg-primary text-primary-foreground",
        state === "next" && "text-muted-foreground inset-ring inset-ring-border"
      )}
    >
      {state === "done" ? <IconCheck className="size-3" stroke={3} /> : n}
    </span>
  )
}

const stateOf = (i: number, step: number): StepState => (i < step ? "done" : i === step ? "current" : "next")

/** A section's title in the side panels: sentence case, in the foreground, above its own block. */
function PanelTitle({ children }: { children: React.ReactNode }) {
  return <h2 className="text-sm font-medium">{children}</h2>
}

/**
 * Beside the conversation, in two sections with a title each. "Steps" comes first: it says
 * where the client is, in four linked dots. "Plan" is what Atlas has understood so far; a row
 * with no answer yet is all grey, so the filled rows stand out.
 */
export function PlanPanel({ rows, step }: { rows: [string, string][]; step: number }) {
  return (
    <aside className="bg-canvas quiet-scrollbar flex w-[340px] shrink-0 flex-col gap-6 overflow-y-auto border-l p-6 max-[1180px]:w-[260px] max-[1000px]:hidden">
      <section className="flex flex-col gap-3">
        <PanelTitle>Steps</PanelTitle>
        <ol className="flex flex-col gap-3 text-sm">
          {STEPS.map((name, i) => {
            const state = stateOf(i, step)
            return (
              <li
                key={name}
                aria-current={state === "current" ? "step" : undefined}
                className={cn(
                  "relative flex items-center gap-2.5",
                  state === "current" ? "font-medium" : state === "next" && "text-muted-foreground",
                  // The line to the next dot, in the 12px between two steps.
                  "not-last:after:bg-border not-last:after:absolute not-last:after:top-5 not-last:after:left-[9.5px] not-last:after:h-3 not-last:after:w-px"
                )}
              >
                <StepDot state={state} n={i + 1} />
                {name}
              </li>
            )
          })}
        </ol>
      </section>

      <section className="flex flex-col gap-1 border-t pt-6">
        <PanelTitle>Plan</PanelTitle>
        <dl>
          {rows.map(([label, value]) => (
            <div key={label} className="grid grid-cols-[96px_minmax(0,1fr)] gap-3 border-b py-2.5 text-sm last:border-b-0">
              <dt className="text-muted-foreground">{label}</dt>
              <dd className={cn(value === "…" ? "text-muted-foreground" : "font-medium")}>{value}</dd>
            </div>
          ))}
        </dl>
      </section>
    </aside>
  )
}

function Phase({
  state,
  n,
  title,
  sub,
  children,
}: {
  state: StepState
  n: number
  title: string
  sub: string
  children?: React.ReactNode
}) {
  return (
    <div className="flex flex-col gap-2 border-b py-4">
      <div className={cn("flex items-center gap-2.5 text-base font-medium", state === "next" && "text-muted-foreground")}>
        <StepDot state={state} n={n} />
        {title}
      </div>
      <p className="text-muted-foreground pl-[30px] text-sm">{sub}</p>
      {children}
    </div>
  )
}

const KEY: [string, string][] = [
  ["h", "Matched: home"],
  ["o", "Not matched: office"],
  ["x", "No letter"],
  ["r", "In progress"],
]

/** Beside the conversation while the audience is built: the search, then one square per person. */
export function BuildingPanel({ c }: { c: Client }) {
  const q = progOf(c.sc, c.prog)
  const cells = order(c.sc)
  return (
    <aside className="bg-canvas quiet-scrollbar flex w-[462px] shrink-0 flex-col overflow-y-auto border-l p-6 max-[760px]:w-full max-[760px]:border-t max-[760px]:border-l-0">
      <PanelTitle>Building your audience</PanelTitle>
      <Phase state={q.find ? "current" : "done"} n={1} title="Find people" sub={findTxt(c.sc, c.prog)} />
      <Phase state={q.find ? "next" : "current"} n={2} title="Match home addresses" sub={matchTxt(c.sc, c.prog)}>
        <div className="mt-1 flex flex-col gap-3 pl-[30px]">
          <div className="match-grid" role="img" aria-label={matchTxt(c.sc, c.prog)}>
            {cells.map((cell, i) => (
              <i key={i} className={i < q.done ? cell : !q.find && i < q.done + 9 ? "r" : undefined} />
            ))}
          </div>
          <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs">
            {KEY.map(([cls, label]) => (
              <span key={cls} className="inline-flex items-center gap-1.5">
                <i className={"match-key " + cls} />
                {label}
              </span>
            ))}
          </div>
        </div>
      </Phase>
      <Phase state="next" n={3} title="Your audience" sub="appears here when matching ends" />
      <p className="text-muted-foreground mt-4 text-sm">
        You can leave this page; you will get an email when your audience is ready.
      </p>
    </aside>
  )
}
