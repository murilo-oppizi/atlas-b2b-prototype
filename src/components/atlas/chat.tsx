import { IconCheck, IconX } from "@tabler/icons-react"
import { useEffect, useReducer, useRef } from "react"

import { Attachment } from "@/components/ui/attachment"
import { Bubble } from "@/components/ui/bubble"
import { Button } from "@/components/ui/button"
import { Marker } from "@/components/ui/marker"
import type { Msg } from "@/lib/atlas"
import { cn } from "@/lib/utils"

/** "target-accounts-q1.csv · 50 rows" is a file name and what it holds. */
function FileChip({ file, action }: { file: string; action?: React.ReactNode }) {
  const [name, meta] = file.split(" · ")
  return <Attachment name={name} meta={meta} action={action} />
}

/*
 * When each message was sent: the moment it first appeared in a thread. The engine's messages
 * carry no time, and a message keeps its object for as long as it is in the conversation.
 */
const SENT = new WeakMap<Msg, number>()
function sentAt(m: Msg) {
  let at = SENT.get(m)
  if (at === undefined) SENT.set(m, (at = Date.now()))
  return at
}

function agoText(at: number) {
  const minutes = Math.floor((Date.now() - at) / 60000)
  if (minutes < 1) return "Just now"
  if (minutes < 60) return minutes === 1 ? "1 minute ago" : `${minutes} minutes ago`
  const hours = Math.floor(minutes / 60)
  return hours === 1 ? "1 hour ago" : `${hours} hours ago`
}

/** "2 minutes ago", kept current while the thread is open. */
function Ago({ at }: { at: number }) {
  const [, tick] = useReducer((n: number) => n + 1, 0)
  useEffect(() => {
    const id = setInterval(tick, 20000)
    return () => clearInterval(id)
  }, [])
  return <time dateTime={new Date(at).toISOString()}>{agoText(at)}</time>
}

function MsgView({ m }: { m: Msg }) {
  const time = <Ago at={sentAt(m)} />
  if (m.k === "u")
    return (
      <Bubble variant="muted" align="end" className="fade-rise" time={time}>
        {m.text}
        {m.file && <FileChip file={m.file} />}
      </Bubble>
    )
  if (m.k === "done")
    return (
      <Marker className="fade-rise" icon={m.no ? <IconX /> : <IconCheck />}>
        {m.text}
      </Marker>
    )
  if (m.k === "n") return <p className="text-muted-foreground text-xs">{m.text}</p>
  return (
    <Bubble variant="ghost" className="fade-rise" time={time}>
      {m.p.map((p, i) => (
        <p key={i}>{p}</p>
      ))}
      {m.list && (
        <ul className="list-disc pl-5">
          {m.list.map((li, i) => (
            <li key={i}>{li}</li>
          ))}
        </ul>
      )}
    </Bubble>
  )
}

/** The conversation. It stays scrolled to its last message. */
export function Thread({
  msgs,
  think,
  children,
  className,
}: {
  msgs: Msg[]
  think: boolean
  /** What follows the last message: the card that asks for the go. */
  children?: React.ReactNode
  className?: string
}) {
  const box = useRef<HTMLDivElement>(null)
  const tail = !!children
  useEffect(() => {
    const el = box.current
    if (el) el.scrollTop = el.scrollHeight
  }, [msgs.length, think, tail])

  return (
    <div
      ref={box}
      className={cn("quiet-scrollbar flex min-h-0 w-full flex-1 flex-col gap-6 overflow-y-auto", className)}
      aria-live="polite"
    >
      {msgs.map((m, i) => (
        <MsgView key={i} m={m} />
      ))}
      {think && <p className="think-blink text-muted-foreground text-sm">Atlas is writing…</p>}
      {children}
    </div>
  )
}

/** The field the client answers in. Enter sends. */
export function Composer({
  field,
  value,
  placeholder,
  file,
  onNoFile,
  onChange,
  onSend,
}: {
  field: "c" | "d"
  value: string
  placeholder: string
  file?: string | null
  /** With a file attached: the way out for someone who has no list. */
  onNoFile?: () => void
  onChange: (value: string) => void
  onSend: () => void
}) {
  return (
    <div
      className={cn(
        "bg-outline-bg border-input flex w-full shrink-0 flex-col gap-2 rounded-md border px-3 py-2 shadow-xs",
        "transition-[border-color,box-shadow] duration-150 focus-within:border-ring focus-within:shadow-[var(--ds-shadow-xs),var(--ds-focus-default)]"
      )}
    >
      {file && (
        <FileChip
          file={file}
          action={
            onNoFile && (
              <Button variant="ghost" size="2xs" onClick={onNoFile}>
                I have no list
              </Button>
            )
          }
        />
      )}
      <input
        type="text"
        data-field={field}
        aria-label="Message to Atlas"
        placeholder={placeholder}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        onKeyDown={(event) => {
          if (event.key === "Enter" && !event.nativeEvent.isComposing) {
            event.preventDefault()
            onSend()
          }
        }}
        className="placeholder:text-muted-foreground h-[18px] w-full bg-transparent text-sm outline-none"
      />
    </div>
  )
}

/** Label and value, one pair per line: the lines of the go card and of the dialogs. */
export function DetailRows({ rows }: { rows: [string, React.ReactNode][] }) {
  return (
    <dl className="flex flex-col">
      {rows.map(([label, value]) => (
        <div key={label} className="grid grid-cols-[120px_minmax(0,1fr)] gap-4 border-t py-2 text-sm">
          <dt className="text-muted-foreground">{label}</dt>
          <dd>{value}</dd>
        </div>
      ))}
    </dl>
  )
}
