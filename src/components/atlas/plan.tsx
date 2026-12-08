import { useState } from "react"
import {
  IconArrowRight,
  IconBriefcase,
  IconBuilding,
  IconCheck,
  IconCoins,
  IconHome,
  IconMapPin,
  IconTarget,
  IconUsers,
} from "@tabler/icons-react"

import { SC, STEPS, counts, findTxt, letters, matchTxt, num, order, progOf, type Audience, type Client, type PlanRow } from "@/lib/atlas"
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

/**
 * The four steps, in a column on the left of the side. They say where the build is, and they are
 * how its parts are looked at: each step has its own view in the card under them, and a step that
 * has been reached can be clicked to see it again.
 */
function Steps({ step, view, onView }: { step: number; view: number; onView: (i: number) => void }) {
  return (
    <nav aria-label="Steps">
      <ol className="-ml-1.5 flex flex-col gap-2 text-sm">
        {STEPS.map((name, i) => {
          const state = stateOf(i, step)
          const reached = i <= step
          return (
            <li
              key={name}
              aria-current={state === "current" ? "step" : undefined}
              // Every step but the last has the line to the next dot under its own, in the 8px between two steps.
              className="not-last:after:bg-border relative flex whitespace-nowrap not-last:after:absolute not-last:after:top-7 not-last:after:left-[15.5px] not-last:after:h-2 not-last:after:w-px"
            >
              <button
                type="button"
                disabled={!reached}
                aria-pressed={reached ? i === view : undefined}
                onClick={() => onView(i)}
                className={cn(
                  "focus-ring flex items-center gap-2 rounded-full py-1 pr-3 pl-1.5 transition-colors",
                  // The step whose view is in the card is on a pill; the others it can go to react to the pointer.
                  i === view ? "bg-accent font-medium" : reached ? "hover:bg-accent/60" : "text-muted-foreground"
                )}
              >
                <StepDot state={state} n={i + 1} />
                {name}
              </button>
            </li>
          )
        })}
      </ol>
    </nav>
  )
}

/**
 * The side of the conversation, the same from the first answer to the end of the build: the
 * steps on the left, and beside them one titled card. The card shows one step at a time.
 */
function Side({
  step,
  view,
  onView,
  title,
  hint,
  children,
}: {
  step: number
  view: number
  onView: (i: number) => void
  title: string
  hint: React.ReactNode
  children: React.ReactNode
}) {
  return (
    <aside className="bg-canvas quiet-scrollbar min-w-0 flex-1 overflow-y-auto p-8 max-[1000px]:hidden">
      {/* The steps are a column on the left; the card of the step in view is beside them. They stack when the side is narrow. */}
      <div className="grid max-w-[720px] grid-cols-[148px_minmax(0,1fr)] items-start gap-6 max-[1180px]:grid-cols-1">
        <Steps step={step} view={view} onView={onView} />
        {/*
          Keyed by the view: a step's card comes into focus when it takes the place of another.
          The step's name and the line about it are the card's own header, over a line, as in the
          library's Card: they belong to what is under them and are not left above it.
        */}
        <section key={view} className="blur-in bg-card rounded-xl border shadow-sm">
          <header className="flex flex-col gap-0.5 border-b px-4 py-3">
            <PanelTitle>{title}</PanelTitle>
            <p className="text-muted-foreground text-xs text-pretty">{hint}</p>
          </header>
          <dl className="px-4 py-2">{children}</dl>
        </section>
      </div>
    </aside>
  )
}

function Row({
  label,
  icon,
  muted,
  rule,
  fresh,
  delay = 0,
  children,
}: {
  label: string
  /** A small glyph before the label, in its colour: the rows of the plan have one each. */
  icon?: React.ReactNode
  muted?: boolean
  /** A line above the row: it starts another group, or another part of the progress. */
  rule?: boolean
  /** Filled ("New") or changed ("Updated") by the last answer: the row is shaded in grey and the value comes in; the shade stays until the next answer. The word is for screen readers. */
  fresh?: "New" | "Updated"
  delay?: number
  children: React.ReactNode
}) {
  return (
    <>
      {rule && <div role="presentation" className="my-2 border-t" />}
      <div
        className={cn(
          "plan-row grid grid-cols-[100px_minmax(0,1fr)] gap-2 py-2 text-sm",
          fresh && "is-fresh"
        )}
        style={fresh ? ({ "--plan-delay": delay + "ms" } as React.CSSProperties) : undefined}
      >
        <dt className="text-muted-foreground flex h-5 items-center gap-1.5 [&_svg]:size-3.5 [&_svg]:shrink-0">
          {icon}
          {label}
        </dt>
        <dd className={cn("plan-value min-w-0", muted ? "text-muted-foreground" : "font-medium")}>
          {children}
          {fresh && <span className="sr-only"> ({fresh} by your last answer)</span>}
        </dd>
      </div>
    </>
  )
}

const PLAN_ICONS: Record<string, React.ReactNode> = {
  Companies: <IconBuilding />,
  People: <IconUsers />,
  Level: <IconBriefcase />,
  Country: <IconMapPin />,
  Estimate: <IconTarget />,
  Cost: <IconCoins />,
  Matching: <IconHome />,
}

/** The view of the first step: what Atlas has understood so far. A row with no answer yet shows a short bar. */
function PlanRows({ rows }: { rows: PlanRow[] }) {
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
    <>
      {rows.map(([label, value, note]) => {
        const at = seen.fresh.indexOf(label)
        return (
          <Row
            key={at < 0 ? label : label + seen.gen}
            label={label}
            icon={PLAN_ICONS[label]}
            // What is searched, then what it gives and costs: two groups, one line between them.
            rule={label === "Estimate"}
            muted={value === "…"}
            fresh={at < 0 ? undefined : seen.changed.includes(label) ? "Updated" : "New"}
            delay={at * 180}
          >
            {value === "…" ? (
              // Not answered yet: a short bar where the value will be.
              <>
                <span className="bg-border my-[7px] block h-1.5 w-12 rounded-full" />
                <span className="sr-only">Not known yet</span>
              </>
            ) : (
              <>
                {value}
                {note && <span className="text-muted-foreground ml-2 font-normal">{note}</span>}
              </>
            )}
          </Row>
        )
      })}
    </>
  )
}

/**
 * The head of a progress row: the number that is growing, what it counts, and on the right, smaller,
 * how far along that is. One fact each, so nothing has to be strung together with dots.
 */
function Count({ value, unit, aside }: { value: string; unit: string; aside: string }) {
  return (
    <span className="flex items-baseline justify-between gap-3">
      <span className="min-w-0">
        <span className="text-foreground font-medium tabular-nums">{value}</span>{" "}
        <span className="text-muted-foreground font-normal">{unit}</span>
      </span>
      <span className="text-muted-foreground shrink-0 text-xs font-normal tabular-nums">{aside}</span>
    </span>
  )
}

/** A figure of the finished build: a small label with its icon, the number large, and a quiet note under it. */
function Figure({ icon, label, value, note }: { icon: React.ReactNode; label: string; value: string; note: string }) {
  return (
    <div className="flex min-w-0 flex-col px-4 first:pl-0 last:pr-0">
      <dt className="text-muted-foreground flex items-center gap-1.5 text-xs [&_svg]:size-3.5 [&_svg]:shrink-0">
        {icon}
        <span className="truncate">{label}</span>
      </dt>
      <dd className="mt-1 text-2xl leading-8 font-semibold tracking-tight tabular-nums">{value}</dd>
      <dd className="text-muted-foreground truncate text-xs">{note}</dd>
    </div>
  )
}

const LEAVE = "You can leave this page; you will get an email when it is ready."

/**
 * The side of the conversation, from the first answer to the built audience. Each step has its
 * own view in the card: the plan, the search, the matching, the audience. The card follows the
 * build, and a step already reached can be opened again from the steps.
 */
export function SidePanel({
  c,
  au,
  rows,
  onAct,
}: {
  c: Client
  /** The audience, once it is built: the last step then shows it and offers to open it. */
  au: Audience | null
  rows: PlanRow[]
  onAct: (action: string) => void
}) {
  const q = progOf(c.sc, c.prog)
  const cells = order(c.sc)
  const n = SC[c.sc].n
  // Where the build is. The squares sort themselves at the end of the matching: still its step.
  const at = c.phase === "chat" ? 0 : au ? 3 : q.find ? 1 : 2
  // The card shows the step the build is on, unless another was clicked; when the build moves on, it follows again.
  const [pick, setPick] = useState<{ at: number; view: number | null }>({ at, view: null })
  if (pick.at !== at) setPick({ at, view: null })
  const view = pick.at === at && pick.view !== null ? pick.view : at
  const side = {
    // Everything is checked once the audience is there.
    step: au ? 4 : at,
    view,
    onView: (i: number) => setPick({ at, view: i === at ? null : i }),
  }

  if (view === 0) {
    return (
      <Side {...side} title="Plan" hint="What Atlas will search for, from your answers.">
        <PlanRows rows={rows} />
      </Side>
    )
  }

  if (view === 1) {
    return (
      <Side {...side} title="Find people" hint={q.find ? LEAVE : "All 50 companies are searched."}>
        <div className="flex flex-col gap-2 py-2 text-sm">
          {/*
            The companies lead: there are 50 of them, known from the start, so the bar measures them.
            How many people each one gives is not known before, so the people are a running count beside it.
          */}
          <Count value={String(q.co)} unit="of 50 companies searched" aside={num(q.found) + " people found"} />
          {/* The search is the first 30% of the build. */}
          <Progress value={Math.min(100, (100 * c.prog) / 0.3)} aria-label={findTxt(c.sc, c.prog)} />
          <p className="text-muted-foreground text-xs tabular-nums">{num(q.found)} tokens used, 1 per person found</p>
        </div>
      </Side>
    )
  }

  if (view === 2) {
    return (
      <Side
        {...side}
        title="Match homes"
        hint={
          au ? (
            "Everyone is checked. Each square is a person."
          ) : c.sort ? (
            // The last moment of the build: nothing else changes, this line has a light passing over it.
            <span className="text-shimmer" role="status">
              Preparing your audience
            </span>
          ) : (
            LEAVE
          )
        }
      >
        <div className="py-2 text-sm">
          <Count value={num(q.done)} unit="people checked" aside={Math.round((100 * q.done) / n) + "% of " + num(n)} />
          {/* The grid: a square takes its colour when its person is checked; at the end they gather in blocks. */}
          <Matching cells={cells} found={q.found} done={q.done} sorted={c.sort} label={matchTxt(c.sc, c.prog)} />
        </div>
      </Side>
    )
  }

  // The last step: what the build gave, in three lines, and the audience itself with the button that opens it.
  const k = au ? counts(au) : { n, home: SC[c.sc].home }
  return (
    <Side {...side} title="Your audience" hint="Built and saved in Audiences.">
      {/* What the build gave, as three figures side by side with a line between them: the numbers lead. */}
      <div className="grid grid-cols-3 divide-x py-3">
        <Figure icon={<IconUsers />} label="People found" value={num(n)} note="at 50 companies" />
        <Figure
          icon={<IconHome />}
          label="Home match"
          value={Math.round((100 * SC[c.sc].home) / n) + "%"}
          note={num(SC[c.sc].home) + " people"}
        />
        <Figure icon={<IconCoins />} label="Tokens used" value={num(n)} note="1 per person found" />
      </div>
      {au && (
        <>
          <div role="presentation" className="my-2 border-t" />
          <div className="flex items-center gap-3 py-2">
            <span className="bg-success-subtle text-success-solid flex size-8 shrink-0 items-center justify-center rounded-md">
              <IconCheck className="size-4" stroke={2.5} />
            </span>
            <div className="flex min-w-0 flex-1 flex-col">
              <p className="truncate text-sm font-medium">{au.name}</p>
              <p className="text-muted-foreground truncate text-xs tabular-nums">
                {num(k.n)} people · {num(letters(au))} letters to send
              </p>
            </div>
            <Button size="sm" className="shrink-0" onClick={() => onAct("open")}>
              Open audience
              <IconArrowRight />
            </Button>
          </div>
        </>
      )}
    </Side>
  )
}
