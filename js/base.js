/* A typing step: q = instruction, o = [label, code] choices, same = the block it matches in Unit 1 */
const h = (o) => ({ tab: "h", ...o }),
  j = (o) => ({ tab: "j", ...o }),
  c = (q, sel, prop, o, same) => ({ tab: "c", q, css: [sel, prop], o, same });
let L, T, JS;
