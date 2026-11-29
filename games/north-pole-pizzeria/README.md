# North Pole Cookie Co. — Workshop V1
Replaces the legacy pizza game in the existing Elflympics event slot (internal key north-pole-pizzeria). 
- Three minutes, fixed recipe sequence, higher score wins. No difficulty, upgrades, money or carry-over.
- Choose and press a cutter into dough; bake to the displayed golden zone; drag to spread the requested frosting; brush rainbow sprinkles and tap the specified quantities of sweets.
- Up to 100 points per cookie: shape 20, bake 25, frosting 25, decorations 30. Rejected orders earn zero (wrong shape, inadequate baking, inadequate frosting, or quality below 75). Only served cookies count.
- Practice and preview are isolated. Workshop only; official score validation and browser/device QA are required before live approval.
- Run `node --test engine.test.mjs` from this folder. Browser smoke expects a local server rooted at games on port 8787 and playwright-core plus Chromium.
