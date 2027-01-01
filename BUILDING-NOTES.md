# 3 BHK Duplex House: notes for this building

## Run it
- Work on it: `npm run dev`
- Make the final version: `npm run build` (the finished website is the `dist` folder)
- Show it on the local network: `npm run share`

## What to change, and where
| Change | File |
|---|---|
| Name, phone, WhatsApp, Instagram, map location, message, Street View position, highlights, promises (shield button), materials (bricks button) | `src/project.ts` (the loading screen text is in `index.html`) |
| Wall, door, window and room sizes; floor heights | `tools/plan-feet.mjs`, then `npm run measure` |
| Furniture | `src/rooms.js`, then `npm run check` |
| Tour | `src/tour.js` |
| Points for the architect | `src/details.js` |

## From the drawings
Walls, columns, doors, windows, both staircases, rooms, sitout, garden, and where the furniture stands. Written dimensions are used first; anything without one is scaled from the picture.

## Assumed, because the drawings do not show it
- Floor to floor 10'6" (this makes the 21 drawn risers 6" each); ground floor 1'6" above the ground; doors 7' high; parapet 3'
- The sitout side is the road front; the outside staircase from the balcony goes up to the roof
- Plot 36'6" × 66' (the owner confirmed on 30 December 2026 that this fits) with a compound wall (`plot` and `compound` in `tools/plan-feet.mjs`): 4'4" dark stone wall in front, 5'6" plain walls on the other sides, one 16' entrance with two sliding gates (wood on the left, black bars on the right). The 10' × 17' car parking (`parking`) is behind the bar gate; the car is an own model in the style of a Mahindra Thar (`car` in `src/parts.js`)
- Added on request, not in the drawings: car parking, a door from the first floor master bedroom to the rear terrace (its window is shortened), and a door from the passage to the balcony in place of the window
- Bamboo car shed (`shed` in `src/structure.js`, `carShed` in `src/model.js`): ribbed red sheet roof, creeper screen, charging point; added on request. Solar panels and rainwater barrel were removed on request
- Top terrace (added on request): 1000 litre water tank on a 1.5 m stand in the rear right corner, 200 litre solar water heater beside it (`src/roof.js`; places are `roofPlaces` in `src/rooms.js`). Sizes are assumed. The plans have no north arrow: on site the heater must face south, and the stand must be checked by the structural engineer
- Garden (`beds` in `src/structure.js`, `planting` in `src/model.js`): lawn, kerbed planting beds inside and outside the stone wall, creepers, coconut palms, grey pavers. The front compound follows a Kerala house photo the owner chose; the design is original and no photo is used
- Front elevation (`frontage` in `src/model.js`, `FRAME` in `src/structure.js`): white balcony frame, timber and charcoal panels, glass railings. Follows the style of a villa on the Instagram page ameer_construction that the owner chose; the design is original and no photo is used
- All colours and materials, sunshades, railings, planting, road and trees

## Interior style
The rooms follow the look of the Maram interiors by ThinkBrick (thinkbrick.in/maram) that the owner chose: dark marble with pale veins, grey-blue kitchen units, cream and white doors with long black handles, black glass, black wall with cream fins, dark ceiling border, grey-blue bedroom panels with leather headboards, pale polished floors. All pieces are original models; none of their photos are used.

## Erode pieces
Added on request (`src/erode.js`, cloth patterns in `src/materials.js`): Bhavani style jamakkalam in the living room, a bronze Kangayam bull on the TV unit, Chennimalai style handloom spreads in the three bedrooms, turmeric jars and dried turmeric in the kitchen, two kuthuvilakku (one with a fresh turmeric plant) and a kolam in the pooja, a kolam and a brass uruli in the sitout. Patterns and shapes are original drawings inspired by the local crafts, not copies of a maker's design.

Indoor plants (`src/plants.js`): rubber plant (living), areca palm (sitout, balcony), monstera (passage), snake plant (terrace), herbs and pothos in small pots. The kind is the last item of each `plant` line in `src/rooms.js`.

## Dining and kitchen
`src/kitchen.js` holds the dining chairs, bar stools, table setting, fruit bowl, gas hob, chimney, sunken steel sink, dish rack, mixer grinder, microwave, kettle, spice box, jars, ladles and sockets. No brand names are shown. Cupboards themselves are `counter` and `uppers` in `src/parts.js`; colours are under "dining and kitchen" in `src/materials.js`.

## Drawings and handloom
Four drawings are painted in code in `src/art.js` (artist's impressions, not exact views). Their place and size are the `pictures` list in `src/rooms.js`: paddy fields in the front bedroom; Bhavani Kooduthurai, Kodiveri Falls and Sathyamangalam Hills up the stair wall. The frame and the small wooden handloom in the upstairs passage are in `src/loom.js`.

## Night lights view
The site opens on this view, seen from above (`src/app/Scene.tsx`). Pressing Night lights again changes between the view from above and the house front (`high` in `src/app/Stage.ts`). Added on request from a reference picture: the house front at dusk (`src/night.js`). Black up-and-down wall lights and light strips under the step edges are part of the model; the glow is painted on see-through cards shown only in this view. `nightLamps` lists the few real lamps; a phone uses the first three. Light positions are a proposal, not on the plans.

## Tapping a room
A tapped room opens in the live 3D view (same as Walk inside) and the visitor can walk on from there (`roomPictures: false` in `src/project.ts`). The made pictures described below are switched off at the owner's request; the last set, from before the Erode pieces and new plants, is kept in `tools/photo/old-pictures`.

## Room pictures (photo view, switched off)
A room marker opens a 360° picture of that room, by day and in the evening, from `public/rooms`. The pictures are worked out by following real light paths through this model, so they must be made again after a change to walls, furniture or colours. The walk, the tour and all outside views are live 3D and change at once. Each picture is saved in three sizes: 8192 wide for computers, `-m` 6144 for phones with about 6 GB of memory or more, `-s` 4096 for other phones and iPhones (`src/app/photo.ts` chooses). In the walk and the room pictures, a full-sharpness still picture is laid over the view when nothing moves (`sharpen` in `src/app/Stage.ts`).
1. `node tools/photo/receive.mjs work/scene` and, with `npm run dev -- --port 5199` open in a browser, run `await __export()` in the browser console
2. `powershell -ExecutionPolicy Bypass -File tools/photo/render-all.ps1 -Work work` (needs Java 21; plug the laptop in, it is slow on battery). It carries on where it stopped; to start afresh, use a new work folder

## Not included yet
- Street View: needs the exact map position in `src/project.ts`
- Real neighbourhood from map data: needs the same position

## WhatsApp link preview
`public/share/preview.jpg` (1200 × 630, made from the Night lights front view) and the house logo files beside it. The tags are in `index.html`; `vite.config.ts` puts the full web address in front of the picture, from Vercel or from `SITE_URL`. The logo is a simple drawn house, to be replaced if the business has its own. WhatsApp keeps old previews for a while.
