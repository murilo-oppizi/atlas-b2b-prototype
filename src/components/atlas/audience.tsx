import { IconSearch } from "@tabler/icons-react"

import { Composer, Thread } from "@/components/atlas/chat"
import { Badge } from "@/components/ui/badge"
import { Breadcrumb } from "@/components/ui/breadcrumb"
import { Button, LinkButton } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { Input } from "@/components/ui/input"
import { RadioCard } from "@/components/ui/radio-card"
import { Table, TBody, TD, TH, THead, TR } from "@/components/ui/table"
import { ToggleGroup } from "@/components/ui/toggle-group"
import { counts, letters, listOf, num, type Audience, type Dest, type Level } from "@/lib/atlas"
import { cn } from "@/lib/utils"

/** Where a person's letter goes. "l": at the office, but the audience mails homes only. */
export function DestBadge({ d }: { d: Dest | "l" }) {
  if (d === "h") return <Badge variant="success">Home</Badge>
  if (d === "o") return <Badge variant="outline">Office</Badge>
  return <span className="text-muted-foreground text-xs font-medium">{d === "l" ? "Left out" : "No letter"}</span>
}

function Stat({ value, label, lead }: { value: React.ReactNode; label: string; lead?: boolean }) {
  return (
    <div className="flex flex-col gap-1">
      <span className={cn("font-semibold tabular-nums", lead ? "text-4xl leading-10" : "text-2xl leading-8")}>
        {value}
      </span>
      <span className="text-muted-foreground text-sm">{label}</span>
    </div>
  )
}

const LEVELS: { value: Level; label: string }[] = [
  { value: "all", label: "Everyone" },
  { value: "d", label: "Directors" },
  { value: "v", label: "VPs" },
  { value: "c", label: "C-level" },
]

/**
 * The audience, in Audiences: its name, where the letters go, the people, and Atlas beside
 * them to change it by chat.
 */
export function AudiencePage({
  a,
  onAct,
  onName,
  onSearch,
  onComp,
}: {
  a: Audience
  onAct: (action: string) => void
  onName: (value: string) => void
  onSearch: (value: string) => void
  onComp: (value: string) => void
}) {
  const k = counts(a)
  const list = listOf(a)
  const shown = Math.min(a.show, list.length)
  const picks = Object.keys(a.pick).filter((n) => a.pick[n])
  const filtered = !!a.q || a.lvl !== "all"

  return (
    <div className="flex min-h-0 flex-1 max-[760px]:flex-col max-[760px]:overflow-y-auto">
      <div className="quiet-scrollbar flex min-w-0 flex-1 flex-col gap-5 overflow-y-auto p-8 max-[760px]:overflow-visible max-[760px]:p-4">
        <Breadcrumb
          items={[{ label: "Audiences", onClick: () => onAct("page:audiences") }, { label: a.name || "Untitled" }]}
        />

        <div className="flex items-start justify-between gap-4">
          <div className="flex min-w-0 flex-1 flex-col gap-1">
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
            <p className="text-muted-foreground text-sm">
              {k.n} people at 50 companies, {num(letters(a))} letters · built with Atlas B2B, {a.tok} tokens used ·
              saved
            </p>
          </div>
          <Button onClick={() => onAct("camp")}>Create campaign</Button>
        </div>

        <div className="flex flex-wrap items-end gap-10">
          <Stat lead value={Math.round((100 * k.home) / k.n) + "%"} label="match rate" />
          <Stat value={k.home} label="letter at home" />
          <Stat value={k.off} label="letter at the office" />
          <Stat value={k.out} label="no letter" />
        </div>

        <div className="flex gap-3 max-sm:flex-col" role="radiogroup" aria-label="Where letters go">
          <RadioCard
            checked={a.mode === "home"}
            onSelect={() => onAct("mode:home")}
            title="Home only"
            description={k.home + " letters"}
          />
          <RadioCard
            checked={a.mode === "both"}
            onSelect={() => onAct("mode:both")}
            title="Home, otherwise office"
            description={k.n - k.out + " letters"}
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
          <div className="flex flex-wrap items-center gap-2">
            <ToggleGroup
              aria-label="Level"
              value={a.lvl}
              onValueChange={(value) => onAct("lvl:" + value)}
              options={LEVELS}
            />
            <Input
              type="search"
              aria-label="Search this audience"
              placeholder="Search a name, a title, a company"
              value={a.q}
              onChange={(event) => onSearch(event.target.value)}
              leading={<IconSearch />}
              className="ml-auto w-[300px] max-sm:w-full"
            />
          </div>
        )}

        <Table>
          <THead>
            <TR>
              <TH className="w-10 pr-0" />
              <TH>Name</TH>
              <TH>Title</TH>
              <TH>Company</TH>
              <TH>Company location</TH>
              <TH>Letter goes to</TH>
            </TR>
          </THead>
          <TBody>
            {list.slice(0, shown).map((p) => {
              const on = !!a.pick[p.n]
              return (
                <TR key={p.n} selected={on}>
                  <TD className="w-10 pr-0">
                    <Checkbox
                      checked={on}
                      onCheckedChange={() => onAct("pick:" + p.n)}
                      aria-label={"Select " + p.n}
                    />
                  </TD>
                  <TD className="text-foreground font-medium">{p.n}</TD>
                  <TD>{p.t}</TD>
                  <TD>{p.c}</TD>
                  <TD>{p.l}</TD>
                  <TD>
                    <DestBadge d={a.mode === "home" && p.d === "o" ? "l" : p.d} />
                  </TD>
                </TR>
              )
            })}
            {!shown && (
              <TR>
                <TD colSpan={6}>Nobody here.</TD>
              </TR>
            )}
          </TBody>
        </Table>

        <p className="text-muted-foreground text-xs">
          Showing {shown} of {filtered ? list.length : k.n}.{" "}
          {shown < list.length && (
            <>
              <LinkButton onClick={() => onAct("more")}>Show more</LinkButton>{" "}
            </>
          )}
          {a.undo && (
            <>
              <LinkButton onClick={() => onAct("undo")}>Undo the last change</LinkButton>{" "}
            </>
          )}
          No phone, no email, no address is shown: the printer receives the addresses directly.
        </p>
      </div>

      <aside className="bg-background flex w-[360px] shrink-0 flex-col gap-4 border-l p-6 max-[1180px]:w-[280px] max-[860px]:hidden">
        <Thread msgs={a.dock} think={a.think} />
        <Composer
          field="d"
          value={a.comp}
          placeholder="Tell Atlas what to change…"
          onChange={onComp}
          onSend={() => onAct("send:d")}
        />
      </aside>
    </div>
  )
}
