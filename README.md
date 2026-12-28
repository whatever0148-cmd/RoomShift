# RoomShift

A lift breaks between lectures. The online timetable still says students have seven minutes. Can the timetable change instead of sending someone on a longer walk?

[Try the planner](https://whatever0148-cmd.github.io/RoomShift/) · [Watch the narrated walkthrough](https://whatever0148-cmd.github.io/RoomShift/demo.html) · [Download MP4](RoomShift.mp4)

![During a lift outage, eight Biology trips take eleven minutes against a seven minute gap.](overview.png)

Open **Find safe swap**. Then choose **Biology + Design**. Both moves help the same eight students, but only one avoids making four others late.

To run offline, download this repository as a ZIP, extract it and open index.html. Run `node test.js` with Node 24 to reproduce the checks.

## Try to break the recommendation

1. Start with eight late trips. Choose **Find safe swap**. Moving Biology to East and Poetry to the Loft restores all eight without making a new group late.
2. Select **Biology + Design** and trace the four step free Design trips. The bigger room makes four new trips late. A planner looking at total delays alone might accept that.
3. Set East capacity to 31 and ask for a safe swap again. None works. At 32 one does.
4. Reset and set the ramp to two minutes. The original route now fits. At three minutes it fails. These are assumptions a campus would need to measure.

## When the rules disagree

Choose **Load counterexample · East 31 seats**. Biology needs 32 seats. Minimizing total late trips picks Biology + Design, cutting late trips from 8 to 4. All four remaining delays are new. The step-free Design trip from Garden changes from 2 minutes to 11 against a 7-minute gap. The safe rule keeps the original rooms. **Trace Biology + Design** shows the affected route.

Both rules enforce seats and bookings, keep the original rooms unless late trips decrease, and break ties in table order. The safe rule also forbids newly late trips.

| Exhaustive grid | Scenarios | Aggregate swaps | Safe swaps | Disagreements |
|---|---:|---:|---:|---:|
| Ramp 6 min | 464 | 179 | 119 | 60 |
| Ramp 2–12 min | 5,104 | 1,998 | 1,326 | 672 |

Each row covers both lift states, gaps of 5–12 minutes and East capacities of 20–48 in unit steps. The second includes the first. In every disagreement the aggregate choice created new delays and no safe swap existed. These counts describe fictional inputs, not real-world frequencies.

## Reproduction and scope

All 120 trips are invented, grouped by origin, destination and stair access. The teaching slots and fixed reservations are described in the interface. The route graph has eight nodes and ten undirected edges. Dijkstra’s algorithm skips unavailable edges. The planner compares all ten pairs of classes with the original allocation, checking seat counts, booking intervals, trips restored and trips newly late. The first feasible maximum in table order wins. Safe means only that these checks passed.

Manual check for the seven minute gap. Gate to Quad takes 2, then Hall takes 2 and the stairs 1. The lift normally takes 2 instead of the stairs. During the outage the step free trip uses Quad to East for 3 and the ramp for 6, giving 2 + 3 + 6 = 11. Gate to East takes 5. Poetry from Quad to Loft needs 2 + 1 = 3. Design from Garden to Loft without stairs would need 2 + 3 + 6 = 11.

The tests independently recount late trips for each feasible pair and check disconnected routes. These are software tests, not a campus trial. The model checks incoming trips for one teaching block only. It cannot certify building access, individual travel time, equipment needs or subsequent schedules. Consult students and campus staff before using any real plan.

## Development

Cosmo Hacks 2026, College+. AI assistance from OpenAI Codex included design, implementation, test generation, review, documentation and video preparation. No model runs in the product. JavaScript, HTML and SVG run locally. The captioned demo uses 16 computed views from the same engine and SVG renderer as the app, rendered with resvg and encoded with FFmpeg. It is a scripted walkthrough. No third party maps or student records.

Narration uses Google text to speech. Music is [A Path Which leads to somewhere](https://opengameart.org/node/128999) by Centurion_of_war, CC0. The focus highlights are presentation overlays. The numbers and routes come from the planner.
