import { useState } from "react"
import { IconArrowRight, IconCheck } from "@tabler/icons-react"

import { SC, STEPS, counts, findTxt, letters, matchTxt, num, order, progOf, type Audience, type Client } from "@/lib/atlas"
import { Button } from "@/components/ui/button"
import { Progress } from "@/components/ui/progress"
import { cn } from "@/lib/utils"

import { Matching } from "./match-views"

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

/** The four steps, in linked dots: where the client is, from the first answer to the audience. */
function Steps({ step }: { step: number }) {
  return (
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
  )
}

/**
 * The side of the conversation, the same from the first answer to the end of the build: the
 * steps on the left, and on the right one titled section with a line under the title and rows
 * of a label and its value. Only the right section's content changes.
 */
function Side({
  step,
  title,
  hint,
  children,
}: {
  step: number
  title: string
  hint: string
  children: React.ReactNode
}) {
  return (
    <aside className="bg-canvas quiet-scrollbar min-w-0 flex-1 overflow-y-auto p-8 max-[1000px]:hidden">
      {/* The side has room: the two sections sit side by side, and stack when it is narrow. */}
      <div className="grid max-w-[760px] grid-cols-[220px_minmax(0,1fr)] gap-10 max-[1280px]:grid-cols-1 max-[1280px]:gap-6">
        <Steps step={step} />
        <section className="flex flex-col gap-1 max-[1280px]:border-t max-[1280px]:pt-6">
          <PanelTitle>{title}</PanelTitle>
          <p className="text-muted-foreground mb-1 text-xs text-pretty">{hint}</p>
          <dl>{children}</dl>
        </section>
      </div>
    </aside>
  )
}

function Row({
  label,
  muted,
  fresh,
  delay = 0,
  children,
}: {
  label: string
  muted?: boolean
  /** Filled ("New") or changed ("Updated") by the last answer: the row is shaded in grey and the value comes in; the shade stays until the next answer. The word is for screen readers. */
  fresh?: "New" | "Updated"
  delay?: number
  children: React.ReactNode
}) {
  return (
    <div
      className={cn(
        "plan-row grid grid-cols-[96px_minmax(0,1fr)] gap-3 border-b py-2.5 text-sm last:border-b-0",
        fresh && "is-fresh"
      )}
      style={fresh ? ({ "--plan-delay": delay + "ms" } as React.CSSProperties) : undefined}
    >
      <dt className="text-muted-foreground">{label}</dt>
      <dd className={cn("plan-value min-w-0", muted ? "text-muted-foreground" : "font-medium")}>
        {children}
        {fresh && <span className="sr-only"> ({fresh} by your last answer)</span>}
      </dd>
    </div>
  )
}

/** During the conversation: "Plan" is what Atlas has understood so far; a row with no answer yet is all grey. */
export function PlanPanel({ rows, step }: { rows: [string, string][]; step: number }) {
  // Which rows the last answer filled or changed. They are marked until the next answer changes the plan again.
  const vals = rows.map((r) => r[1])
  const sig = vals.join("|")
  const [seen, setSeen] = useState({ sig, vals, fresh: [] as string[], changed: [] as string[], gen: 0 })
  if (seen.sig !== sig) {
    const hit = rows.filter((r, i) => r[1] !== "…" && r[1] !== seen.vals[i])
    const fresh = hit.map((r) => r[0])
    // A row that already had a value is "Updated"; one that was still waiting is "New".
    const changed = hit.filter((r) => seen.vals[rows.indexOf(r)] !== "…").map((r) => r[0])
    setSeen({ sig, vals, fresh, changed, gen: seen.gen + 1 })
  }
  return (
    <Side step={step} title="Plan" hint="Built from your answers to Atlas.">
      {rows.map(([label, value]) => {
        const at = seen.fresh.indexOf(label)
        return (
          <Row
            key={at < 0 ? label : label + seen.gen}
            label={label}
            muted={value === "…"}
            fresh={at < 0 ? undefined : seen.changed.includes(label) ? "Updated" : "New"}
            delay={at * 180}
          >
            {value}
          </Row>
        )
      })}
    </Side>
  )
}

/**
 * The head of a progress row: the number that is growing, what it counts, and on the right, smaller,
 * how far along that is. One fact each, so nothing has to be strung together with dots.
 */
function Count({ value, unit, aside }: { value: string; unit: string; aside: string }) {
  return (
    <div className="flex items-baseline justify-between gap-3">
      <p className="min-w-0">
        <span className="text-foreground font-medium tabular-nums">{value}</span>{" "}
        <span className="text-muted-foreground font-normal">{unit}</span>
      </p>
      <span className="text-muted-foreground shrink-0 text-xs font-normal tabular-nums">{aside}</span>
    </div>
  )
}

/**
 * While the audience is built: the steps move on, and "Progress" takes the place of "Plan",
 * with a row for the search and a row for the matching. How the matching is drawn is in
 * match-views.
 */
export function BuildingPanel({
  c,
  au,
  onAct,
}: {
  c: Client
  /** The audience, once it is built: the panel then says it is ready and offers to open it. */
  au: Audience | null
  onAct: (action: string) => void
}) {
  const q = progOf(c.sc, c.prog)
  const cells = order(c.sc)
  return (
    <Side
      step={au ? 4 : q.find ? 1 : c.sort ? 3 : 2}
      title="Progress"
      hint={au ? "Done. Your audience is saved in Audiences." : "You can leave this page; you will get an email when it is ready."}
    >
      <Row label="Find people">
        <Count value={num(q.found)} unit="people found" aside={q.co + " of 50 companies"} />
        {/* The search is the first 30% of the build. */}
        <div className="mt-2">
          <Progress value={Math.min(100, (100 * c.prog) / 0.3)} aria-label={findTxt(c.sc, c.prog)} />
        </div>
        <p className="text-muted-foreground mt-2 text-xs font-normal tabular-nums">{num(q.found)} tokens used</p>
      </Row>
      <Row label="Match homes" muted={q.find}>
        {q.find ? (
          "Starts when everyone is found"
        ) : (
          <Count
            value={num(q.done)}
            unit="people checked"
            aside={Math.round((100 * q.done) / SC[c.sc].n) + "% of " + num(SC[c.sc].n)}
          />
        )}
        {/* The grid is there from the start: outlines while people are found, colours as they are matched. */}
        <Matching cells={cells} found={q.found} done={q.done} sorted={c.sort} label={matchTxt(c.sc, c.prog)} />
      </Row>
      <Row label="Your audience" muted={!c.sort}>
        {/*
          The last moment of the build: nothing else changes on the page, this line has a light passing
          over it. Then the audience is ready, and it is the client who opens it: the page does not
          change under them while they are still looking at the squares.
        */}
        {au ? (
          <div className="blur-in flex flex-col items-start gap-3">
            <div className="flex flex-col gap-0.5">
              <p className="flex items-center gap-1.5">
                <IconCheck className="text-success-solid size-4 shrink-0" />
                Ready
              </p>
              <p className="text-muted-foreground font-normal">
                {num(counts(au).n)} people, {num(letters(au))} letters to send
              </p>
            </div>
            <Button onClick={() => onAct("open")}>
              Go to your audience
              <IconArrowRight />
            </Button>
          </div>
        ) : c.sort ? (
          <span className="text-shimmer" role="status">
            Preparing your audience
          </span>
        ) : (
          "Appears here when matching ends"
        )}
      </Row>
    </Side>
  )
}
