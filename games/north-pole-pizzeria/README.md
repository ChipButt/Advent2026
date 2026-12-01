# North Pole Cookie Co. — Workshop V13
- Three minutes; balanced random recipe streams; higher score wins. Only served cookies count.
- Each served cookie earns the sum of shape 5, bake 25, frosting 25, sprinkles 25 and sweets 20. No rejection or additional score curve.
- All five components are independent. Requested sprinkles earn graduated coverage marks; unrequested sprinkles reduce the sprinkle mark proportionally. Sweet-count mistakes cost 4 marks each.
- Bake, frosting, and sprinkle marks retain hundredths; the receipt total, round score and accuracy are based directly on those marks. Gummy bears retain their high-contrast outline.
- Coverage measured over intended rounded icing region; visible bare crust not penalised.
- Practice and preview isolated. Workshop only; official score validation and browser/device QA required before live approval.
- Run node --test engine.test.mjs. Browser smoke expects local server rooted at games on port 8787 and playwright-core plus Chromium.

- Each completed order leaves a paper receipt on the counter, newest on top; displays points, accuracy, component marks and constructive improvement feedback. Up to five visible paper layers, all order results remain in the round totals.

- Practice and Workshop event previews use a fresh random seed each round, shuffling a balanced bag of 12 workload templates and randomising frosting colours and sweet types. Avoids repeating the previous practice/preview opening ticket in the same browser session. Official attempts share a separate deterministic seed to keep difficulty fair. The how-to demo retains its narrated star recipe. The official seed is client-side for now; server-issued sequence validation is still needed before competitive release.

- V11: green oven band earns nearly full baking points, amber is the near-target timing range, and red indicates severe bake errors (V12 widens amber). Polygon-edge icing mask prevents concave-shape leaks. Local procedural fan and icing audio, customer portraits restored on portrait screens.
