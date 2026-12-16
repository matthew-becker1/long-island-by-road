# Long Island, by road

Long Island's highways drawn as a diagram, in the spirit of a subway map, with a route planner on top.
Type where you're starting and where you're going (a place from the list or a street address) and it
shows the main roads to take. It ignores the last mile on purpose.

- Desktop shows the trip as a horizontal strip: each road's shield centred on its own line, the road's
  name above, the direction under, and one exit chip wherever you change roads.
- Windows 960px wide or narrower (phones, and narrow desktop windows) show the trip north-up: the line turns the way you drive, and labels are placed by rule so they
  never overlap.
- You can steer it: tap a shield to avoid that road, pick a road under "or by way of", tick
  "no parkways", or type it ("Syosset to Montauk via the LIE", "Jones Beach instead of Meadowbrook").

The diagram was designed in Figma and exported once into `src/map.json`. It is a diagram, not a map:
distances and angles are simplified, and mileages are rough estimates from hand-placed junction locations.

## Deploy on Vercel

1. Push this folder to a GitHub repository.
2. In Vercel: **Add New… → Project**, import the repository. No framework preset is needed;
   `vercel.json` already sets the build command (`node build.mjs`) and the output folder (`public`).
3. Optional but polite: in **Settings → Environment Variables**, add `CONTACT_EMAIL` with an address
   OpenStreetMap can reach you at. It goes in the User-Agent of address lookups, as their policy asks.
4. Deploy.

`public/index.html` is committed already built, so the site also works on any static host. Only
address lookup needs the `/api/geocode` function.

## Address lookup

`api/geocode.js` is a small Vercel serverless function. It asks OpenStreetMap's free
[Nominatim](https://nominatim.org/) geocoder, limited to a box around Long Island and eastern Queens,
and caches answers at Vercel's edge for 30 days.

Nominatim's [usage policy](https://operations.osmfoundation.org/policies/nominatim/) allows about one
request per second and requires the OpenStreetMap credit, which the page shows in the lower-right
corner. That is plenty for a personal project. If the site gets real traffic, swap the fetch in
`api/geocode.js` for a keyed service (Geoapify, Mapbox, Google), keeping the same response shape:
`{ lat, lon, label, precision }`.

When the page runs inside Claude as an artifact, it asks Claude to place addresses instead and does not
call `/api/geocode`.

## Editing

```
src/shell.html       page shell and all CSS
src/app.js           rendering, routing, the strip and phone diagrams
src/map.json         the diagram (compact primitives exported from Figma)
src/inst.json        shield and destination-tag positions
src/symbols.svgfrag  shield artwork as SVG symbols
api/geocode.js       address lookup
build.mjs            inlines everything into public/index.html (no dependencies)
```

```
node build.mjs      # rebuild public/index.html
npx vercel dev      # run locally with the /api/geocode function
```

Opening `public/index.html` straight from disk works too, without address lookup.

## Tests

```
npm install
npx playwright install chromium   # first time only
npm test
```

`npm test` builds the page and then runs:

- `tests/geocode.test.mjs`: the geocode function, with the network mocked (hits, misses, rate limits,
  outages).
- `tests/smoke.test.mjs`: serves `public/` locally with a fake geocoder and drives Chromium at desktop
  and phone sizes. It checks that there are no page errors, sample routes draw, avoid / by-way-of / typed
  intent / swap / clear work, address starts get their dot and miles, and misses and outages show a
  message. On phones it checks the diagram fits the screen. It also routes every pair of places on the
  map (about 4,900) through both diagrams. Screenshots are saved to `test-results/`.

## Known limits

- Junction locations and mileages are approximate, so "about N mi" is a rough figure.
- Exit numbers exist only for the east–west roads (LIE, Northern State, Southern State, Sunrise). A
  change between two north–south roads shows a plain ring.
- The diagram is a one-time export of the Figma file. Later Figma edits need a re-export into
  `src/map.json`.
