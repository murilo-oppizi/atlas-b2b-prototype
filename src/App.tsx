import { useEffect, useLayoutEffect, useReducer, useRef, useState } from "react"

import { AudiencePage } from "@/components/atlas/audience"
import { AudiencesPage } from "@/components/atlas/audiences"
import { Composer, Thread } from "@/components/atlas/chat"
import { Dialogs } from "@/components/atlas/dialogs"
import { GoCard } from "@/components/atlas/go-card"
import { still } from "@/components/atlas/num"
import { SidePanel } from "@/components/atlas/plan"
import { Start } from "@/components/atlas/start"
import { PrototypeStrip } from "@/components/prototype-strip"
import { Header } from "@/components/shell/header"
import { Sidebar } from "@/components/shell/sidebar"
import { Toaster, toast } from "@/components/ui/toast"
import { Atlas, clientPlan, num, tokNow, buildTxt } from "@/lib/atlas"
import { MOTION } from "@/lib/motion"
import { cn } from "@/lib/utils"

/** How long the start screen takes to leave once the first message is sent. */
const LEAVE_MS = MOTION.base

/**
 * From the start screen to the conversation, without a cut and without a show. The first message
 * is sent: the start screen fades for a fifth of a second (`leaving`), then the conversation
 * fades in (`fresh`). Nothing travels: what is to be watched is the message in the thread.
 */
function useHandoff(talking: boolean) {
  const [state, setState] = useState({ shown: talking, fresh: false })
  const [leaving, setLeaving] = useState(false)
  useLayoutEffect(() => {
    if (!talking || !document.querySelector("[data-start-field]") || still()) {
      setLeaving(false)
      return setState({ shown: talking, fresh: false })
    }
    setLeaving(true)
    const id = window.setTimeout(() => {
      setState({ shown: true, fresh: true })
      setLeaving(false)
      // The keyboard follows to the reply field.
      requestAnimationFrame(() => document.querySelector<HTMLInputElement>('[data-field="c"]')?.focus({ preventScroll: true }))
    }, LEAVE_MS)
    return () => clearTimeout(id)
  }, [talking])
  return { ...state, leaving }
}

/** The engine of the prototype, and a way to draw the page again each time its state changes. */
function useAtlas() {
  const [, draw] = useReducer((n: number) => n + 1, 0)
  const focus = useRef<string | null>(null)
  const engine = useRef<Atlas | null>(null)
  if (!engine.current) {
    engine.current = new Atlas({
      draw,
      toast,
      focus: (field) => (focus.current = field),
    })
  }
  const atlas = engine.current

  useEffect(() => () => atlas.stop(), [atlas])

  // After a message is sent or a suggestion is picked, the keyboard goes back to the field.
  useEffect(() => {
    if (!focus.current) return
    const el = document.querySelector<HTMLInputElement | HTMLTextAreaElement>(`[data-field="${focus.current}"]`)
    if (!el) return
    focus.current = null
    el.focus({ preventScroll: true })
    el.setSelectionRange(el.value.length, el.value.length)
  })

  return atlas
}

export default function App() {
  const atlas = useAtlas()
  const st = atlas.st
  const c = st.c
  const act = (action: string) => atlas.act(action)

  const [theme, setTheme] = useState<"light" | "dark">("light")
  useEffect(() => {
    document.documentElement.dataset.theme = theme
  }, [theme])

  const [collapsed, setCollapsed] = useState(false)

  const page = c.page === "aud" && !st.au ? "atlas" : c.page
  const handoff = useHandoff(c.msgs.length > 0)

  return (
    <div className="flex h-dvh flex-col">
      <PrototypeStrip st={st} onAct={act} />
      <div className="flex min-h-0 flex-1">
        <Sidebar
          collapsed={collapsed}
          onToggle={() => setCollapsed((value) => !value)}
          current={page === "atlas" ? "atlas" : "audiences"}
          onNavigate={(next) => act("page:" + next)}
          onOther={() => act("out")}
        />
        <div className="flex min-w-0 flex-1 flex-col">
          <Header
            theme={theme}
            onToggleTheme={() => setTheme((value) => (value === "light" ? "dark" : "light"))}
            tokens={num(tokNow(c))}
            account={st.acc}
            onAct={act}
          />
          <main
            className="bg-canvas flex min-h-0 flex-1"
            // The list of accounts can be dropped on the conversation.
            onDragOver={(event) => event.preventDefault()}
            onDrop={(event) => {
              event.preventDefault()
              const file = event.dataTransfer.files[0]
              if (file) atlas.dropFile(file.name)
            }}
          >
            {page === "audiences" ? (
              <AudiencesPage st={st} onAct={act} />
            ) : page === "aud" && st.au ? (
              <AudiencePage
                a={st.au}
                history={c.msgs}
                onAct={act}
                onName={(value) => atlas.setName(value)}
                onSearch={(value) => atlas.setSearch(value)}
                onComp={(value) => atlas.setComp("d", value)}
                onAttach={(name) => atlas.dropFile(name)}
              />
            ) : !c.msgs.length || !handoff.shown ? (
              <Start
                leaving={handoff.leaving}
                value={c.comp}
                file={c.file}
                onRemoveFile={() => act("rmfile")}
                onAttach={(name) => atlas.dropFile(name)}
                onChange={(value) => atlas.setComp("c", value)}
                onSend={() => act("send:c")}
                onIdea={(text) => act("fill:" + text)}
              />
            ) : (
              <div className="flex min-h-0 flex-1 max-[760px]:flex-col max-[760px]:overflow-y-auto">
                {/* Atlas: one column, 480px wide, on the left while the audience is described and built (440px beside the audience, which needs the room). What it makes is on the right. */}
                <div
                  className={cn(
                    "bg-background flex min-h-0 w-[480px] shrink-0 flex-col gap-4 border-r p-6 max-[1280px]:w-[440px] max-[1000px]:w-auto max-[1000px]:flex-1 max-[1000px]:border-r-0 max-[760px]:p-4",
                    handoff.fresh && "fade-in"
                  )}
                >
                  <Thread
                    // When the audience is ready Atlas says so here, in the message that opens its page's thread too.
                    msgs={c.phase === "done" && st.au ? [...c.msgs, ...st.au.dock] : c.msgs}
                    think={c.phase === "building" ? buildTxt(c) : c.think} className="-mr-2 w-[calc(100%+0.5rem)] pr-2">
                    {c.perm && <GoCard st={st} onAct={act} />}
                  </Thread>
                  <Composer
                    field="c"
                    value={c.comp}
                    placeholder="Reply to Atlas…"
                    file={c.file}
                    onRemoveFile={() => act("rmfile")}
                    // A file can be attached at any moment: the button never leaves the field.
                    onAttach={(name) => atlas.dropFile(name)}
                    suggestion={
                      c.q === 2 && c.phase === "chat" && !c.think && !c.perm
                        ? {
                            label: "I have no list",
                            onClick: () => act("nofile"),
                          }
                        : undefined
                    }
                    onChange={(value) => atlas.setComp("c", value)}
                    onSend={() => act("send:c")}
                  />
                </div>
                {/* One side for the whole flow: each step has its view, and the card follows the build. */}
                <SidePanel c={c} au={c.phase === "done" ? st.au : null} rows={clientPlan(c)} onAct={act} />
              </div>
            )}
          </main>
        </div>
      </div>
      <Dialogs st={st} onAct={act} />
      <Toaster />
    </div>
  )
}
