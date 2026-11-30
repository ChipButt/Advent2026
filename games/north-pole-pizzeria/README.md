# North Pole Cookie Co. — Workshop V6
- Three minutes; balanced random recipe streams; higher score wins. Only served cookies count.
- Quality out of 100: shape 20, bake 25, correct frosting 25, sprinkles 10, sweets 20. Perfect bake ±0.30s, 98% correct icing, 90% sprinkles if ordered, exact sweet counts, no extras.
- Rejection: wrong shape, bake below 15/25, correct frosting below 85%, wrong icing above 5%, requested sprinkles below 65%, unrequested sprinkles above 10%, or quality below 82%.
- Accepted points = floor(quality³ / 10,000). Four 90% cookies (288) lose to three perfect ones (300).
- Coverage measured over intended rounded icing region; visible bare crust not penalised.
- Practice and preview isolated. Workshop only; official score validation and browser/device QA required before live approval.
- Run node --test engine.test.mjs. Browser smoke expects local server rooted at games on port 8787 and playwright-core plus Chromium.

- Each completed order leaves a paper receipt on the counter, newest on top; displays points, accuracy, component marks and rejection/improvement feedback. Up to five visible paper layers, all order results remain in the round totals.

- Practice and Workshop event previews use a fresh random seed each round, shuffling a balanced bag of 12 workload templates and randomising frosting colours and sweet types. Avoids repeating the previous practice/preview opening ticket in the same browser session. Official attempts share a separate deterministic seed to keep difficulty fair. The how-to demo retains its narrated star recipe. The official seed is client-side for now; server-issued sequence validation is still needed before competitive release.

- V11: exact green oven band earns 25/25, amber is the accepted timing range, and red fails bake quality. Polygon-edge icing mask prevents concave-shape leaks. Local procedural fan and icing audio, customer portraits restored on portrait screens.
