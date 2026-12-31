# 3D Building Viewer: reusable template

Use this to build the same kind of interactive 3D viewer for any building.

**How to use it**
1. Copy this file and fill in **Part 1**. Leave a line blank if you don't know it; never guess.
2. Put the drawings in one folder.
3. Give both to Claude Code with this message:

> Build a 3D building viewer from the drawings in this folder. Follow 3D-BUILDING-TEMPLATE.md. Use only the facts in Part 1 and the drawings. List anything missing or contradictory before you start.

Parts 2 to 9 are the same for every building.

---

## Part 1. Fill in for each building

### Project
| Item | Your answer |
|---|---|
| Building name | [ ] |
| Place shown under the name | [ ] |
| Type (house, flats, shops, hotel, office, hospital, mixed) | [ ] |
| Map position (latitude, longitude) and which point of the plot it marks | [ ] |
| Which side faces the road | [ ] |
| Name of the left, right and rear sides (for the menu) | [ ] |
| Local style for finishes and furniture | [ ] |

### Drawings
| Drawing | File | Have it? |
|---|---|---|
| Floor plan of every floor, with dimensions | [ ] | [ ] |
| Site plan with boundary, gates and north arrow | [ ] | [ ] |
| Sections, with floor heights | [ ] | [ ] |
| Elevations (all sides) | [ ] | [ ] |
| Area statement or project report | [ ] | [ ] |

CAD files or PDFs exported from CAD work best. Scans and photos need more checking.

### Floors (one row each, lowest first)
| Button (B, G, 1, 2 … T) | Name | Use | Floor-to-floor height | Area | Main rooms |
|---|---|---|---|---|---|
| [ ] | [ ] | [ ] | [ ] | [ ] | [ ] |

### Company and contact
| Item | Your answer |
|---|---|
| Company name, website, logo (light version for a dark screen) | [ ] |
| Four short selling points, from the company's own material | [ ] |
| WhatsApp number, phone number | [ ] |
| Ready-typed WhatsApp message | [ ] |

### Highlights (up to 8, each provable from the drawings)
| Highlight | Short detail | Floor it opens |
|---|---|---|
| [ ] | [ ] | [ ] |

### Returns calculator
| Item | Your answer |
|---|---|
| Real price, yearly rent %, yearly growth % | [ ] |
| Who approved these figures | [ ] |

If left blank, the calculator uses figures clearly marked as examples.

### Permissions
| Question | Your answer |
|---|---|
| May the drawings and design be public? | [ ] |
| Where will it be published? | [ ] |
| Are free downloads (models, map data) allowed? | [ ] |

---

## Part 2. Screen layout

| Place | What is there |
|---|---|
| Top left | Building name and place |
| Under the name | **Highlights**, **Returns**, **Street View** |
| Top right | **WhatsApp**, **Phone** (icons only on a phone; words and number on a computer) |
| Right edge | Floor buttons: All, then top floor down to basement |
| Bottom left | Name of what is shown, its area, and "Engineering details" when a floor is open |
| Bottom | Main menu in **one row** that scrolls sideways (finger, mouse wheel or arrows) |
| Very bottom | Map and data credits |

Rules: touch targets about 44 px where space allows; nothing may cover another control; check a phone upright, a phone sideways and a computer. The floor buttons are fairly tall, so on low screens the contact buttons move beside them.

**Colours and type (change to suit the building):** dark brown panels `#1a1511`, warm gold accent `#e3b878`, cream text `#f6efe4`, serif for titles, system sans-serif for the rest.

## Part 3. Menu and features

### Main menu, in order
| Button | What it does |
|---|---|
| Walk inside | Walk at eye level (1.62 m). Drag to look; W A S D, arrow keys or on-screen buttons to move. Walls, columns and furniture stop you |
| Tour | Automatic camera tour with named stops, a progress bar and a Stop button |
| Open roof | One floor with everything above removed, so the rooms show |
| Evening | Switches between day and evening light |
| Sky view | Default angled view from above |
| 3D plan | True isometric view, no perspective; settles on the nearest corner |
| Surroundings | Wider view with the neighbourhood |
| Road front, Right side, Rear, Left side | Straight-on views. Name the sides after what is there |
| Top | Straight down |
| Cut view | Cuts the building open, with a slider and a 90° turn |
| Floors apart | Separates the floors, with a spacing slider |
| 4 views | Top, front, side and 3D together |

Use everyday words. Avoid "Dollhouse", "Isometric", "Exploded" and "Section".

### Other features
| Feature | Details |
|---|---|
| Opening | Loading screen, then about 2.6 s of the building at sunset, then the menu |
| Floor opening | Floors above rise and fade away in 1.25 s; closing brings them back |
| Room markers | Tap a marker to look all around that room in a 360° picture |
| Engineering details | Area, heights, room sizes, doors, windows, stairs, lifts, structure, and points to check with the architect |
| Highlights | Each line opens the floor it talks about |
| Returns | Chart of property value and rent over 10 years, three sliders, a table and a "not a promise" note |
| Street View | Opens Google Street View in a new tab, turned towards the plot. Check first that Google has a picture there |
| Finger hint | On phones for about 2.5 s: one finger rotates, two fingers move |
| Speed panel | Only when the address ends in `?speed`; for testing real phones |
| Keyboard | Escape closes the open panel; every control can be reached by keyboard |

### Loading screen
- Built into the first page file, logo included, so it appears at once.
- Logo at the top, one highlight at a time for **2 seconds each**, repeating.
- The bar and its text follow the **real** loading steps and fill only when ready.
- After 9 seconds: "Still working. The first visit takes longer."
- The building opens the moment it is ready; it never waits for the highlights.
- Each visit starts with the next highlight.

## Part 4. Views and camera angles

Turn is measured from the road front towards the right side. Tilt is the height above level.

| View | Turn | Tilt | Direction (right, up, towards road) |
|---|---|---|---|
| End of the opening | 38° | 9° | 0.78, 0.20, 1.00 |
| Sky view | 38° | 28° | 0.72, 0.62, 0.92 |
| Sky view, floor open | 32° | 53° | 0.50, 1.25, 0.80 |
| 3D plan | 45° | 35.3° | 1, 1, 1 (parallel camera) |
| Surroundings | 25° | 31° | 0.42, 0.62, 0.92 |
| Road front | 0° | 2° | 0, 0.04, 1 |
| Right side | 90° | 2° | 1, 0.04, 0 |
| Rear | 180° | 2° | 0, 0.04, -1 |
| Left side | 270° | 2° | -1, 0.04, 0 |
| Top | – | 90° | 0, 1, 0 |

| Camera setting | Value |
|---|---|
| Field of view, outside | 38° |
| Field of view, walking | 68° |
| Field of view, tour | 62° wide screen, 80° upright phone |
| 360° room picture | Starts at 78°, zooms 45° to 95° |
| Move between views | 1.15 s, slow start and end |
| Lowest viewing angle | A little below level (99° from straight up) |
| Distance | Worked out from the building's size so it always fits, with room left for the menus |

People who ask their device for reduced motion get instant changes instead.

## Part 5. Technology

| Job | Tool | Version used |
|---|---|---|
| 3D drawing | three.js | 0.188 |
| 3D inside React | React Three Fiber, Drei | 9, 10 |
| Screen and menus | React, TypeScript | 19, 7 |
| Styling | Tailwind CSS | 4 |
| Shared state | Zustand | 5 |
| Build and local server | Vite | 8 |
| Light-traced room pictures | three-gpu-pathtracer, three-mesh-bvh | 0.0.31, 0.10 |
| Picture and data tools | Node.js, with Chrome or Edge in the background | 24 |

The result is a plain folder of files. It needs no database or server program, only ordinary web hosting.

### Project structure
| Part | Contents |
|---|---|
| `src/building.json` | All measured geometry, in metres. **The main file that changes per building** |
| `src/details.js` | Engineering facts per floor |
| `src/model.js` | Turns the measurements into walls, slabs, columns, windows, stairs, roofs |
| `src/materials.js` | All surfaces |
| `src/parts.js`, `spaces.js`, `rooms.js`, `interior.js` | Furniture pieces, furnished floors, and a simple version for far views |
| `src/entrance.js`, `cars.js`, `trees.js`, `surroundings.js` | Outside |
| `src/tour.js` | Tour stops |
| `src/app/` | Cameras, drawing, walking, opening, floor lifting |
| `src/app/ui/` | Menus, panels, buttons |
| `tools/` | Light, room pictures, trees, map data and checks |

### What `building.json` holds
- `levels`: height of every floor, and the top.
- `floors`: for each one `name, level, height, clear, area, sqft, walls, cols, slab, win, doors, shades, labels, stairs`.
- `roofs`: main roof, stair and lift core, canopy.
- `site`: plot boundary, ground, paving, fence, ramp.

Plan directions: x runs along the road, y runs away from it, all in metres. Keep this the same everywhere.

### Commands
| Command | Purpose |
|---|---|
| `npm run dev` | Work on it |
| `npm run typecheck`, `npm run check` | Find code mistakes; find furniture inside walls or columns |
| `node tools/bake.mjs <floor>` | Recalculate indoor light after moving furniture |
| `npm run rooms` | Remake 360° room pictures |
| `npm run trees` | Remake tree and ground pictures |
| `npm run build`, `npm run share` | Make the final version; open it to the local network |

## Part 6. Realism

- **Indoors:** scanned furniture and materials with a free licence, plus local pieces modelled for the project. Light is calculated in advance, for day and evening.
- **Entrance:** paving, porch, gates, planting, signs and access ramps. If they are not in the drawings, say they are a proposal.
- **Neighbourhood:** real roads and buildings from OpenStreetMap, more outlines from Google Open Buildings, tree positions from Meta/WRI canopy data. Heights are estimates and are labelled so. Do not label private houses. Do not copy Google Maps imagery.
- **Trees:** real shapes near the building; further away, one picture per tree that turns to face the viewer; one ground picture seen from the air.
- **Cars:** local models, no maker's badges, blank number plates.

## Part 7. Resolution

| Item | Computer | Phone |
|---|---|---|
| Screen sharpness (pixel ratio) | Up to 2 | Up to 1.6 |
| If the device is slow | 1, then 0.8, then 0.65 while moving; sharp again at rest | Steps down once to 1.25, 1 or 0.8 and stays there |
| Shadow detail | 4096 | 2048 |
| Surface colour pictures | 1024 × 1024 | 1024 × 1024 |
| Surface bump and shine pictures | 1024 × 1024 | 512 × 512 |
| Tree and ground pictures | 1024 to 2048 | Same |
| 360° room pictures, per side (6 sides) | 768, or 1024 for sharper | Same |
| Real-shaped trees within | 100 m | 62 m |
| Corner shading | On | Off |
| Evening entrance lamps | All | 3 |

**Memory for an open 360° room:** 14 MB at 768, 24 MB at 1024, 54 MB at 1536. Only one room is open at a time, so 1024 is safe. Keep surfaces at 1024: 2048 takes four times the memory and can freeze phones.

## Part 8. Speed plan

**What downloads when**
| When | What |
|---|---|
| At the start | Outside, entrance, trees |
| When a floor is opened | That floor's furniture and light |
| When a room marker is tapped | That room's six pictures |
| In the background, computers only | Other floors, one at a time, pausing while the view moves |

**Rules that prevent freezing and flicker**
1. Draw only when something changes.
2. Do all heavy preparation (surfaces, shapes, first pictures) behind the loading screen, never during the first touch.
3. Merge everything that shares a material, so there are fewer pieces to draw.
4. Keep three levels of detail: full, 1 mm simplified, and 8 mm for far away (20 mm on phones).
5. Build and simplify furniture in background workers.
6. Load each surface picture once and share it; unpack it off the main thread.
7. Never change the canvas size while a phone is moving; that causes blinking.
8. Recalculate shadows only when something that casts one changes.
9. Do not attach click handlers to 3D objects; find what was tapped with one ray.
10. Give touching surfaces a fixed drawing order, so they don't flicker.

**Targets**
| Measure | Target |
|---|---|
| Loading screen visible | Under 0.5 s |
| Longest stop while moving | Under 0.1 s |
| One picture on an ordinary computer | About 16 ms |

These are goals. Test on a real phone with `?speed`; a computer pretending to be a phone is not proof.

## Part 9. Order of work and final checks

| Step | Work | Show the owner before going on |
|---|---|---|
| 1 | Read the drawings; list missing or conflicting sizes | Yes |
| 2 | Measured model of all floors, roofs and site | Yes |
| 3 | Views, floor buttons, cut, floors apart, 4 views | |
| 4 | Furniture, walking, overlap check | Yes |
| 5 | Light, evening, 360° room pictures, tour | |
| 6 | Entrance, neighbourhood, trees, cars | Yes |
| 7 | Loading screen, contact, highlights, returns, Street View | Yes |
| 8 | Phone tuning and testing | Yes |
| 9 | Publish | Only when asked |

**Before calling it finished**
- [ ] Every size matches a drawing; conflicts are listed for the architect
- [ ] Every highlight can be proved; nothing is invented
- [ ] Prices and returns are real and approved, or clearly marked as examples
- [ ] Type check, overlap check and build pass; no page errors
- [ ] Every button tried on a phone upright, a phone sideways and a computer
- [ ] WhatsApp, phone and Street View links tried on a real phone
- [ ] Speed measured on a real phone
- [ ] Map, model and data credits on screen
- [ ] The owner agreed before anything was made public
