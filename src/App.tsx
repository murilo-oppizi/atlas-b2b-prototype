import { useEffect, useReducer, useRef, useState } from "react"

import { AudiencePage } from "@/components/atlas/audience"
import { AudiencesPage } from "@/components/atlas/audiences"
import { Composer, Thread } from "@/components/atlas/chat"
import { Dialogs } from "@/components/atlas/dialogs"
import { GoCard } from "@/components/atlas/go-card"
import { BuildingPanel, PlanPanel } from "@/components/atlas/plan"
import { Start } from "@/components/atlas/start"
import { PrototypeStrip } from "@/components/prototype-strip"
import { Header } from "@/components/shell/header"
import { Sidebar } from "@/components/shell/sidebar"
import { Toaster, toast } from "@/components/ui/toast"
import { Atlas, clientPlan, num, tokNow } from "@/lib/atlas"

/** The engine of the prototype, and a way to draw the page again each time its state changes. */
function useAtlas() {
  const [, draw] = useReducer((n: number) => n + 1, 0)
  const focus = useRef<string | null>(null)
  const engine = useRef<Atlas | null>(null)
  if (!engine.current) {
    engine.current = new Atlas({ draw, toast, focus: (field) => (focus.current = field) })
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
                onAct={act}
                onName={(value) => atlas.setName(value)}
                onSearch={(value) => atlas.setSearch(value)}
                onComp={(value) => atlas.setComp("d", value)}
              />
            ) : !c.msgs.length ? (
              <Start
                value={c.comp}
                onChange={(value) => atlas.setComp("c", value)}
                onSend={() => act("send:c")}
                onIdea={(text) => act("fill:" + text)}
              />
            ) : (
              <div className="flex min-h-0 flex-1 max-[760px]:flex-col max-[760px]:overflow-y-auto">
                <div className="bg-background flex min-h-0 min-w-0 flex-1 flex-col items-center px-8 pt-8 pb-6 max-[760px]:px-4">
                  <div className="flex min-h-0 w-full max-w-[720px] flex-1 flex-col gap-4">
                    <Thread msgs={c.msgs} think={c.think} className="pr-2">
                      {c.perm && <GoCard st={st} onAct={act} />}
                    </Thread>
                    <Composer
                      field="c"
                      value={c.comp}
                      placeholder="Reply to Atlas…"
                      file={c.file}
                      onNoFile={c.q === 2 ? () => act("nofile") : undefined}
                      onChange={(value) => atlas.setComp("c", value)}
                      onSend={() => act("send:c")}
                    />
                  </div>
                </div>
                {c.phase === "building" ? <BuildingPanel c={c} /> : <PlanPanel rows={clientPlan(c)} step={0} />}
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
