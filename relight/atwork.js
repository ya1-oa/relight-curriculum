// Two pages at the end of every book, before the interview: the words that employers use, and the work itself (CP-0062).
// AW(module, {words: [[term, page, meaning]], real: html, ticket: {title, from, text, done: [], answer}}). Loaded before book1.js, which puts the pages in.
window.ATWORK = {};
window.AW = (id, w) => { if (window.ATWORK[id]) throw new Error('two pages for ' + id); window.ATWORK[id] = w };
window.AW_ADD = (id, lesson, order) => {
  const w = window.ATWORK[id]; if (!w) return { lesson, order };
  const m = [...lesson.matchAll(/<h3>(\d+)\. ([^<]*)<\/h3>/g)], last = m.at(-1), n = +last[1];
  if (last[2] !== 'Saying it out loud') throw new Error(id + ': the last page isn’t the interview');
  for (const [t, p] of w.words) if (!(p >= 1 && p < n)) throw new Error(id + ': no page ' + p + ' for ' + t);
  const title = p => m.find(x => +x[1] === p)[2].trim();
  const pages = `<h3>${n}. In an employer’s words</h3>
<p>These are the words from job ads, tickets and interviews for what you’ve just learned. Say what each one means, out loud, and then tap it. It also tells you which page explains it.</p>
${w.words.map(([t, p, x]) => `<details class="say"><summary>${t}</summary><p>${x} <span class="src">Page ${p}, “${title(p)}”</span></p></details>`).join('\n')}

<h3>${n + 1}. At work</h3>
${w.real}
<h4>A ticket: ${w.ticket.title}</h4>
<p class="src">${w.ticket.from}</p>
<p>${w.ticket.text}</p>
<p>It’s done when:</p>
<ul>${w.ticket.done.map(x => `<li>${x}</li>`).join('')}</ul>
<p>Write down what you’d do, in order, before you open the answer.</p>
<details><summary>How somebody with experience would do it</summary>${w.ticket.answer}</details>

`;
  const at = last.index, parts = order.split(' ');
  const i = parts.lastIndexOf(String(n)); if (i < 0) throw new Error(id + ': page ' + n + ' isn’t in the order');
  parts.splice(i, 1, String(n), String(n + 1), String(n + 2));
  return { lesson: lesson.slice(0, at) + pages + lesson.slice(at).replace(`<h3>${n}. `, `<h3>${n + 2}. `), order: parts.join(' ') };
};
