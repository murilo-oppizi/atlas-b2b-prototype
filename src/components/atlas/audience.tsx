import { IconArrowLeft, IconCheck, IconChevronDown, IconSend, IconSearch, IconSparkles2, IconX } from "@tabler/icons-react"
import { useEffect, useState } from "react"

import { Composer, Thread } from "@/components/atlas/chat"
import { Badge } from "@/components/ui/badge"
import { Button, LinkButton } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Checkbox } from "@/components/ui/checkbox"
import { Input } from "@/components/ui/input"
import { Menu, MenuContent, MenuItem, MenuTrigger } from "@/components/ui/menu"
import { RadioCard } from "@/components/ui/radio-card"
import { Table, TBody, TD, TH, THead, TR } from "@/components/ui/table"
import { Tabs } from "@/components/ui/tabs"
import { Tooltip } from "@/components/ui/tooltip"
import { counts, letters, listOf, num, type Audience, type Dest, type Level, type Msg } from "@/lib/atlas"
import { cn } from "@/lib/utils"

/** Where a person's letter goes. "l": at the office, but the audience mails homes only. */
export function DestBadge({ d }: { d: Dest | "l" }) {
  if (d === "h") return <Badge variant="success">Home</Badge>
  if (d === "o") return <Badge variant="outline">Office</Badge>
  return <span className="text-muted-foreground text-xs font-medium">{d === "l" ? "Left out" : "No letter"}</span>
}

const still = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches

/** A number that counts up to its value once, fast then settling, when the page assembles itself. */
function CountUp({ to, run, delay, suffix = "" }: { to: number; run: boolean; delay: number; suffix?: string }) {
  const [v, setV] = useState(run && !still() ? 0 : null)
  const live = v !== null
  useEffect(() => {
    if (!live) return
    const DURATION = 1500
    let raf = 0
    const t0 = performance.now() + delay
    const frame = (now: number) => {
      const x = Math.max(0, Math.min(1, (now - t0) / DURATION))
      if (x >= 1) return setV(null)
      // Ease-out-expo: most of the way in the first third, then it settles on the number.
      setV(Math.round(to * (1 - Math.pow(2, -10 * x))))
      raf = requestAnimationFrame(frame)
    }
    raf = requestAnimationFrame(frame)
    return () => cancelAnimationFrame(raf)
  }, [live, to, delay])
  return num(v ?? to) + suffix
}

/** How many rows of the table have arrived: one at a time while the page assembles itself, then all. */
function useStream(run: boolean, first: number, waiting: boolean) {
  const [n, setN] = useState(run && !still() ? 0 : Infinity)
  useEffect(() => {
    if (n === Infinity || waiting) return
    if (n >= first) return setN(Infinity)
    const id = setTimeout(() => setN(n + 1), n === 0 ? 900 : 140)
    return () => clearTimeout(id)
  }, [n, first, waiting])
  return n
}

/** A part of the page that comes into focus as it arrives: from a blur, a little lower, `ms` after the first. */
const arrive = (on: boolean, ms: number) =>
  on ? { className: "blur-in", style: { animationDelay: ms + "ms" } } : { className: undefined, style: undefined }

/** A figure in its card: what it counts on top, the number under it, large. The usual big-number card. */
function Stat({
  value,
  label,
  className,
  style,
}: {
  value: React.ReactNode
  label: string
  className?: string
  style?: React.CSSProperties
}) {
  return (
    <Card className={cn("min-w-0 gap-1", className)} style={style}>
      <span className="text-muted-foreground truncate text-sm">{label}</span>
      <span className="text-2xl leading-8 font-semibold tracking-tight tabular-nums">{value}</span>
    </Card>
  )
}

/**
 * The audience, in Audiences: its name, where the letters go, the people, and Atlas beside
 * them to change it by chat. Atlas is on the left, as in the conversation that built it.
 */
export function AudiencePage({
  a,
  history,
  onAct,
  onName,
  onSearch,
  onComp,
  onAttach,
}: {
  a: Audience
  /** The conversation this audience was built in, shown above what is said about it since. */
  history?: Msg[]
  onAct: (action: string) => void
  onName: (value: string) => void
  onSearch: (value: string) => void
  onComp: (value: string) => void
  onAttach: (name: string) => void
}) {
  const k = counts(a)
  const list = listOf(a)
  const shown = Math.min(a.show, list.length)
  const picks = Object.keys(a.pick).filter((n) => a.pick[n])
  const filtered = !!a.q || a.lvl !== "all"
  // The filter is by what is known for every person, whatever was searched: where the letter goes.
  // Each tab carries its count, so the split between home and office is said once, here.
  const places: { value: Level; label: string; count: number }[] = [
    { value: "all", label: "All", count: k.n },
    { value: "h", label: "Home", count: k.home },
    { value: "o", label: "Office", count: k.off },
    { value: "x", label: "No letter", count: k.out },
  ]
  // Opened as the build ends, the page assembles itself, part by part. Opened later, it is simply there.
  const [intro] = useState(a.boot)
  const arrived = Math.min(shown, useStream(intro, shown, false))

  return (
    <div className="flex min-h-0 min-w-0 flex-1 max-[760px]:flex-col max-[760px]:overflow-y-auto">
      <div className="quiet-scrollbar flex min-w-0 flex-1 flex-col gap-5 overflow-x-hidden overflow-y-auto p-8 max-[760px]:overflow-visible max-[760px]:p-4">
        {/*
          Back to the page this one was opened from: a muted link with a left arrow, flush with the
          name's left edge and 8px above it.
        */}
        <div className={cn("-mb-3 flex shrink-0", intro && "blur-in")}>
          <button
            type="button"
            onClick={() => onAct("page:audiences")}
            className="focus-ring text-muted-foreground hover:text-foreground inline-flex items-center gap-1.5 rounded-xs text-sm transition-colors [&_svg]:size-4"
          >
            <IconArrowLeft />
            Back to audiences
          </button>
        </div>

        {/* The name on the left, what can be done with the audience on the right, on the name's line. */}
        <div className={cn("flex shrink-0 flex-col gap-1", intro && "blur-in")}>
        <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-3">
          <div className="flex min-w-[300px] flex-1 flex-col max-sm:min-w-0">
            <input
              data-field="name"
              aria-label="Audience name"
              aria-invalid={a.err || undefined}
              value={a.name}
              placeholder="Name this audience"
              onChange={(event) => onName(event.target.value)}
              className={cn(
                "-ml-2 w-full truncate rounded-md border border-transparent bg-transparent px-[7px] py-0.5 text-2xl leading-8 font-semibold outline-none",
                "placeholder:text-muted-foreground hover:border-input transition-[border-color,box-shadow,background-color] duration-150",
                "focus:bg-outline-bg focus:border-ring focus:shadow-[var(--ds-focus-default)]",
                "aria-invalid:border-destructive"
              )}
            />
          </div>
          {/*
            The audience is saved as soon as it is built, so the page says so in a plain line; after a
            change that line's place is taken by an Outline "Save". The next step, a campaign, is a
            button of its own, always the primary one, and keeps its place.
          */}
          <div className="flex shrink-0 items-center gap-2">
            {/*
              Button Group from the library, Outline: the save state and, after one separator, a menu.
              Saved, the first half is a status and does nothing; after a change it is "Save changes".
              Atlas is not beside the audience when the page opens, so the people have the whole
              width: the menu opens it to change the audience by chat, and closes it again.
            */}
            <div className="flex items-center">
              {a.saved ? (
                <span
                  role="status"
                  className="bg-outline-bg text-foreground inset-ring-border inline-flex h-9 items-center gap-1.5 rounded-l-md px-4 text-sm font-medium whitespace-nowrap shadow-xs inset-ring"
                >
                  <IconCheck className="text-success-solid size-4" />
                  Audience saved
                </span>
              ) : (
                <Button variant="outline" className="rounded-r-none" onClick={() => onAct("save")}>
                  Save changes
                </Button>
              )}
              <Menu>
                <MenuTrigger
                  render={<Button variant="outline" className="-ml-px w-9 rounded-l-none px-0" aria-label="More audience options" />}
                >
                  <IconChevronDown />
                </MenuTrigger>
                <MenuContent align="end" className="w-72">
                  <MenuItem className="items-start gap-3" onClick={() => onAct("chat")}>
                    <span className="text-muted-foreground mt-0.5 flex">
                      <IconSparkles2 />
                    </span>
                    <span className="flex flex-col">
                      <span className="font-medium">{a.chat ? "Close Atlas" : "Edit audience with Atlas"}</span>
                      <span className="text-muted-foreground text-xs">
                        {a.chat ? "Give the audience the whole width again" : "Describe the change and Atlas makes it"}
                      </span>
                    </span>
                  </MenuItem>
                </MenuContent>
              </Menu>
            </div>
            <Tooltip
              side="bottom"
              content={a.saved ? "Use this audience in a new campaign" : "Save changes and use this audience in a new campaign"}
            >
              <Button onClick={() => onAct("camp")}>
                <IconSend />
                Create campaign
              </Button>
            </Tooltip>
          </div>
        </div>
        {/* Where it comes from and what it cost. The counts are in the cards, once. */}
        <p className="text-muted-foreground text-sm">Built with Atlas B2B for {num(a.tok)} tokens</p>
        </div>

        {/* Four figures, each said once on the page. They arrive one after the other and count up to what was found. */}
        <div className="grid shrink-0 grid-cols-4 gap-3 max-sm:grid-cols-2">
          <Stat {...arrive(intro, 150)} value={<CountUp to={k.n} run={intro} delay={350} />} label="People" />
          <Stat {...arrive(intro, 230)} value={<CountUp to={50} run={intro} delay={430} />} label="Companies" />
          <Stat
            {...arrive(intro, 310)}
            value={<CountUp to={Math.round((100 * k.home) / k.n)} suffix="%" run={intro} delay={510} />}
            label="Home match rate"
          />
          {/* The one figure the choice under it changes. */}
          <Stat {...arrive(intro, 390)} value={<CountUp to={letters(a)} run={intro} delay={590} />} label="Letters to send" />
        </div>

        <div
          {...arrive(intro, 520)}
          className={cn("flex shrink-0 gap-3 max-sm:flex-col", intro && "blur-in")}
          role="radiogroup"
          aria-label="Where letters go"
        >
          <RadioCard
            checked={a.mode === "both"}
            onSelect={() => onAct("mode:both")}
            title="Home, otherwise office"
            description="Unmatched people get it at work"
          />
          <RadioCard
            checked={a.mode === "home"}
            onSelect={() => onAct("mode:home")}
            title="Home only"
            description="Unmatched people get no letter"
          />
        </div>

        {picks.length ? (
          <div className="flex min-h-9 flex-wrap items-center gap-2">
            <span className="mr-1 text-sm font-medium">{picks.length} selected</span>
            <Button variant="outline" size="sm" onClick={() => onAct("drop")}>
              Remove from the audience
            </Button>
            <Button variant="ghost" size="sm" onClick={() => onAct("unpick")}>
              Clear
            </Button>
          </div>
        ) : (
          <div {...arrive(intro, 650)} className={cn("flex shrink-0 flex-wrap items-center gap-2", intro && "blur-in")}>
            <Input
              type="search"
              aria-label="Search this audience"
              placeholder="Search people or companies"
              value={a.q}
              onChange={(event) => onSearch(event.target.value)}
              leading={<IconSearch />}
              className="w-[260px] max-sm:w-full"
            />
            <div className="ml-auto max-sm:ml-0">
              <Tabs aria-label="Where the letter goes" value={a.lvl} onValueChange={(value) => onAct("lvl:" + value)} options={places} />
            </div>
          </div>
        )}

        {/* Beside the chat the page can be narrow: the table keeps its width and scrolls sideways. */}
        <Table
          className={cn("quiet-scrollbar [&>table]:min-w-[640px]", intro && "blur-in")}
          style={intro ? { animationDelay: "780ms" } : undefined}
        >
          <THead>
            <TR>
              <TH className="w-10 pr-0" />
              <TH>Name</TH>
              <TH>Title</TH>
              <TH>Company</TH>
              <TH className="w-px whitespace-nowrap">Letter goes to</TH>
            </TR>
          </THead>
          <TBody>
            {list.slice(0, arrived).map((p) => {
              const on = !!a.pick[p.n]
              return (
                <TR key={p.n} selected={on} className={intro ? "row-in" : undefined}>
                  <TD className="w-10 pr-0">
                    <Checkbox checked={on} onCheckedChange={() => onAct("pick:" + p.n)} aria-label={"Select " + p.n} />
                  </TD>
                  <TD className="text-foreground font-medium whitespace-nowrap">{p.n}</TD>
                  <TD>{p.t}</TD>
                  {/* One column for the company: its location is the second line, so the table keeps room for the rest. */}
                  <TD>
                    <span className="block whitespace-nowrap">{p.c}</span>
                    <span className="text-muted-foreground block text-xs">{p.l}</span>
                  </TD>
                  <TD>
                    <DestBadge d={a.mode === "home" && p.d === "o" ? "l" : p.d} />
                  </TD>
                </TR>
              )
            })}
            {!shown && (
              <TR>
                <TD colSpan={5}>Nobody here.</TD>
              </TR>
            )}
          </TBody>
        </Table>

        {/* Under the table: how many rows are shown on the left, the button for more on the right. */}
        <div
          {...arrive(intro, 900)}
          className={cn("flex min-h-8 shrink-0 flex-wrap items-center justify-between gap-x-4 gap-y-2", intro && "blur-in")}
        >
          <p className="text-muted-foreground text-sm">
            Showing {arrived} of {filtered ? list.length : k.n}
            {a.undo && (
              <>
                {" · "}
                <LinkButton onClick={() => onAct("undo")}>Undo the last change</LinkButton>
              </>
            )}
          </p>
          {shown < list.length && (
            <Button variant="outline" size="sm" onClick={() => onAct("more")}>
              Show more
            </Button>
          )}
        </div>
      </div>

      {/* Atlas stays on the left, where the conversation was while the audience was built, and
          the thread goes on from it: what is made is always on the right. */}
      {a.chat && (
      <aside className="blur-in bg-background order-first flex min-h-0 w-[440px] shrink-0 flex-col border-r max-[1000px]:hidden">
        {/* The chat's own header: what this panel is, and the way out. The thread scrolls under
            its line, so nothing is cut off in mid-air and the X does not float over the text. */}
        <header className="flex h-14 shrink-0 items-center gap-2 border-b pr-3 pl-6">
          <IconSparkles2 className="text-muted-foreground size-4 shrink-0" />
          <h2 className="min-w-0 flex-1 truncate text-sm font-medium">Edit with Atlas</h2>
          <Tooltip side="bottom" content="Close Atlas">
            <Button variant="ghost" size="icon-sm" aria-label="Close Atlas" onClick={() => onAct("chat")}>
              <IconX />
            </Button>
          </Tooltip>
        </header>
        <div className="flex min-h-0 flex-1 flex-col gap-4 p-6 pt-0">
        <Thread
          // While the page prepares, Atlas says so; its message about the audience comes with the page.
          msgs={history ? [...history, ...a.dock] : a.dock}
          think={a.think}
          className="-mr-2 w-[calc(100%+0.5rem)] pt-5 pr-2"
        />
        <Composer
          field="d"
          value={a.comp}
          placeholder="Tell Atlas what to change…"
          file={a.file}
          onRemoveFile={() => onAct("rmfile:d")}
          onAttach={onAttach}
          onChange={onComp}
          onSend={() => onAct("send:d")}
        />
        </div>
      </aside>
      )}
    </div>
  )
}
