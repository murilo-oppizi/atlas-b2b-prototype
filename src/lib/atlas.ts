/*
 * Atlas B2B, the client side. Data and rules ported one for one from JP's playable prototype of
 * 3 Dec 2026 ("Atlas B2B · playable"): same people, same figures, same sentences. Everything is
 * invented; nothing here talks to a server.
 */

/* ---------- the two audiences the conversation can end on ---------- */

export type ScenarioKey = "full" | "vp"

export const SC: Record<
  ScenarioKey,
  { n: number; home: number; out: number; est: string; tok: number; lvl: string; words: string }
> = {
  full: {
    n: 612,
    home: 210,
    out: 4,
    est: "550 to 700 people",
    tok: 620,
    lvl: "Director, VP, C-level",
    words: "from director to C-level",
  },
  vp: {
    n: 258,
    home: 88,
    out: 2,
    est: "230 to 290 people",
    tok: 260,
    lvl: "VP, C-level",
    words: "VPs and C-level",
  },
}

export const NAME0 = "Marketing directors · Q1 2027"

/* ---------- the people shown in the audience (60 of them, as an example) ---------- */

/** Where a person's letter goes: home, office, or no letter at all. */
export type Dest = "h" | "o" | "x"

export type Person = {
  n: string
  t: string
  c: string
  l: string
  d: Dest
  vp: boolean
}

const NAMED: [string, string, string, string, Dest][] = [
  ["Dana Whitfield", "VP Brand & Creative", "Alderpoint Software", "San Jose, CA", "h"],
  ["Marcus Oyelaran", "Marketing Director", "Bluefin Logistics", "Seattle, WA", "o"],
  ["Priya Raman", "Director of Demand Generation", "Cobalt Shield", "Austin, TX", "o"],
  ["Jordan Ellis", "CMO", "Driftwood Health", "Denver, CO", "o"],
  ["Sofia Marquez", "Director, Communications", "Ember Analytics", "Boston, MA", "o"],
  ["Ethan Brooks", "VP Marketing", "Fernway Insurance", "Chicago, IL", "h"],
  ["Rachel Novak", "Director of Field Marketing", "Kestrel Payments", "Charlotte, NC", "x"],
  ["Hannah Kim", "Head of Growth Marketing", "Granite Peak Bank", "Atlanta, GA", "h"],
  ["Luis Ortega", "Senior Director, Marketing", "Harborview Media", "New York, NY", "o"],
]

const FIRSTN = ["Grace", "Omar", "Claire", "Nate", "Aisha", "Ben", "Mei", "Tom", "Elena", "Kofi", "Laura", "Victor", "Nina", "Sam", "Julia", "Andre", "Paul", "Rosa", "Derek", "Anya"]
const LASTN = ["Thompson", "Haddad", "Dubois", "Robinson", "Bello", "Carter", "Chen", "Hughes", "Petrov", "Mensah", "Fischer", "Alvarez", "Sato", "Reyes", "Lindqvist", "Okafor", "Park", "Moreau", "Silva", "Grant"]
const TITLESN = ["VP Marketing", "Director of Brand", "Marketing Director", "CMO", "Director, Communications", "VP Growth", "Senior Director, Marketing"]
const COSN: [string, string][] = [
  ["Acme Holdings", "Denver, CO"],
  ["Blue Harbor Bank", "Boston, MA"],
  ["Ironleaf Foods", "Minneapolis, MN"],
  ["Juniper Mobility", "Portland, OR"],
  ["Lumen Health", "Phoenix, AZ"],
  ["Meridian Foods", "Columbus, OH"],
  ["Northstar Grid", "Nashville, TN"],
  ["Oakridge Labs", "San Diego, CA"],
  ["Granite Peak Bank", "Atlanta, GA"],
  ["Harborview Media", "New York, NY"],
]

export const PEOPLE: Person[] = (() => {
  const list = NAMED.map(([n, t, c, l, d]) => ({ n, t, c, l, d, vp: false }))
  for (let i = 0; i < 51; i++) {
    const co = COSN[(i * 3) % 10]
    list.push({
      n: FIRSTN[i % 20] + " " + LASTN[(i * 7 + Math.floor(i / 20) * 3) % 20],
      t: TITLESN[(i * 4) % 7],
      c: co[0],
      l: co[1],
      d: i % 3 === 1 ? "h" : "o",
      vp: false,
    })
  }
  for (const p of list) p.vp = /^(VP|CMO)/.test(p.t)
  return list
})()

/* ---------- accounts ---------- */

export const ACC: { n: string; tok: number; own?: boolean }[] = [
  { n: "Northwind Audio", tok: 4820 },
  { n: "Tallgrass Security", tok: 12400 },
  { n: "Plainfield Tools", tok: 2150 },
  { n: "Oppizi", tok: 9000, own: true },
]

export function accountLabel(i: number) {
  return ACC[i].n + (ACC[i].own ? " · our own account" : " - USA")
}

/* ---------- messages ---------- */

export type Msg =
  | { k: "u"; text: string; file?: string | null }
  | { k: "a"; p: string[]; list?: string[] }
  | { k: "done"; text: string; no?: boolean }
  | { k: "n"; text: string }

const A = (p: string | string[], list?: string[]): Msg => ({ k: "a", p: ([] as string[]).concat(p), list })
const U = (text: string, file?: string | null): Msg => ({ k: "u", text, file })

/** The client's conversation: the answer typed in advance, what Atlas says next, and what the plan then knows. */
const TALK: { pre: string; file?: string; say: Msg | null; got: number }[] = [
  {
    pre: "We want to reach the marketing decision makers at our target accounts in the US.",
    say: A("Got it: marketing decision makers, in the United States. Which level: directors and above, or the whole marketing team?"),
    got: 1,
  },
  {
    pre: "Directors and above.",
    say: A("Noted. Do you have a list of target accounts? Drop it here, as a CSV or as names. No list? Tell me the kind of companies and I find them."),
    got: 2,
  },
  {
    pre: "Here it is.",
    file: "target-accounts-q1.csv · 50 rows",
    say: A("I recognized 48 of the 50 companies. Two need you:", [
      "“Acme Hldgs”: is it Acme Holdings Inc., in Denver?",
      "“Blue Harbor”: the bank in Boston, or the studio in Austin?",
    ]),
    got: 3,
  },
  { pre: "Acme Holdings, yes. Blue Harbor Bank.", say: null, got: 4 },
]

export const IDEAS: { icon: "target" | "chart" | "building"; text: string }[] = [
  { icon: "target", text: "Marketing directors at our 50 target accounts" },
  { icon: "chart", text: "Marketing leaders at US software companies" },
  { icon: "building", text: "Brand teams at retailers opening new stores" },
]

function recap(sc: ScenarioKey, none?: boolean): Msg {
  const s = SC[sc]
  const lead =
    none && sc === "full"
      ? "I found 50 software companies of that size in the United States; they are in the plan. I look for the marketing, brand, communications and growth people, "
      : sc === "full"
        ? "All 50 companies are recognized. Here is the plan: I find the marketing, brand, communications and growth people, "
        : "Changed. The plan is now: the marketing, brand, communications and growth people, "
  return A(
    lead +
      s.words +
      ", at your 50 companies in the United States; I expect " +
      s.est +
      ". Then I match each person to a home address. The letter goes home only when we are certain of the address; otherwise it goes to the office."
  )
}

/* ---------- state ---------- */

export type Client = {
  page: "atlas" | "audiences" | "aud"
  q: number
  got: number
  msgs: Msg[]
  think: boolean
  comp: string
  file: string | null
  sc: ScenarioKey
  perm: boolean
  phase: "chat" | "building" | "done"
  tokens: number
  tok0: number
  prog: number
  told: boolean
  none: boolean
}

export type Level = "all" | "d" | "v" | "c"

export type Audience = {
  sc: ScenarioKey
  view: ScenarioKey
  comm: boolean
  rm: Record<string, boolean>
  pick: Record<string, boolean>
  mode: "home" | "both"
  q: string
  lvl: Level
  show: number
  name: string
  tok: number
  think: boolean
  sent: boolean
  tried: boolean
  err: boolean
  undo: string | null
  comp: string
  dock: Msg[]
}

export type Modal = null | "camp" | "camp2" | "tokens"

export type State = { acc: number; modal: Modal; au: Audience | null; c: Client }

export function freshClient(): Client {
  return { page: "atlas", q: 0, got: 0, msgs: [], think: false, comp: "", file: null, sc: "full", perm: false, phase: "chat", tokens: 4820, tok0: 4820, prog: 0, told: false, none: false }
}

export function fresh(): State {
  return { acc: 0, modal: null, au: null, c: freshClient() }
}

/* ---------- the plan beside the conversation ---------- */

export const STEPS = ["Describe", "Find people", "Match homes", "Your audience"]

export function clientPlan(c: Client): [string, string][] {
  const s = SC[c.sc]
  const g = c.got
  return [
    ["Companies", g > 2 ? (c.none ? "50 found · software, 200 to 2,000 people" : "50 · target-accounts-q1.csv") : "…"],
    ["People", g > 0 ? "Marketing, brand, communications, growth" : "…"],
    ["Level", g > 1 ? s.lvl : "…"],
    ["Country", g > 0 ? "United States" : "…"],
    ["Estimate", g > 2 ? s.est : "…"],
    ["Search", g > 3 ? "about " + s.tok + " tokens, 1 per person found" : "…"],
    ["Matching", g > 3 ? "no extra token, in your plan" : "…"],
  ]
}

/* ---------- building: progress of the search and of the matching ---------- */

export type Cell = "h" | "o" | "x"

const ORD: Record<number, Cell[]> = {}

/** One square per person, in a fixed shuffled order, so the grid fills the same way every time. */
export function order(sc: ScenarioKey): Cell[] {
  const s = SC[sc]
  if (ORD[s.n]) return ORD[s.n]
  const a: Cell[] = []
  for (let i = 0; i < s.n; i++) a.push(i < s.home ? "h" : i < s.home + s.out ? "x" : "o")
  let x = 7
  for (let i = a.length - 1; i > 0; i--) {
    x = (x + 0x6d2b79f5) | 0
    let t = Math.imul(x ^ (x >>> 15), 1 | x)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    const j = ((t ^ (t >>> 14)) >>> 0) % (i + 1)
    const tmp = a[i]
    a[i] = a[j]
    a[j] = tmp
  }
  return (ORD[s.n] = a)
}

/** p from 0 to 1: the first 30% finds the people, the rest matches them. */
export function progOf(sc: ScenarioKey, p: number) {
  const s = SC[sc]
  const f = Math.min(1, p / 0.3)
  const m = Math.max(0, (p - 0.3) / 0.7)
  const done = Math.floor(s.n * m)
  const k = order(sc)
  let home = 0
  for (let i = 0; i < done; i++) if (k[i] === "h") home++
  return { co: Math.floor(50 * f), found: Math.floor(s.n * f), done, home, find: f < 1 }
}

export function findTxt(sc: ScenarioKey, p: number) {
  const q = progOf(sc, p)
  return q.co + " of 50 companies · " + q.found + " people found" + (q.find ? "" : " · " + SC[sc].n + " tokens used")
}

export function matchTxt(sc: ScenarioKey, p: number) {
  const q = progOf(sc, p)
  return q.find
    ? "starts when everyone is found"
    : q.done + " of " + SC[sc].n + " people checked · " + q.home + " matched at home so far" + (q.done > 40 ? " (" + Math.round((100 * q.home) / q.done) + "%)" : "")
}

export function tokNow(c: Client) {
  return c.phase === "building" ? c.tok0 - progOf(c.sc, c.prog).found : c.tokens
}

export function num(n: number) {
  return String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ",")
}

/* ---------- the audience ---------- */

const COMM = { n: 74, home: 25 }

export function lvlOf(t: string): Level {
  return /^(CMO)/.test(t) ? "c" : /^VP/.test(t) ? "v" : "d"
}
const isComm = (p: Person) => /Communications/.test(p.t)

function newAud(sc: ScenarioKey): Audience {
  const s = SC[sc]
  return {
    sc, view: sc, comm: false, rm: {}, pick: {}, mode: "both", q: "", lvl: "all", show: 12, name: NAME0, tok: s.n,
    think: false, sent: false, tried: false, err: false, undo: null, comp: "Remove the communications people.",
    dock: [
      A([
        "Your audience is ready and saved in Audiences: " + s.n + " people at 50 companies. " + s.home + " get the letter at home, " + (s.n - s.home - s.out) + " at the office, and " + s.out + " get no letter.",
        "Want to change it? Do it in the list, or tell me.",
      ]),
    ],
  }
}

const inAud = (a: Audience, p: Person) => !a.rm[p.n] && !(a.comm && isComm(p)) && (a.view === "full" || p.vp)

export function counts(a: Audience) {
  const s = SC[a.view]
  let n = s.n
  let home = s.home
  let out = s.out
  if (a.comm && a.view === "full") {
    n -= COMM.n
    home -= COMM.home
  }
  for (const p of PEOPLE) {
    if (a.rm[p.n] && !(a.comm && isComm(p)) && (a.view === "full" || p.vp)) {
      n--
      if (p.d === "h") home--
      if (p.d === "x") out--
    }
  }
  return { n, home, out, off: n - home - out }
}

export function letters(a: Audience) {
  const k = counts(a)
  return a.mode === "home" ? k.home : k.n - k.out
}

export function listOf(a: Audience) {
  const q = a.q.trim().toLowerCase()
  return PEOPLE.filter(
    (p) => inAud(a, p) && (a.lvl === "all" || lvlOf(p.t) === a.lvl) && (!q || (p.n + " " + p.t + " " + p.c + " " + p.l).toLowerCase().indexOf(q) >= 0)
  )
}

function snap(a: Audience) {
  a.undo = JSON.stringify({ view: a.view, comm: a.comm, rm: a.rm })
}

/** Atlas's answer to a change asked in the chat beside the audience. */
function audSay(u: Audience, t: string) {
  const back = /back|undo|everyone/i.test(t)
  const comm = /communication/i.test(t)
  const vp = /\bvps?\b|c-level|cmo/i.test(t)
  const only = /home only|only home/i.test(t)
  let m: string
  if (back) {
    snap(u)
    u.view = u.sc
    u.comm = false
    u.rm = {}
    m = "Everyone is back. "
    u.comp = "Only VPs and C-level."
  } else if (comm) {
    snap(u)
    u.comm = true
    m = "Done: the communications people are out. "
    u.comp = "Only VPs and C-level."
  } else if (vp) {
    snap(u)
    u.view = "vp"
    m = "Done: VPs and C-level only. "
    u.comp = "Put everyone back."
  } else if (only) {
    u.mode = "home"
    m = "Done: letters at home only. "
  } else {
    u.dock.push(A("In this prototype I can remove a function or keep a level: try “Remove the communications people”."))
    u.comp = "Remove the communications people."
    return
  }
  u.show = 12
  const q = counts(u)
  u.dock.push(A(m + q.n + " people: " + q.home + " at home, " + q.off + " at the office, " + q.out + " without a letter. No token used."))
}

export const OLD: [string, number, string][] = [
  ["Q4 prospects · Bay Area", 18240, "Oct 6, 2026"],
  ["Active clients · follow-up", 4512, "Oct 2, 2026"],
  ["Trade shows 2026 · contacts", 2108, "Sep 18, 2026"],
  ["Newsletter subscribers · US", 26930, "Aug 25, 2026"],
]

/* ---------- the strip above the page: where we are, where a jump lands, what comes next ---------- */

export type Jump = "start" | "talk" | "go" | "build" | "aud" | "camp" | "list" | "low" | "self"

export const JUMPS: [Jump, string][] = [
  ["start", "Start"],
  ["talk", "Conversation"],
  ["go", "Final go"],
  ["build", "Loading"],
  ["aud", "Audience"],
  ["camp", "Campaign"],
  ["list", "Audiences list"],
  ["low", "Not enough tokens"],
  ["self", "Our own account"],
]

export function whereOf(st: State): Jump {
  const c = st.c
  const camp = st.modal === "camp" || st.modal === "camp2"
  if (camp) return ACC[st.acc].own ? "self" : "camp"
  if (c.page === "audiences") return "list"
  if (c.page === "aud") return "aud"
  if (c.phase === "building") return "build"
  if (c.perm) return c.tokens < SC[c.sc].tok ? "low" : "go"
  return c.msgs.length ? "talk" : "start"
}

function talkTo(st: State, n: number) {
  const c = st.c
  for (let i = 0; i < n; i++) {
    c.msgs.push(U(TALK[i].pre, TALK[i].file))
    c.got = TALK[i].got
    c.msgs.push(TALK[i].say || recap("full"))
  }
  c.q = n
  c.comp = n < 4 ? TALK[n].pre : ""
  c.file = n < 4 ? TALK[n].file || null : null
  c.perm = n >= 4
}

function started(st: State) {
  const c = st.c
  c.perm = false
  c.phase = "building"
  c.tok0 = c.tokens
  c.msgs.push(
    { k: "done", text: "Allowed · about " + SC[c.sc].tok + " tokens" },
    A("Started. I am finding the people at your 50 companies, then matching each one to a home address. You can leave this page: you will get an email when your audience is ready.")
  )
}

function ready(st: State) {
  const c = st.c
  c.phase = "done"
  c.prog = 1
  c.tokens = c.tok0 - SC[c.sc].n
  st.au = newAud(c.sc)
  if (c.page !== "audiences") c.page = "aud"
}

/** The state a jump lands on. */
export function at(key: Jump, old: State): State {
  const st = fresh()
  const c = st.c
  st.acc = ACC[old.acc].own ? 0 : old.acc
  if (key === "talk") talkTo(st, 3)
  if (key === "go") talkTo(st, 4)
  if (key === "low") {
    c.tokens = 380
    talkTo(st, 4)
  }
  if (key === "build") {
    talkTo(st, 4)
    started(st)
    c.prog = 0.66
  }
  if (key === "aud" || key === "camp" || key === "list") {
    talkTo(st, 4)
    started(st)
    ready(st)
  }
  if (key === "self") {
    st.acc = ACC.length - 1
    talkTo(st, 4)
    started(st)
    ready(st)
  }
  if ((key === "camp" || key === "self") && st.au) {
    st.au.tried = st.au.sent = true
    st.modal = "camp2"
  }
  if (key === "list") c.page = "audiences"
  return st
}

/** What the "Next" button of the strip does: the next natural click, named. */
export function nextOf(st: State): [string, string] | null {
  const c = st.c
  if (st.modal === "camp2") return ["close", "Back to the audience"]
  if (st.modal === "tokens") return ["bought", "Add tokens"]
  if (st.modal) return null
  if (c.page === "aud" && st.au) return st.au.think ? null : !st.au.tried ? ["send:d", "Change it by chat"] : st.au.sent ? ["page:audiences", "See it in Audiences"] : ["camp", "Create the campaign"]
  if (c.page === "audiences") return !st.au ? ["page:atlas", "Open Atlas B2B"] : ["restart", "Start again"]
  if (c.think) return null
  if (c.phase === "building") return ["skip", "Skip the wait"]
  if (c.perm) return c.tokens < SC[c.sc].tok ? ["tokens", "Buy tokens"] : ["allow", "Allow"]
  return ["send:c", "Send the message"]
}

/* ---------- the running prototype ---------- */

export type Host = {
  /** The state changed: draw it. */
  draw: () => void
  toast: (title: string, description?: string) => void
  /** Put the keyboard in a field once the page is drawn: "c" the conversation, "d" the chat beside the audience, "name" the audience's name. */
  focus: (field: "c" | "d" | "name") => void
}

/**
 * The prototype's engine. As in JP's file, the state is one object changed in place and the page
 * is drawn again from it after every action.
 */
export class Atlas {
  st: State = fresh()
  private timers: number[] = []
  private iv: number | null = null
  private host: Host

  constructor(host: Host) {
    this.host = host
  }

  stop() {
    this.timers.forEach((t) => window.clearTimeout(t))
    this.timers = []
    if (this.iv !== null) window.clearInterval(this.iv)
    this.iv = null
  }

  private later(ms: number, f: () => void) {
    this.timers.push(window.setTimeout(f, ms))
  }

  private think(x: { think: boolean }, f: () => void) {
    x.think = true
    this.host.draw()
    this.later(850, () => {
      x.think = false
      f()
      this.host.draw()
    })
  }

  /** The loading advances here: 16 seconds from the go to the audience. */
  private run() {
    if (this.iv !== null) return
    let last = Date.now()
    this.iv = window.setInterval(() => {
      const now = Date.now()
      let dt = (now - last) / 1000
      last = now
      if (dt > 1) dt = 1
      const c = this.st.c
      if (c.phase !== "building") {
        if (this.iv !== null) window.clearInterval(this.iv)
        this.iv = null
        return
      }
      c.prog = Math.min(1, c.prog + dt / 16)
      if (c.prog >= 1) ready(this.st)
      this.host.draw()
    }, 140)
  }

  private renew() {
    const t = this.st.c.phase === "building" ? this.st.c.tok0 : this.st.c.tokens
    this.st.c = freshClient()
    this.st.c.tokens = t
  }

  setComp(k: "c" | "d", v: string) {
    if (k === "c") this.st.c.comp = v
    else if (this.st.au) this.st.au.comp = v
    this.host.draw()
  }

  setSearch(v: string) {
    if (!this.st.au) return
    this.st.au.q = v
    this.st.au.show = 12
    this.host.draw()
  }

  setName(v: string) {
    if (!this.st.au) return
    this.st.au.name = v
    this.host.draw()
  }

  /** A file dropped on the conversation while Atlas waits for the list of accounts. */
  dropFile(name: string) {
    const c = this.st.c
    if (c.phase === "chat" && c.page === "atlas" && c.q === 2 && !c.think) {
      c.file = name
      if (!c.comp) c.comp = TALK[2].pre
      this.host.draw()
    }
  }

  act(action: string) {
    const st = this.st
    const c = st.c
    const i = action.indexOf(":")
    const v = i < 0 ? "" : action.slice(i + 1)
    const a = i > 0 ? action.slice(0, i) : action
    const draw = () => this.host.draw()

    if (a === "out") return this.host.toast("Not part of this prototype", "This is an existing Oppizi page.")
    if (a === "restart") {
      this.stop()
      this.st = fresh()
      return draw()
    }
    if (a === "jump") {
      this.stop()
      this.st = at(v as Jump, st)
      draw()
      if (this.st.c.phase === "building") this.run()
      return
    }
    if (a === "page") {
      if (v === "atlas" && c.phase === "done") {
        this.renew()
        return draw()
      }
      c.page = v as Client["page"]
      return draw()
    }
    if (a === "acc") {
      if (+v === st.acc) return
      if (c.phase === "building") return this.host.toast("Wait for the current audience first")
      st.acc = +v
      st.au = null
      st.modal = null
      this.renew()
      return draw()
    }
    if (a === "nofile") {
      c.file = null
      c.comp = "No list. Software companies, 200 to 2,000 people, in the US."
      this.host.focus("c")
      return draw()
    }
    if (a === "close") {
      st.modal = null
      return draw()
    }
    if (a === "fill") {
      c.comp = v
      this.host.focus("c")
      return draw()
    }
    if (a === "send") return this.send(v as "c" | "d")
    if (a === "deny") {
      c.perm = false
      c.msgs.push({ k: "done", no: true, text: "Denied · no token used" })
      return this.think(c, () => {
        c.msgs.push(A("Nothing started. What should I change?"))
        c.comp = c.sc === "full" ? "Only VPs and C-level." : "Directors and above, as before."
        c.q = 5
      })
    }
    if (a === "allow") {
      started(st)
      c.prog = 0
      draw()
      return this.run()
    }
    if (a === "skip") {
      c.prog = 1
      ready(st)
      return draw()
    }
    if (a === "tokens") {
      st.modal = "tokens"
      return draw()
    }
    if (a === "bought") {
      st.modal = null
      c.tokens += 5000
      draw()
      return this.host.toast("5,000 tokens added", "An example: packs and prices are not decided yet.")
    }
    if (a === "newAtlas") {
      this.renew()
      return draw()
    }

    const u = st.au
    if (!u) return
    if (a === "mode") {
      u.mode = v as Audience["mode"]
      return draw()
    }
    if (a === "more") {
      u.show += 12
      return draw()
    }
    if (a === "lvl") {
      u.lvl = v as Level
      u.show = 12
      return draw()
    }
    if (a === "pick") {
      u.pick[v] = !u.pick[v]
      return draw()
    }
    if (a === "unpick") {
      u.pick = {}
      return draw()
    }
    if (a === "drop") {
      snap(u)
      let nb = 0
      for (const n of Object.keys(u.pick)) {
        if (u.pick[n]) {
          u.rm[n] = true
          nb++
        }
      }
      u.pick = {}
      draw()
      return this.host.toast(nb + (nb > 1 ? " people" : " person") + " removed from the audience")
    }
    if (a === "undo") {
      if (!u.undo) return
      const z = JSON.parse(u.undo)
      u.view = z.view
      u.comm = z.comm
      u.rm = z.rm
      u.undo = null
      return draw()
    }
    if (a === "camp") {
      if (!u.name.trim()) {
        u.err = true
        c.page = "aud"
        this.host.focus("name")
        return draw()
      }
      u.err = false
      u.sent = u.tried = true
      c.page = "aud"
      st.modal = "camp"
      draw()
      return this.later(1500, () => {
        if (st.modal === "camp") {
          st.modal = "camp2"
          draw()
        }
      })
    }
  }

  private send(k: "c" | "d") {
    const st = this.st
    const c = st.c
    if (k === "d") {
      const u = st.au
      if (!u) return
      const t = u.comp.trim()
      if (!t || u.think) return
      u.dock.push(U(t))
      u.comp = ""
      u.tried = true
      this.host.focus("d")
      return this.think(u, () => audSay(u, t))
    }
    let t = c.comp.trim()
    if (c.think || c.perm || c.phase !== "chat") {
      if (c.phase === "building" && t) {
        c.msgs.push(U(t))
        c.comp = ""
        return this.think(c, () => {
          c.msgs.push(A("Noted. I am still building; you can change the audience when it is ready."))
        })
      }
      return
    }
    if (!t && c.file) t = TALK[2].pre
    if (!t && !c.msgs.length) t = TALK[0].pre
    if (!t) return
    const nolist = c.q === 2 && !c.file
    c.msgs.push(U(t, c.file))
    c.comp = ""
    c.file = null
    this.host.focus("c")
    this.think(c, () => {
      if (c.q >= 4) {
        c.sc = /vp|c-level|ceo|cmo/i.test(t) ? "vp" : "full"
        c.msgs.push(recap(c.sc))
        c.perm = true
        return
      }
      if (nolist) {
        c.none = true
        c.got = 4
        c.q = 4
        c.msgs.push(recap("full", true))
        c.perm = true
        return
      }
      const s = TALK[c.q]
      c.got = s.got
      if (t !== s.pre && !c.told && !IDEAS.some((x) => x.text === t)) {
        c.told = true
        c.msgs.push({ k: "n", text: "Prototype: whatever you type, the conversation follows one example." })
      }
      c.msgs.push(s.say || recap("full"))
      c.q++
      if (c.q < 4) {
        c.comp = TALK[c.q].pre
        c.file = TALK[c.q].file || null
      } else c.perm = true
    })
  }
}
