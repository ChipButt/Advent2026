# North Pole Cookie Co. — Workshop V6
- Three minutes; balanced random recipe streams; higher score wins. Only served cookies count.
- Quality out of 100: shape 20, bake 25, correct frosting 25, sprinkles 10, sweets 20. Perfect bake ±0.30s, 98% correct icing, 85% sprinkles if ordered, exact sweet counts, no extras.
- V12: rejection only for wrong shape, bake below 5/25, correct frosting below 35%, wrong icing above 45%, or quality below 55%. All other errors earn partial credit. Required sprinkle coverage reaches full credit at 85%; unrequested sprinkles deduct proportional marks. Sweet-count mistakes cost 4 marks each.
- Accepted points retain hundredths on the quality³ / 10,000 curve with a small bake/coverage precision adjustment; the round total retains hundredths. Gummy bears have a high-contrast outline.
- Coverage measured over intended rounded icing region; visible bare crust not penalised.
- Practice and preview isolated. Workshop only; official score validation and browser/device QA required before live approval.
- Run node --test engine.test.mjs. Browser smoke expects local server rooted at games on port 8787 and playwright-core plus Chromium.

- Each completed order leaves a paper receipt on the counter, newest on top; displays points, accuracy, component marks and rejection/improvement feedback. Up to five visible paper layers, all order results remain in the round totals.

- Practice and Workshop event previews use a fresh random seed each round, shuffling a balanced bag of 12 workload templates and randomising frosting colours and sweet types. Avoids repeating the previous practice/preview opening ticket in the same browser session. Official attempts share a separate deterministic seed to keep difficulty fair. The how-to demo retains its narrated star recipe. The official seed is client-side for now; server-issued sequence validation is still needed before competitive release.

- V11: exact green oven band earns 25/25, amber is the accepted timing range, and red indicates severe bake errors (V12 widens amber). Polygon-edge icing mask prevents concave-shape leaks. Local procedural fan and icing audio, customer portraits restored on portrait screens.
