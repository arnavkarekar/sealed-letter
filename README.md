# A Letter For You

A sealed letter you have to open with your thumb. Drag the wax seal down, it cracks in two, the flap
swings back and the letter rises out of the envelope. Say yes and the page gives you petals and a
countdown; try to say no and the button will not let you.

Built as one page of plain HTML, CSS and JavaScript — no framework, no build step, no dependencies.

---

## The screens

<table>
  <tr>
    <td width="20%"><img src="docs/screenshots/sealed.png" alt="A sealed kraft envelope on a dark desk, addressed by hand, with a red wax seal and a cancelled stamp" /></td>
    <td width="20%"><img src="docs/screenshots/letter.png" alt="The letter risen out of the envelope, flap swung back above it and the pocket in front of its foot" /></td>
    <td width="20%"><img src="docs/screenshots/no.png" alt="The No button shrunk and relabelled Well, while the Yes button has grown and taken a wax seal" /></td>
    <td width="20%"><img src="docs/screenshots/yes.png" alt="The celebration screen: falling petals, a taped polaroid and the plan for the day" /></td>
    <td width="20%"><img src="docs/screenshots/countdown.png" alt="A brass-framed clock of four dials counting days, hours, minutes and seconds, above the plan and an Add to calendar button" /></td>
  </tr>
  <tr>
    <td align="center"><sub><b>1 · Sealed</b><br />drag the seal down</sub></td>
    <td align="center"><sub><b>2 · The letter</b><br />lines bleed in like wet ink</sub></td>
    <td align="center"><sub><b>3 · Refusing</b><br />the No button gives way</sub></td>
    <td align="center"><sub><b>4 · Yes</b><br />petals, and the plan</sub></td>
    <td align="center"><sub><b>5 · The countdown</b><br />live, to the second</sub></td>
  </tr>
</table>

---

## What happens

**Opening.** The seal is a drag handle. Pull it down and the wax splits into two halves that tumble
away, the flap swings back on its hinge, and the letter rises out of the pocket — the sheet stays
*inside* the envelope, with the flap above it and the pocket clipping its foot. Let go before
halfway and the flap settles shut. A plain tap or <kbd>Enter</kbd> opens it too, so nobody gets
stuck.

**Refusing.** The No button runs four behaviours at once, all on tap, none needing a mouse:

| Tap | It becomes | and | meanwhile Yes |
| --- | --- | --- | --- |
| 1 | *Probably not* | jumps, shrinks a step | — |
| 2 | *Ask me later* | jumps, shrinks | gains a double rule |
| 3 | *Well…* | jumps, shrinks | takes a wax seal |
| 4 | *Must I?* | jumps, one last time | — |
| 5 | — | gives up and vanishes | left alone in the middle |

It shrinks to a floor of 44px, so it never becomes impossible to hit, and it is thrown around a band
*underneath* Yes so the two can never overlap. It never says yes on her behalf — it simply runs out
of excuses and goes.

**Saying yes.** Pressed petals and small hearts tumble, settle and come to rest — they do not loop.
The photograph is taped in like a polaroid, with the plan beneath it.

**The countdown.** A brass clock of four dials — days, hours, minutes and seconds — each card
turning on its own tick, every second. Afterwards it reads *Today.* and the plan stays listed. A
button drops the whole evening into Google Calendar, prefilled, and "Read it again" mends the seal
and runs the whole thing from the start.

---

## Notes on the build

**No framework, on purpose.** One page, four states, no data layer, no routing. Everything that
makes the page work — the drag, the cracking seal, the petals, the flip-cards — is direct DOM and
CSS transform work, which a render cycle would only get in the way of.

**Phone first.** Nothing depends on hover. Pointer Events throughout with `setPointerCapture`, so
one code path covers touch, mouse and pen and survives the pointer leaving the element mid-drag. The
seal carries `touch-action: none` or the browser would scroll the page instead of dragging. Every
control is a 44–48px target. Laid out with `svh` and safe-area insets, checked at 320px, 390px and
1440px.

**The date is never typed twice.** The letter's date renders from the viewer's clock, so it reads
correctly whenever it is opened rather than whenever it was written, with a literal date in the
markup as the no-JavaScript fallback. The countdown reads its target from one constant with the UTC
offset spelled out — without that, a phone in another timezone shows the wrong hour — and
recomputes on `visibilitychange`, since mobile browsers freeze timers in backgrounded tabs.

**All CSS, no image files** except the one photograph. The paper grain, foxing spots, deckled edge,
wax, stamp perforations, cancellation mark and brass casing are gradients, `clip-path` and
box-shadows.

**It degrades.** Under `prefers-reduced-motion` everything rests and nothing stays hidden. Without
JavaScript the letter still reads. If the network fails, the celebration still happens — the RSVP
notification is fire-and-forget, wrapped so it can never interrupt the page.

**Accessibility.** Real `<button>` and `<a href>` elements, visible focus rings, `aria-live` on the
countdown with a spoken label, alt text on the photograph, and decorative layers marked
`aria-hidden`.

---

## Running it

No build, no server needed for the page itself:

```sh
open index.html          # macOS
xdg-open index.html      # Linux
```

The RSVP notification will not fire from `file://` — for that, serve it:

```sh
python3 -m http.server 8000
```

## Deploying

Any static host — Netlify, Vercel, GitHub Pages. Drag the folder onto Netlify and it is live.

## Making it yours

| What | Where |
| --- | --- |
| The letter | `index.html`, the `.letter-body` paragraphs |
| The date and times | the `href` on `#to-calendar`, and `TARGET` in `script.js` |
| Where you're going | `.plan-card` and the `.itinerary` list in `index.html` |
| What No says | `NO_WORDS` in `script.js` |
| The photograph | `assets/us.jpg` |
| Colours and type | the `:root` block in `styles.css` |
| Where the RSVP goes | `NOTIFY` in `script.js` |

The RSVP posts to [Formspree](https://formspree.io), which emails you the answer, how she got there
— pressed Yes, or wore the No button down — and a calendar link. The endpoint is a public
client-side URL by design; restrict it to your own domain in the Formspree dashboard if it attracts
spam.

## Structure

```
index.html            four screens, one page
styles.css            the desk, the envelope, the paper, the press buttons
script.js             drag to open, the No button, petals, countdown, RSVP
assets/us.jpg         the photograph
design/               the wireframes and design directions this was built from
docs/screenshots/     the images in this README
```
