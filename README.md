# Atlas B2B prototype

A clickable prototype of **Atlas B2B** in Oppizi OS: a client describes the people they want to
reach in a conversation, approves the tokens, watches the audience being built, then adjusts it
in Audiences and hands it to the Campaign Builder.

It is a design prototype, not production code: there is no backend and every name, company and
figure is invented. The flow, the wording and the numbers are JP's playable prototype of
3 Dec 2026 ("Atlas B2B · playable"), client side only, rebuilt with the components and tokens
of the Oppizi Component Library and the Tabler icons the library uses.

## Run it

You need Node.js 20 or newer.

```bash
npm install
```

```bash
npm run dev
```

Then open the address the terminal prints (usually http://localhost:5173).

## What to try

- **The strip at the top** is not part of the product. It jumps to each of the nine states,
  starts again, and its red button does the next natural click, so the whole story can be
  played by pressing it again and again.
- **Start**: type anything, pick one of the three ideas, or press Enter on the empty field.
  Whatever is typed, the conversation follows one example; a note says so the first time.
- **Conversation**: each answer is typed in advance; Enter sends it. On the third question a
  CSV is attached: "I have no list" takes the other branch, where Atlas finds the companies.
  A real file can also be dropped on the conversation at that point.
- **Final go**: Deny, then send "Only VPs and C-level." to get the smaller audience (258 people,
  about 260 tokens). Allow starts the build.
- **Loading**: 16 seconds. The token balance in the header goes down while people are found,
  then one square per person fills in. "Audiences" in the sidebar shows the audience in
  progress. "Skip the wait" in the strip ends it.
- **Audience**: rename it, choose where letters go, filter by level, search, tick people and
  remove them, undo. In the chat beside it, try "Remove the communications people.", "Only VPs
  and C-level.", "Put everyone back." or "Home only".
- **Create campaign**: with an empty name the name field is marked and takes the keyboard.
- **Not enough tokens**: the go card offers to buy tokens; the tokens dialog adds 5,000.
- **Account** (header): "Oppizi · our own account" shows tokens at cost and no invoice.
- **Moon icon** (header) switches between light and dark mode.

## What comes from JP's prototype and what the library changed

| Part | Status |
| --- | --- |
| Flow, states, sentences, people, figures, timings | JP's, unchanged. The rules are ported one for one in `src/lib/atlas.ts` |
| Ops side | Removed. JP's file also had "Ops in OS" (live log, sources, budget cap, deliver). With it went the Client/Ops switch, the "See the ops side" step (the strip now ends on "Start again") and the audience "built for you by Oppizi", which only exists after ops delivers |
| Name | "Client in Core" in JP's file is "Client in OS" here |
| Font, icons, colours | Inter, Tabler icons and the library's tokens, in place of Figtree, JP's own icons and his navy and red. Where JP used navy as a strong neutral (a done step, a matched square) this uses surface/foreground |
| Text sizes | The library's scale. Chat text is 14px (the Bubble's size) where JP has 16px; the heaviest weight is semibold where JP has 800 |
| Sidebar | The Oppizi OS sidebar as drawn in the "Oppizi Sidebar" frame of the Organizations and Teams Figma file: its sections, items, Tabler icons, the two expandable groups (Direct Mail, Flyering) and Settings in a footer of its own. JP's sidebar had the same sections with other icons and no sub-items under the channels. One addition: "Atlas B2B" is a Sub-item under "Audiences", where JP puts it, drawn as the library draws a sub-item (text only, 36px in, grey when current). In Figma "Audiences" is a plain item, and an expandable item is never a page itself; here it is both, so it keeps the plain item's selected fill and always shows its sub-item |
| Header | The library's Oppizi Header. The token balance is added as an Outline button, size sm: the library's header has no balance. The account switcher is the header's organization switcher, with JP's flag in place of the monogram and the name in normal case instead of capitals. The avatar shows initials |
| Start screen | JP's layout. The field with its footer is not a library component (Input Group has no multi-line variant with a footer): it is built from the Input's tokens. JP's "Enter" hint and his "Nothing runs or spends until you confirm." note under the field are removed. The three ideas are Item (Outline) with Item Media (Brand), under a labelled Separator, "Or start from an example", which JP's screen does not have; they carry shadow/sm, the field's shadow, and rise to shadow/md on hover, as JP's cards lift, where the library's Item fills with neutral/accent. The animated bird is JP's, in the library's primary token, on a tile with the Oppizi AI ring and gradient |
| Conversation | The library's Bubble: Muted, Align=End for the client's messages (the library suggests Default, the primary fill, for a person's own messages; grey is JP's choice and ours); Ghost, plain text, for Atlas. "Allowed" and "Denied" are Markers. The CSV is an Attachment, size Xs. The thread has the Message Scroller's 24px between rows. Hovering a message shows when it was sent ("2 minutes ago") under it, which JP's thread does not have. JP's messages have the same split, at 16px |
| Reply field | The Input's shell (36px, 8px radius). As in JP's, it has no send button: Enter sends |
| Go card | Card, size Sm, with Outline and Default buttons |
| Plan and steps | Built from tokens; the library has no stepper. The panel has two titled sections, "Steps" (four linked dots) and then "Plan", where JP has one "PLAN" title above the plan with the untitled steps under it; a plan row with an answer is in medium weight, one still waiting is grey. A done step is filled with surface/foreground, the current one with action/primary (JP outlines it) |
| Grid of squares while loading | Not a library component; built from tokens. Home is surface/foreground, office interaction/ring, no letter an outline, in progress an outline in action/primary |
| Audiences list | The real Audiences page, as drawn in the ["Audiences page" frame](https://www.figma.com/design/HHWa5l94hEbdBWv1GSEsq1/Oppizi-Platform-Redesign?node-id=5816-83968) of the Oppizi Platform Redesign file and built in oppizi-platform-next (`app/dashboard/[clientId]/audience`): the page header, the "Need to buy an audience list?" Item, and the "Your audiences" Card with its split button, search, source filter, bulk actions and table (Name, Source, Recipients, Updated at, Creation date, Actions). JP's list was a plain table with text links. Atlas B2B adds three things to the real page: a "Build with Atlas B2B" button in the style of the header's "Ask AI Assistant" button to the left of the split button (and the same entry in its menu), "Atlas B2B" as a source, and the audience's own row, there from the moment it starts building (a "Processing" badge with JP's percentage). The other rows are JP's four CSV audiences; what they open is outside the prototype |
| Audience page | Breadcrumb, Radio Group (Type=Box) for where letters go, Toggle Group for the level, Input Group for the search, Checkbox and Table. JP's level filter was a row of chips |
| Table | The library's: 40px header on neutral/muted, 52px rows, 8px between cells; the first and last cells keep 16px from the border, as the library's own tables do. The library has no selected row: a ticked row keeps the hover fill |
| "Letter goes to" | Home is Badge Success/Subtle and Office is Badge Outline. JP's Home was a solid navy pill, and the library has no neutral solid badge: Secondary was tried and read the same as Outline |
| Links in sentences and table cells | The library's underlined-md text style ("Open", "Show more", "Undo the last change") |
| Dialogs | The library's Dialog, 540 wide, with Progress while the Campaign Builder "opens". They do not block the strip, so the presenter can keep going |
| Toasts | The library's Sonner, top right, with a title and a line under it. JP's were one dark line at the bottom |
| The strip | JP's, restyled with the library's dark tokens (it stays dark in light mode) |
| Dark mode | Added; it comes from the tokens. JP's file has no dark mode |

## Where things are

- `src/lib/atlas.ts`: every person, sentence and figure, the rules, and the engine that runs
  the conversation and the loading.
- `src/App.tsx`: the page and which screen shows.
- `src/components/atlas/`: the start screen, the conversation, the plan and loading panels,
  the go card, the audience page, the audiences list and the dialogs.
- `src/components/shell/`: sidebar and header.
- `src/components/ui/`: the library's components, styled from the Figma file.
- `src/components/prototype-strip.tsx`: the strip at the top.
- `src/oppizi-tokens.css`: the Oppizi design tokens, copied unchanged from the component library.
