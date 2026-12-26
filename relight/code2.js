// Written from the first line to the last (CP-0046): B4 a user interface, C2 the cloud, X3 languages, Z1b five designs.
{
const { more, a, run, js, sh, ask, tryit, talk, work, tb } = GROW, eq = t => `<div class="scroll eq"><span>${t}</span></div>`;

/* ---------- B4 ---------- */
Object.assign(window.RES.B4, {
why: `A page shows something, the user clicks, and the page shows something else. It sounds simple. Why are so many pages full of small errors: a number that isn’t up to date, a list that shows the wrong answers, a button that can’t be reached with the keyboard? Nearly all of these have the same few causes. We look at them with React, the most used library for this, and first we build its basic idea ourselves in twenty lines. The rules for accessibility are those of WCAG 2.2.`,
lesson: `
<h3>A component is a function</h3>
<p>The basic idea of React: you don’t change the page. You write a function that says how the page <b>should look</b> for a given state. When the state changes, the function is called again, and React works out what is different.</p>
${js('A tiny React. Which lines of the page are changed by the second click?', `
let state = { items: ['tea'], n: 0 };
let shown = [];
const view = s => [        // state -> page
  'Shopping list',
  ...s.items.map(i => '- ' + i),
  s.items.length + ' things'];
function render() {
  const next = view(state);
  next.forEach((line, i) => {
    if (line !== shown[i])
      console.log('line', i, '->', line);
  });
  shown = next;
}
const set = change => {
  state = { ...state, ...change };
  render();
};
render();
console.log('click: add milk');
set({ items: [...state.items, 'milk'] });
console.log('click: count only');
set({ n: 1 });
`)}
<p>The second click changed nothing on the page, so nothing was touched. In React, such a function is called a <b>component</b>, and it may contain others.</p>
<p>For this to work, two things are necessary. <b>The function only computes.</b> It changes nothing outside, for React may call it as often as it likes. (While you develop, it calls it twice on purpose, so that you notice mistakes.) <b>And never change the state in place.</b> React compares whether it is <b>the same object</b>. After <code>items.push('milk')</code> it is, and so nothing happens on the page. Make a new list: <code>[...items, 'milk']</code>.</p>
${tryit('How do you remove an element without changing the list?', 'items.filter(i => i !== "tea"). It makes a new list. To change one: items.map(i => i.id === id ? {...i, done: true} : i).')}

<h3>Choosing the state</h3>
<p>What must be stored? As little as possible. Everything that can be computed, compute.</p>
<ul><li>You have the list. So don’t store its length, or one day the two won’t match.</li><li>Not <code>isLoading</code> and <code>isError</code> and <code>hasData</code>, which can all be true together. One value with the cases loading, ok and error (P3).</li><li>Store the <b>number</b> of the chosen thing, and not a copy of it. A copy gets old.</li></ul>
<p>Each value that you don’t store is a rule that nobody can break.</p>
${tryit('A form has a first name, a last name and a full name. Which are state?', 'The first two. The full name is computed while drawing the page. If you store it, you need code that keeps it right at each key press.')}

<h3>Where state lives</h3>
<p>React remembers the state of a component by its <b>place</b> in the page. In a list, the place is given by the <code>key</code>. Often one takes the number of the row. Watch what happens to a note that somebody has typed into a row:</p>
${js('The first task is deleted. To whom does the note belong afterwards?', `
const test = keyOf => {
  let tasks = [{id: 7, t: 'pay rent'},
               {id: 8, t: 'buy milk'}];
  const notes = {};          // by key
  tasks.forEach((x, i) => {
    if (x.t === 'pay rent')
      notes[keyOf(x, i)] = '900 euros';
  });
  tasks = tasks.slice(1);    // delete it
  tasks.forEach((x, i) => console.log(
    x.t, '| note:',
    notes[keyOf(x, i)] ?? '-'));
};
test((x, i) => i);           // key = row
test(x => x.id);             // key = id
`)}
<p>With the row number as key, the milk suddenly costs 900 euros. So take something that belongs to the <b>thing</b>, and not to the place.</p>
<p>And if two components need the same state? Then it belongs to the nearest component that contains both, and is handed down from there. Never in both.</p>

<h3>Effects</h3>
<p>Sometimes a component has to do something <b>outside</b> the page: open a connection, start a clock. For this there is <code>useEffect</code>:</p>${sh(`useEffect(() => {
  const socket = connect(room);        // after the page is drawn
  return () => socket.close();         // tidy up before the next time
}, [room]);                            // again only if room changes`)}
<p>The list at the end says when it must run again. If you put an object there that is made new at each drawing, it is never the same. So the effect runs every time, perhaps in an endless circle.</p>
<p>Two things don’t need an effect, and still one sees them everywhere. What can be <b>computed</b>: compute it while drawing. And what happens because of a <b>click</b>: do it in the function for the click.</p>
${tryit('A chat connects to a room, and there is no cleanup. The user changes the room five times. What happens?', 'Five open connections, and messages of all rooms appear mixed. The function that is returned must undo exactly what the effect did.')}

<h3>Answers out of order</h3>
<p>The user types “ra” and then “ray”, and the answer for “ra” arrives last. You know this from P3: number the requests, and use only the answer to the latest. In an effect it is even simpler:</p>${sh(`useEffect(() => {
  let old = false;
  search(word).then(r => { if (!old) setResult(r) });
  return () => { old = true };         // a newer word has come
}, [word]);`)}
<p>One often also waits until the user has stopped typing for 250 ms. This is called <b>debouncing</b>. It saves requests. It <b>doesn’t</b> repair the order.</p>

<h3>The server’s data is a cache</h3>
<p>The list of jobs on your page is a copy. The truth is on the server. So all questions about caches come up: how old may it be? What if two parts of the page fetch the same thing? What do you show while it is loading, and what if loading fails? Decide this once for the whole project. Libraries such as TanStack Query do exactly that: each piece of data has a name and an age.</p>
${tryit('The user renames a job. Does the page have to wait for the server?', 'It can show the new name at once, and take it back if the server says no. That feels fast. It is called an optimistic update. You must keep the old value, and tell the user if it failed.')}

<h3>Hearing about changes</h3>
<p>A job is finished on the server. How does the page find out? There are three ways:</p>
${tb(['Way', 'How', 'Price'], ['<b>Ask again and again</b> (polling)', 'every 5 seconds', '2.5 s late on average; 1,000 users make 200 requests per second, even if nothing happens'], ['<b>Server-sent events</b>', 'one answer stays open, and the server writes a line for each change', 'only in one direction; the browser reconnects by itself'], ['<b>WebSocket</b>', 'both send whenever they like', 'connecting again and catching up is your job'])}
<p>For a page that only watches, take the second. The format is plain text. But it arrives in pieces, and a piece can end in the <b>middle of a line</b> (C4):</p>
${js('The text is cut at a stupid place. Does the result change if you move the cut?', `
const text = 'id: 1\\ndata: start\\n\\n' +
             'id: 2\\ndata: done\\n\\n';
function reader(tell) {
  let rest = '';
  return piece => {
    rest += piece;
    let end;
    while ((end = rest.indexOf('\\n\\n')) >= 0) {
      const ev = {};
      for (const l of rest.slice(0, end)
                          .split('\\n')) {
        const k = l.indexOf(': ');
        ev[l.slice(0, k)] = l.slice(k + 2);
      }
      rest = rest.slice(end + 2);
      tell(ev);
    }
  };
}
const cut = 17;
const read = reader(e => console.log(e));
read(text.slice(0, cut));
console.log('--- a pause');
read(text.slice(cut));
`)}

<h3>Usable by everyone</h3>
<p>Some people see badly, some can’t use a mouse, and some have a baby on their arm. Put your mouse away and try your own page: that is the best test there is. These rules catch most problems:</p>
<ul><li><b>Use the right element.</b> A <code>&lt;button&gt;</code> works with the keyboard and tells a screen reader what it is. A <code>&lt;div&gt;</code> with a click does neither.</li><li>Every field has a <code>&lt;label&gt;</code>. Every picture that says something has a text.</li><li>One can <b>see</b> where the keyboard is at the moment.</li><li>Text stands out from its background with a contrast of at least 4.5 to 1. What one has to hit is at least 24 × 24 pixels large.</li><li>Colour alone says nothing. “Failed” also needs the word.</li><li>If something changes by itself, such as “job finished”, put it into an area with <code>aria-live="polite"</code>. Then it is read out.</li><li>When a dialog closes, the keyboard goes back to where it was.</li></ul>
<p>A tool such as axe finds missing labels and weak contrast. It doesn’t find out if the order makes sense. Only you can.</p>
${more(`${a('https://react.dev/learn', 'the React tutorial')}, very good, and ${a('https://www.w3.org/WAI/WCAG22/quickref/', 'the rules of WCAG 2.2')} with examples.`)}

${work([
 '<b>Extend the tiny React</b> so that it also removes lines when the page gets shorter. Test it by deleting something.',
 '<b>Make the mistake with key.</b> A list with text fields, key = row number. Type something, then delete the first row.',
 '<b>Slow down the network</b> in your browser’s tools, and use a page of yours. What does one see while it loads? What if it fails?',
 '<b>Close your eyes.</b> Turn on the screen reader of your phone and do one task on your page.'], [
 'For a page of a shop, write down all state, and cross out what can be computed.',
 'Compute the contrast of three pairs of colours on a page you use, with a tool.',
 'For a chat, a weather page and a game: polling, events or WebSocket? One sentence each.'])}
${talk(
 ask('How does React decide what to change on the page?', 'My component is a function from state to a description of the page. When state changes, it is called again, and React compares the new description with the old one and changes only the differences. Whether state changed is decided by comparing object identity, so I must make new objects and never change in place. In lists, the key says which element is the same as before.', 'Why is the index a bad key?'),
 ask('What belongs in state, and what doesn’t?', 'Only what can’t be computed from something else. Lengths, sums and filtered lists are computed while drawing. I avoid several booleans that contradict each other and use one value with named cases. Data from the server is a cache with an age, and I leave it to a library.', 'When do you need useEffect, and when not?'),
 ask('How do you make a page accessible?', 'With the right elements first: button, link, label, headings in order. Then I use it with the keyboard only, check that the focus is visible, contrast at least 4.5 to 1, and messages in a live region. A tool in the tests catches what it can, and I try the main task with a screen reader.', 'What is wrong with a div that has a click handler?'))}
`});

/* ---------- C2 ---------- */
Object.assign(window.RES.C2, {
why: `Amazon’s cloud, AWS, offers hundreds of services. For a normal web application you need about six: a network, a load balancer, containers, a database, a store for files, and rights between them. Two questions cause nearly all trouble: who may <b>connect</b> to whom, and who may <b>do</b> what. You can learn both on paper and with small programs, without paying a cent. The details are from AWS’s documentation. They change, so look at the current page before you rely on a number.`,
lesson: `
<h3>The network</h3>
<p>You get a private network of your own, a <b>VPC</b>. It is divided into parts, the <b>subnets</b>. A <b>public</b> one has a way to and from the internet. A <b>private</b> one doesn’t. Now think of a house: only the front door leads to the street. So:</p>${sh(`internet --> [ load balancer ]      public
                  |  8000
             [ your app x 2 ]       private
                  |  5432
             [ database ]           private`)}
<p>Nobody from outside can even try to reach the database. (If the app itself wants to call something outside, it needs a <b>NAT gateway</b>. It costs money for each hour, also while nobody uses it.)</p>
<p>In front of each machine stands a guard, the <b>security group</b>: a list of what is allowed. What isn’t on it is dropped, <b>without an answer</b>. So a forgotten rule shows itself as waiting, and not as an error message (C1).</p>
${run('A new worker can’t reach the database. Which one line is missing?', `
# group: [(port, who may connect)]
rules = {'LB':  [(443, 'anyone')],
         'APP': [(8000, 'LB')],
         'DB':  [(5432, 'APP')]}
def may(source, target, port):
    return any(p == port and
               who in (source, 'anyone')
               for p, who in rules[target])
for s, t, p in (('phone', 'LB', 443),
                ('LB', 'APP', 8000),
                ('APP', 'DB', 5432),
                ('phone', 'DB', 5432),
                ('WORK', 'DB', 5432)):
    print(s, '->', t, p, ':',
          'ok' if may(s, t, p)
          else 'silence')
`)}
<p>Notice that the rules name <b>groups</b> and not addresses. Containers come and go, and each gets a new address. “From the group APP” stays true.</p>
${tryit('Why not simply put the worker into the group APP?', 'It would work. But then the load balancer could reach it too, and it would get every right that APP receives later. Add a line for it.')}

<h3>Containers</h3>
<p>You have an image of your program (C1). AWS runs it with <b>ECS</b>. Three words are often mixed up:</p>
<ul><li>The <b>task definition</b> is the recipe: which image, how much memory, which port, which secrets.</li><li>A <b>task</b> is one cooked meal: a running copy.</li><li>The <b>service</b> is the cook, who makes sure that there are always, say, four, and replaces one that dies.</li></ul>
<p>With <b>Fargate</b> you needn’t look after the machines on which they run. Name every image after the commit from which it was built. Then you can always answer the question: what is running at this moment?</p>

<h3>A rolling deployment is two numbers</h3>
<p>A new version should replace the old one while customers are using it. So one replaces the tasks bit by bit. Two numbers say how: at least how many must run, and at most how many may exist, in percent of the desired number.</p>
${run('Which of the three settings never gets anywhere?', `
from math import ceil, floor
def roll(want, low, high):
    lo = ceil(want * low / 100)
    hi = floor(want * high / 100)
    old, new, steps = want, 0, []
    while old or new < want:
        stop = min(old, old + new - lo)
        start = min(want - new,
                    hi - old - new)
        if start > 0: new += start
        elif stop > 0: old -= stop
        else: return steps + ['stuck!']
        steps.append(f'{old} old {new} new')
    return steps
for low, high in ((100, 200), (50, 100),
                  (100, 100)):
    print(f'{low}% to {high}%:')
    print('  ', ', '.join(
        roll(4, low, high)))
`)}
<p>The first needs twice the machines for a few minutes, and always has full strength. The second needs nothing extra, but works with half the strength for a while. In the third, nobody may go and nobody may come.</p>
<p>Turn on the <b>circuit breaker</b> as well: if the new tasks keep dying, it stops and goes back to the old version.</p>

<h3>The load balancer, and what its errors mean</h3>
<p>It takes the requests and spreads them over the tasks that say they are healthy. If it answers with an error itself, the number tells you how far it got:</p>
${tb(['Code', 'What happened', 'Look here'], ['<b>502</b>', 'a task was reached, but hung up or answered nonsense', 'the log of the app'], ['<b>503</b>', 'there is no healthy task at all', 'the health check, the last release'], ['<b>504</b>', 'a task didn’t answer in time', 'a slow query, or a forgotten rule'])}
<p>One riddle that many people meet: now and then a 502, for no reason. The balancer keeps connections open and uses them again. If your app closes a quiet one after 5 seconds and the balancer only after 60, it sometimes sends a request at the very moment when the app hangs up. So let the <b>app</b> wait longer than the balancer.</p>

<h3>Data</h3>
<p>The database is <b>RDS</b> with PostgreSQL. If you choose “Multi-AZ”, there is a second one in another building, which receives every change at once (C3). If the first dies, the second takes over. All connections break, so your app has to connect again, and what was in the middle of a transaction is lost. Try it out: there is a button for it.</p>
<p>Files belong in <b>S3</b>. You store them under a name, like in a huge dictionary. Many well-known data leaks were simply an S3 store that everyone could read. So block public access for the whole account.</p>

<h3>Who may do what</h3>
<p>Every call to AWS is checked: who wants to do what with which thing? Rights can stand with the <b>person</b> (“this app may read here”) or with the <b>thing</b> (“this store may be read by that app”). Within one account, three rules are enough to begin with:</p>
<ol><li>At first, everything is forbidden.</li><li>If anywhere stands an explicit <b>no</b>, it is no. Whatever else allows it.</li><li>Otherwise one yes is enough, from the person or from the thing.</li></ol>
${run('The store allows the app. Why is the third request refused?', `
from fnmatch import fnmatch
policies = [
 ('allow', 'app', 'read', 'photos/*', None),
 ('allow', 'app', 'write', 'photos/new/*',
  None),
 ('deny', '*', '*', 'photos/*',
  lambda r: not r['tls'])]
def allowed(who, what, thing, tls=True):
    r = {'tls': tls}
    hits = [p[0] for p in policies
            if fnmatch(who, p[1])
            and fnmatch(what, p[2])
            and fnmatch(thing, p[3])
            and (not p[4] or p[4](r))]
    return 'deny' not in hits \\
        and 'allow' in hits
print(allowed('app', 'read', 'photos/a'))
print(allowed('app', 'write', 'photos/a'))
print(allowed('app', 'read', 'photos/a',
              tls=False))
print(allowed('eve', 'read', 'photos/a'))
`)}
<p>There is one more thing, the <b>permissions boundary</b>: an upper limit for what a person’s rights can give. What lies outside doesn’t count, even if a policy allows it. You build all of this in exercise C2-1.</p>
<p>And each task has <b>two</b> roles, which are easily confused. The <b>execution role</b> is for starting: fetch the image, read the secrets. The <b>task role</b> is for your code while it runs. If you use one for both, a hole in your code can also read all secrets of the start.</p>
${tryit('For convenience, somebody gives the app the right “*” on everything. What does that cost?', 'Nothing, until somebody breaks into the app. Then the whole account belongs to him, with all backups. Give exactly what is needed: read in photos/, write in photos/new/.')}

<h3>Infrastructure as code</h3>
<p>You can click all of this together. But then nobody knows in half a year what is there. So describe it in a program, for example with the <b>CDK</b>. <code>cdk diff</code> shows what would change, <code>cdk deploy</code> does it, and <code>cdk destroy</code> removes everything.</p>
<p>Read the diff each time, and look for one word: <b>replacement</b>. With some changes, AWS makes a new database and deletes the old one.</p>
<p><b>Before you create anything:</b> an account of its own for practice, an alarm at a few dollars, and a list of what you will make. Remove everything on the same day. A NAT gateway and a database cost money for each hour in which they exist.</p>
${more(`${a('https://docs.aws.amazon.com/IAM/latest/UserGuide/reference_policies_evaluation-logic.html', 'how AWS evaluates rights')}, and ${a('https://aws.amazon.com/free/', 'what is free')}. Check both before exercise C2-4.`)}

${work([
 '<b>Play the attacker.</b> In the program for the groups, assume that the app has been taken over. What can one reach from there? And from the worker?',
 '<b>Change the numbers.</b> With 3 tasks and 50% / 150%, write down the steps by hand, then let the program do it.',
 '<b>Forbid by accident.</b> Add an explicit no to the rules that locks out everybody. How would you get out of that in a real account?',
 '<b>Only on paper:</b> what would the picture from section 1 cost in a month? Use the price calculator of AWS.'], [
 'Draw the network of a small shop with a worker and a cache. Write every permitted connection on it.',
 'For each of the codes 502, 503 and 504, write down the first three things that you would look at.',
 'Explain the execution role and the task role with an example from a restaurant.'])}
${talk(
 ask('Describe how you would run a web application on AWS.', 'A load balancer in public subnets, the containers and the database in private ones. ECS with Fargate runs at least two tasks in two buildings. PostgreSQL in RDS with a standby, and files in S3 without public access. Security groups name each other, so only the balancer reaches the app, and only the app reaches the database. Each task has a role with just the rights it needs. Everything stands in code, and releases replace the tasks step by step.', 'What would you leave out for a project with ten users?'),
 ask('Your site returns 502 now and then. What do you do?', '502 means that the balancer reached a task, but didn’t get a proper answer. I compare the times with crashes and restarts, memory for example. If the app is healthy, I look at the timeouts: if it closes idle connections before the balancer does, a request can hit a closing one. Then I set the app’s time above that of the balancer.', 'And if it were 503?'),
 ask('How does AWS decide if a request is allowed?', 'It begins with no. An explicit deny anywhere wins. Otherwise an allow in the identity’s or in the resource’s policy is enough within one account, and a boundary can limit what the identity’s policies give. So if something is refused, I look for a deny first, and then if there is an allow at all.', 'Why two roles for one container?'))}
`});

/* ---------- X3 ---------- */
Object.assign(window.RES.X3, {
why: `In N2 and N1 you have built a language and a compiler. This module steps back: which ideas are behind all such programs? You will meet them again in a console for a game, a formula in a table, a search with AND and OR, and in the editor that colours your code. The grammars are from MIT’s 6.005, reading 17, and the methods from Robert Nystrom’s Crafting Interpreters. If you come here before N1 and N2, that is fine too. Everything is explained.`,
lesson: `
<h3>From text to tokens</h3>
<p>A person reads <code>total &lt;= 3*x</code> as words: total, less or equal, three, times, x. A program sees letters. So the first step is always to join letters into words, the <b>tokens</b>. This part is called a <b>scanner</b>.</p>
${run('What becomes of <= if you swap the two entries for it in the list?', `
import re
KINDS = [('num', r'\\d+'), ('name', r'[a-z]+'),
         ('op', r'<=|<|[-+*()^]'),
         ('space', r'\\s+')]
PATTERN = '|'.join(f'(?P<{k}>{p})'
                   for k, p in KINDS)
def scan(text):
    at = 0
    while at < len(text):
        m = re.compile(PATTERN).match(text, at)
        if not m: raise SyntaxError(
            f'1:{at + 1}: {text[at]!r}?')
        if m.lastgroup != 'space':
            yield m.lastgroup, m[0], at + 1
        at = m.end()
    yield 'end', '', at + 1
print(*scan('total <= 3*x'), sep='\\n')
try: list(scan('3 $ 4'))
except SyntaxError as e: print(e)
`)}
<p>Always take the <b>longest</b> token that fits: <code>&lt;=</code> before <code>&lt;</code>. And remember for each one <b>where</b> it stood. Without it you can later only say “error”, and with it “error in line 1, column 3”.</p>

<h3>Why a scanner isn’t enough</h3>
<p>Can one recognise correct brackets with such patterns? <code>((3))</code> is right, <code>((3)</code> is wrong. You would have to count how many are open. A regular pattern has only a fixed number of states and can’t count without a limit (F1b).</p>
<p>So one describes the language with rules that may <b>use themselves</b>, a <b>grammar</b>:</p>${sh(`expr ::= NUMBER | '(' expr ')'`)}
<p>Read it as: an expression is a number, or an open bracket, an expression, and a closing one. In the program, a rule becomes a function that calls itself. The open brackets are counted by the calls that are waiting.</p>

<h3>One grammar, two trees</h3>
<p>What is 5 − 3 − 1? You say 1, since you go from left to right: (5 − 3) − 1. But 5 − (3 − 1) = 3 would also fit the rule “expression minus expression”. A grammar that permits both is <b>ambiguous</b>. Two pieces of information remove the doubt:</p>
<ul><li><b>Precedence:</b> who binds more tightly? × before +.</li><li><b>Associativity:</b> in a row of equal signs, do we begin on the left or on the right? Minus on the left. The power on the right: 2³² means 2^(3^2).</li></ul>
<p>You can build this into the grammar, with one rule for each level: a sum consists of products, a product of factors. This is called <b>recursive descent</b>, and N2 does it. With ten levels, ten functions call each other for a single number. There is something neater.</p>

<h3>Pratt’s method: precedence as a number</h3>
<p>Give each operator a number for how strongly it binds. One function is then enough for all of them:</p>
${run('Predict the two trees. Then make minus group to the right, and look at the first one again.', `
POWER = {'+': 1, '-': 1, '*': 2, '^': 3}
def parse(tokens, least=0):
    t = tokens.pop(0)
    if t == '(':
        left = parse(tokens)
        assert tokens.pop(0) == ')'
    elif t == '-':
        left = ('neg', parse(tokens, 3))
    else: left = t
    while tokens and \\
            POWER.get(tokens[0], -1) >= least:
        op = tokens.pop(0)
        p = POWER[op]
        nxt = p if op == '^' else p + 1
        left = (op, left, parse(tokens, nxt))
    return left
for s in ('5 - 3 - 1', '1 + 2 * 3 ^ 2',
          '( 1 + 2 ) * 3', '2 ^ 3 ^ 2'):
    print(s, ' ', parse(s.split()))
`)}
<p>Go through <code>5 - 3 - 1</code> slowly. We read 5 and see a minus of strength 1. We fetch the right side, but only with operators of strength <b>at least 2</b>. So the inner call takes the 3, sees a minus of strength 1, and gives up. The outer loop joins 5 − 3, and goes on with the next minus. With <code>p</code> in place of <code>p + 1</code>, the inner call would have taken it.</p>
${tryit('Add a comparison: 1 + 2 < 4. Which number does it get?', 'Below 1, so that sums are finished first. Give + and − 2, × 3, the power 4, and < 1. Only the order of the numbers counts.')}

<h3>Errors, and carrying on</h3>
<p>A good message says three things: what was expected, what was there, and where. “1:9: expected ) but the text ended.” And after it? A compiler that stops at the first mistake is tiresome. So one skips forward to a place where one knows one’s way again, for example to the next semicolon, and goes on there. This is called <b>synchronising</b>.</p>
<p>And distinguish when something can be found. A missing bracket: when reading. An unknown name: before running. A division by 0: only while running. The earlier, the better.</p>

<h3>Names and environments</h3>
<p>What does <code>x</code> mean? That depends on where it stands. An <b>environment</b> is a small dictionary with a pointer to the one around it. You search inside first, and then further out:</p>
${run('Which x does show() print, 1 or 2?', `
class Env:
    def __init__(self, outer=None):
        self.vars, self.outer = {}, outer
    def get(self, name):
        e = self
        while e:
            if name in e.vars:
                return e.vars[name]
            e = e.outer
        raise NameError(name)
world = Env(); world.vars['x'] = 1
defined_in = world      # show() is made here
caller = Env(world); caller.vars['x'] = 2

print('looks where it was written:',
      Env(defined_in).get('x'))
print('looks at the caller       :',
      Env(caller).get('x'))
`)}
<p>Nearly all languages do it the first way. A function looks where it was <b>written</b>, not where it is called from. So it must keep its environment, even if the function around it is long finished. The pair of code and environment is the <b>closure</b> that you know from P1. If you take the caller’s environment by mistake, most programs still work. That makes the mistake so unpleasant.</p>

<h3>From a tree to bytecode</h3>
<p>One can compute directly on the tree, node by node. But each node lies somewhere else in memory, and that is slow (F1). So many languages, Python among them, translate the tree into a flat list of simple instructions. They work with a <b>stack</b>: numbers are laid on top, and an operator takes the upper two and lays the result back.</p>
${run('Follow the stack in your head for 3 * (y + 1), with y = 4.', `
def compile_(t):
    if isinstance(t, tuple):
        op, l, r = t
        return compile_(l) + compile_(r) \\
            + [(op,)]
    return [('push' if isinstance(t, int)
             else 'load', t)]
def execute(code, env):
    stack = []
    for op, *arg in code:
        if op == 'push': stack.append(arg[0])
        elif op == 'load':
            stack.append(env[arg[0]])
        else:
            r, l = stack.pop(), stack.pop()
            stack.append({'+': l + r,
                '-': l - r, '*': l * r}[op])
        print(f'{op:5}{str(*arg):3}', stack)
    return stack.pop()
tree = ('*', 3, ('+', 'y', 1))
print(execute(compile_(tree), {'y': 4}))
`)}
<p>First the left side, then the right, then the operator. Why is that always right? Every piece of code for an expression has the same effect: it leaves <b>exactly one</b> number more on the stack. This is true for a single number. And if it holds for the left and the right side, the operator turns their two numbers into one. So it is true for every expression, however large (F2a, induction).</p>
${tryit('Which of the two popped numbers is the right-hand one?', 'The first, because it was put there last. With + one doesn’t notice a mistake here. With − at once. So always test with minus.')}

<h3>When the text keeps changing</h3>
<p>Your editor colours the code while you type. It can’t read 10,000 lines again at every key. An <b>incremental</b> parser keeps the old tree. Only what touches the changed place is read again, and the rest of the tree is used once more. And it must produce something sensible while the text is <b>wrong</b>, since that is its usual state while somebody is typing. The program Tree-sitter does both. You use it in the last exercise.</p>
${more(`${a('https://craftinginterpreters.com/', 'Crafting Interpreters')}, free and a pleasure to read, chapters 4 to 6, 11 and 17, and ${a('https://tree-sitter.github.io/tree-sitter/', 'Tree-sitter')}.`)}

${work([
 '<b>Break the order.</b> Swap l and r in execute(). Which of your tests notice it?',
 '<b>Two ways, one answer.</b> Make 1,000 random trees, and compare computing on the tree with the stack machine.',
 '<b>Look at Python.</b> import dis; dis.dis(lambda y: 3 * (y + 1)). Which of your instructions do you recognise?',
 '<b>Three errors in one go.</b> Write a text with three mistakes. Does your parser report all three, and no invented ones?'], [
 'Write a grammar for prices such as “2 coffees and 3 teas”.',
 'Draw the tree of 2 * 3 + 4 * 5, and write the instructions for the stack below it.',
 'What should −2^2 give? Look up what Python and your calculator say, and why.'])}
${talk(
 ask('How does a computer get from text to a result?', 'First the letters are joined to tokens. Then a parser builds a tree from them, by a grammar that settles which operator binds more tightly. One can compute on the tree directly, or translate it into simple instructions for a stack machine, which is faster because they lie side by side. A compiler goes on to real machine code. I would show it with 1 + 2 * 3.', 'Why can’t a regular expression check brackets?'),
 ask('How would you add a small query language to your application?', 'First I ask if a few form fields would do. If not, I write the grammar with five or six rules, a scanner that remembers positions, and a Pratt parser. The result is a tree that I turn into a safe database query with parameters, never by gluing texts. Errors say where. And I test it with random trees: print, parse again, and compare.', 'How do you prevent a query that runs for an hour?'),
 ask('What is a closure, and how is it implemented?', 'A function together with the environment in which it was written. When it is called, a new environment is made whose outer one is that environment, not the caller’s. So it can use variables of a function that has long returned. They must therefore not lie on the stack, or have to be moved from there.', 'What does a loop that makes three functions print, and why?'))}
`});

/* ---------- Z1b ---------- */
Object.assign(window.RES.Z1b, {
why: `“Design a leaderboard.” In an interview you have 45 minutes for that. Here you practise it with five designs that come up again and again. For three of them you also write the important part as a program. In each, do the same: first compute, then draw the simplest thing that is enough, find what breaks first, and say what your choice costs. MIT’s 6.033 asks exactly these questions about the projects of its students.`,
lesson: `
<h3>How to work through a design</h3>
<p>Take a sheet of paper and a clock. The order from Z1: what is asked, how much is it, what goes in and out, the simplest picture, what breaks first, and what does it cost? Speak aloud while you draw, and record it. It is unpleasant, and it is the only way to hear what an interviewer hears.</p>
<p>After a week, do the same design again with <b>one</b> number changed, for example ten times as many writes. If nothing in your picture changes, then either it was much too large before, or you didn’t compute.</p>

<h3>A token bucket</h3>
<p>One customer sends 1,000 requests per second, and the others get nothing. You want a limit: on average 1 per second, but a short burst of 5 is fine. How?</p>
<p>Imagine a bucket. Every second a token falls in, until 5 are there. More don’t fit. Each request takes one out. If none is left, it is refused.</p>
${run('No clock runs here. How does the bucket get filled all the same?', `
class Bucket:
    def __init__(self, size, rate):
        self.size, self.rate = size, rate
        self.tokens, self.last = size, 0
    def allow(self, now):
        gained = (now - self.last) * self.rate
        self.tokens = min(self.size,
                          self.tokens + gained)
        self.last = now
        if self.tokens < 1: return False
        self.tokens -= 1
        return True
b = Bucket(5, 1)
times = [60, 60, 60, 60, 60, 60.2, 60.9,
         61, 61.5, 62.1]
for t in times:
    print(t, b.allow(t),
          round(b.tokens, 1))
`)}
<p>Nobody has to fill anything every second. When a request comes, you compute what has been added <b>since the last one</b>. So two numbers for each customer are enough. In t seconds, at most size + rate × t get through. The size decides about the burst, and the rate about the long run.</p>
${tryit('Ten servers share the limit. What must happen in one step?', 'Reading the two numbers, computing and writing back. Otherwise two servers take the same token (P2). So let the shared store do it as one operation, or give each server a tenth of the limit, which is less exact and much simpler.')}

<h3>Rank as a count</h3>
<p>A game has a million players. Your score is 4,200. Which place are you in? One more than the number of players with a higher score. Counting them each time takes too long. Sorting everything after each game does too.</p>
<p>Suppose that scores are whole numbers up to 1,000,000. Keep for each score how many have it. Then the place is a sum over a range. And for sums over ranges there is a neat trick, the <b>Fenwick tree</b>. It doesn’t keep single counts but sums over blocks. How long is the block that ends at i? As long as the lowest 1 in i written in binary:</p>
${run('Which blocks are added for the first 6? And how many steps for a million?', `
class Fenwick:
    def __init__(self, n):
        self.t = [0] * (n + 1)
    def add(self, i, v):
        while i < len(self.t):
            self.t[i] += v
            i += i & -i    # lowest 1 bit
    def first(self, i, show=False):
        s = 0
        while i:
            if show:
                print('  block', i - (i & -i)
                      + 1, 'to', i)
            s += self.t[i]
            i -= i & -i
        return s
f, scores = Fenwick(8), [2, 5, 5, 6, 8]
for s in scores: f.add(s, 1)
print('6 =', bin(6))
print('up to 6:', f.first(6, True))
print('place of score 5:',
      1 + len(scores) - f.first(5))
print('steps at most:',
      (1_000_000).bit_length())
`)}
<p>Block 5 to 6, then block 1 to 4. Each step removes one 1 from the number, so there are at most 20 for a million. If a score changes, take 1 away in the old place and add it in the new one.</p>
<p>In practice one often takes a sorted set in Redis, which finds the place in about log n steps too. It is good to know what it does inside.</p>

<h3>Matchmaking</h3>
<p>Two players should have a fair game. So they should be about equally strong. But nobody wants to wait for ten minutes. The two wishes contradict each other, so let the limit <b>grow while one waits</b>: at first at most 50 points apart, and 10 more for each second.</p>
<p>How many are waiting at the same time? For this there is <b>Little’s law</b> (Z1): number = arrivals per second × time that each stays.</p>
${run('Before you look: 100 times fewer players. How much longer do they wait?', `
import random
def wait(per_s, seconds=300):
    rng, pool, waits = random.Random(1), [], []
    for t in range(seconds):
        n = int(per_s) + (rng.random()
                          < per_s % 1)
        pool += [(rng.uniform(0, 2000), t)
                 for _ in range(n)]
        pool.sort()
        i = 0
        while i + 1 < len(pool):
            (s, a), (s2, b) = pool[i:i + 2]
            gap = 50 + 10 * (t - max(a, b))
            if s2 - s <= gap:
                waits += [t - a, t - b]
                del pool[i:i + 2]
            else: i += 1
    return sum(waits) / len(waits)
for per_s in (200, 20, 2, .2):
    print(per_s, 'per second: wait',
          round(wait(per_s), 1), 's')
`)}
<p>With many players, the waiting is nothing to speak of. With few it grows quickly. That is the argument against dividing: every extra region, every extra kind of game <b>divides</b> the stream of players, and makes everyone wait longer. So ask first: do we really need this division?</p>

<h3>Real-time state</h3>
<p>60 players run about in one world. Who decides where everyone is? The <b>server</b>. The phones send only what was pressed, and never “I am here and have 100 points”. Otherwise a cheater simply sends better numbers.</p>
<p>How much data is that? Each player needs the place of all 60, with 30 bytes each, 20 times a second:</p>
${eq('60 × 30 × 20 = 36,000 bytes per second for each, × 60 = 2.2 MB per second')}
<p>With twice as many players it is <b>four</b> times as much, since each one sees more and there are more to see it. Two remedies: send only what has changed, and only what this player can see.</p>
<p>And the delay? If the way to the server takes 40 ms and back again 40, your figure would react 80 ms late. That feels sluggish. So the phone moves it at once and corrects itself later. J4 builds that.</p>

<h3>Evaluating a design the way 6.033 does</h3>
<p>You have a picture. Is it good? “It scales well” is no answer. Answer these six, each with a <b>number</b>, and say what it means for the people who use it:</p>
<ol><li>How much traffic is there, and between which parts?</li><li>How long does one operation take, usually and in the worst case?</li><li>How much is stored, and when is it full?</li><li>What is the limit when it grows, and at which size?</li><li>What if this part fails? Ask it of each part. How long until it works again?</li><li>What does it cost in a month?</li></ol>
${tryit('A shortener for links: 100 million new ones a day, 500 bytes each, for five years. How much is stored? What does it mean for the design?', '100 million × 1,825 days × 500 bytes = 91 terabytes. That doesn’t fit into one ordinary database. But each question names its short code, so one can divide by the code, and no question needs two parts.')}

${work([
 '<b>Give the bucket to two servers</b> without one common step, and let both ask at the same time. How many too many get through?',
 '<b>Fenwick against the simple way.</b> A million scores and 1,000 questions for the place: measure both.',
 '<b>Divide the players.</b> Change the matchmaking to four regions with a quarter of the players each. Is the waiting time four times as long?',
 '<b>Record yourself</b> with the leaderboard. Count how often you say a number, and how often “scalable”.'], [
 'Compute the traffic of the game for 100 players, of whom each sees only 20.',
 'Design a limit for a password form. Is it per person, per address, or both? What can an attacker do with your rule?',
 'Do the matchmaking design (Z1b-4) in 45 minutes, and again after a week for a game with 500 players.'])}
${talk(
 ask('Design a rate limiter.', 'I ask for the limit: per user or per address, and are short bursts allowed? Then a token bucket: size for the burst, rate for the average, two numbers per user, computed when a request comes. With several servers, the numbers lie in a shared fast store, and reading and changing is one operation there. If the store fails, I decide: let everything through, or nothing. Refused requests get 429 and a hint when to come back.', 'What does it cost in delay? What if one user sends to ten servers at once?'),
 ask('Design a leaderboard for ten million players.', 'First the numbers: how many games end per second, and does everybody see his own place or only the first 100? The top 100 is a small cache. For the exact place I keep counts by score with a tree over them, about 20 steps for each question, or a sorted set in Redis. The scores themselves are in the database, and the tree can be rebuilt from it. If an approximate place is enough for the lower ones, it gets much simpler.', 'What with ties? With a new season every week?'),
 ask('Your design works for 10,000 users. What breaks first at a million?', 'I go through it with numbers: requests per second, storage, connections, the busiest single key. Usually it is the database’s writes or one hot row. Then I say which step I would take at which size: an index, a cache, a copy for reading, and only then dividing. And what I don’t build yet.', 'How would you notice before the users do?'))}
`});
}
