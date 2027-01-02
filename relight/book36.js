// The cloud, W2: caching (CP-0059). Written from: Chhabra, Caching challenges and strategies (Amazon Builders' Library); Nishtala and others, Scaling Memcache at Facebook (NSDI 2013); RFC 9111 and RFC 5861 on caching in HTTP.
{
const { run, runjs, more, a, ask, box, c, tab } = window.BOOKKIT;
NEWREF('blcache', 'Chhabra, Caching challenges and strategies', 'https://aws.amazon.com/builders-library/caching-challenges-and-strategies/', 'Article', 'In full. The opening story is the one to remember.');
NEWREF('memcache13', 'Nishtala and others, Scaling Memcache at Facebook (NSDI 2013)', 'https://pdos.csail.mit.edu/6.824/papers/memcache-fb.pdf', 'Paper', 'Sections 2 and 3.2 first: why they delete, and what a lease is. Then 5, on regions.');
NEWREF('rfc9111', 'RFC 9111, HTTP Caching', 'https://www.rfc-editor.org/rfc/rfc9111.txt', 'Specification', 'Sections 3, 4 and 5.2: what may be stored, what’s fresh, and all the words in Cache-Control.');
window.NEWMOD('W2', {
 level: 'L15', title: 'Caching, from memory to the edge', track: 'Cloud', reads: ['blcache', 'memcache13', 'rfc9111'],
 gate: ['All checks in the page pass.', 'You know what your own service does when its cache is empty, because you’ve tried it.'],
 viva: { q: '', points: ['Read: look in the cache, then the database, then put it in. Write: change the database, then delete from the cache', 'Delete, because it can be repeated and can’t bring back an old value', 'The stale set: a slow reader puts an old value in after the deletion; a lease or a version prevents it', 'The stampede: one fetches and the others wait, or get the old value', 'A latency cache can be lost; a capacity cache can’t, and a cache turns from one into the other unnoticed', 'Shared caches at the edge: private, s-maxage and the key; a name that changes with the content never has to be invalidated'] },
 ex: {
  'W2-1': { code: { contract: `<code>makeCache({room, soft, hard})</code> → <code>{get(key, now), put(key, value, now), size}</code>. <code>get</code> returns <code>{state, value}</code>: <code>'fresh'</code> while the entry’s age is less than <code>soft</code>, <code>'stale'</code> from <code>soft</code> on while it’s less than <code>hard</code>, and otherwise <code>{state: 'miss'}</code>, and then the entry’s gone. The age counts from the last <code>put</code>. Each <code>get</code> that finds something, and each <code>put</code>, makes the key the one used last. When a <i>new</i> key comes and there are already <code>room</code> entries, the one that hasn’t been used for the longest time goes. <code>size</code> can be read.`,
   stub: `function makeCache({ room, soft, hard }) {\n  const m = new Map();\n  return {\n    get(key, now) { return { state: 'miss' }; },\n    put(key, value, now) { m.set(key, value); },\n    get size() { return m.size; }\n  };\n}\n`,
   tests: [
    ['Fresh, stale, gone', () => { const k = makeCache({ room: 9, soft: 10, hard: 30 }); k.put('a', 7, 100); return ['100', '109', '110', '129', '130'].map(t => k.get('a', +t).state).join() === 'fresh,fresh,stale,stale,miss' && k.size === 0 && k.get('b', 0).state === 'miss' }],
    ['It gives the value back, also nothing and zero', () => { const k = makeCache({ room: 9, soft: 10, hard: 30 }); k.put('a', 0, 0); k.put('b', null, 0); const a = k.get('a', 1), b = k.get('b', 20); return a.state === 'fresh' && a.value === 0 && b.state === 'stale' && b.value === null }],
    ['Who hasn’t been used for the longest time goes', () => { const k = makeCache({ room: 2, soft: 99, hard: 99 }); k.put('a', 1, 0); k.put('b', 2, 1); k.get('a', 2); k.put('c', 3, 3); return k.get('b', 4).state === 'miss' && k.get('a', 4).value === 1 && k.get('c', 4).value === 3 && k.size === 2 }],
    ['Putting the same key again costs nobody his place', () => { const k = makeCache({ room: 2, soft: 10, hard: 20 }); k.put('a', 1, 0); k.put('b', 2, 0); k.put('a', 9, 8); const r = k.get('a', 15); k.put('c', 3, 16); return r.state === 'fresh' && r.value === 9 && k.size === 2 && k.get('b', 16).state === 'miss' }],
    ['Looking doesn’t make it younger', () => { const k = makeCache({ room: 2, soft: 10, hard: 20 }); k.put('a', 1, 0); for (let t = 0; t < 20; t++) k.get('a', t); return k.get('a', 20).state === 'miss' }]] } },
  'W2-2': { code: { contract: `<code>makeCache({leaseMs})</code> → <code>{get(key, now), set(key, value, lease), del(key)}</code>. <code>get</code> returns <code>{value}</code> if there’s one. Otherwise, if no lease for this key was given in the last <code>leaseMs</code> (one from time t counts while <code>now - t &lt; leaseMs</code>), it returns <code>{lease}</code>, a number that it has never given before; and if there is such a lease, <code>{wait: true}</code>. <code>set</code> stores the value only if <code>lease</code> is the <i>latest</i> one given for this key and <code>del</code> hasn’t been called for it since; it returns <code>true</code> or <code>false</code>, and a lease can be used once. <code>del</code> removes the value and makes the open lease worthless, so that the next <code>get</code> gets a new one at once.`,
   stub: `function makeCache({ leaseMs }) {\n  const values = new Map();\n  return {\n    get(key, now) { return values.has(key) ? { value: values.get(key) } : { lease: 1 }; },\n    set(key, value, lease) { values.set(key, value); return true; },\n    del(key) { values.delete(key); }\n  };\n}\n`,
   tests: [
    ['The first one gets the ticket, and the others wait', () => { const k = makeCache({ leaseMs: 100 }); const a = k.get('x', 0), b = k.get('x', 1), o = k.get('y', 1); return typeof a.lease === 'number' && b.wait === true && b.lease === undefined && typeof o.lease === 'number' && o.lease !== a.lease && k.set('x', 5, a.lease) === true && k.get('x', 2).value === 5 }],
    ['The old value doesn’t come back', () => { const k = makeCache({ leaseMs: 100 }); const a = k.get('x', 0); k.del('x'); const s = k.set('x', 'old', a.lease), b = k.get('x', 1); return s === false && typeof b.lease === 'number' && b.lease !== a.lease && k.set('x', 'new', b.lease) && !k.set('x', 'old', a.lease) && k.get('x', 2).value === 'new' }],
    ['If he never comes back, somebody else may', () => { const k = makeCache({ leaseMs: 100 }); const a = k.get('x', 0), w = k.get('x', 99), b = k.get('x', 100); return w.wait === true && typeof b.lease === 'number' && k.set('x', 1, a.lease) === false && k.set('x', 2, b.lease) === true && k.get('x', 101).value === 2 }],
    ['A ticket’s good for once', () => { const k = makeCache({ leaseMs: 100 }); const a = k.get('x', 0); k.set('x', 1, a.lease); return k.set('x', 9, a.lease) === false && k.get('x', 1).value === 1 && k.set('z', 1, 12345) === false && k.get('z', 1).value === undefined }],
    ['Ten thousand random steps, and never an old value', () => { let s = 11; const rnd = n => (s = s * 16807 % 2147483647) % n; const k = makeCache({ leaseMs: 30 }); let db = 0; const going = []; for (let t = 0; t < 10000; t++) { const r = rnd(10); if (r < 2) { db++; k.del('x') } else if (r < 7) { const g = k.get('x', t); if (g.lease !== undefined) going.push([g.lease, db]); else if (g.value !== undefined && g.value !== db) return false } else if (going.length) { const [l, v] = going.splice(rnd(going.length), 1)[0]; k.set('x', v, l) } } return true }]] } },
  'W2-3': { code: { contract: `<code>decide(header, age, {shared, auth})</code>. <code>header</code> is the text of Cache-Control, <code>age</code> is in seconds, <code>shared</code> says whether the cache serves many people, and <code>auth</code> whether the request had an Authorization header. Words are separated by commas; capitals and blanks around them don’t matter. Return <code>'never'</code> if it may not be stored: with <code>no-store</code>; in a shared cache with <code>private</code>; in a shared cache with <code>auth</code>, unless there’s <code>public</code>, <code>s-maxage</code> or <code>must-revalidate</code>. Otherwise <code>'ask'</code> with <code>no-cache</code>. The lifetime is <code>max-age</code>, and in a shared cache <code>s-maxage</code> comes first if it’s there; if there’s neither, it’s 0. Younger than that: <code>'use'</code>. Otherwise, with <code>stale-while-revalidate=N</code>, as long as <code>age</code> is less than the lifetime plus N: <code>'use and refresh'</code>, unless an old one is forbidden. It’s forbidden by <code>must-revalidate</code>, and in a shared cache also by <code>proxy-revalidate</code> and by <code>s-maxage</code> (RFC 9111, 5.2.2.10). Everything else is <code>'ask'</code>.`,
   stub: `function decide(header, age, { shared = false, auth = false } = {}) {\n  return 'use';\n}\n`,
   tests: [
    ['How old may it be?', () => decide('max-age=60', 59) === 'use' && decide('max-age=60', 60) === 'ask' && decide('', 0) === 'ask' && decide('MAX-AGE=60 , Public', 5) === 'use'],
    ['Not for everybody', () => decide('private, max-age=60', 1, { shared: true }) === 'never' && decide('private, max-age=60', 1) === 'use' && decide('no-store, max-age=60', 1) === 'never'],
    ['no-cache doesn’t mean no cache', () => decide('no-cache', 0) === 'ask' && decide('no-cache, max-age=60', 1, { shared: true }) === 'ask'],
    ['The one for the shared ones comes first', () => decide('max-age=10, s-maxage=100', 50, { shared: true }) === 'use' && decide('max-age=10, s-maxage=100', 50) === 'ask' && decide('max-age=100, s-maxage=0', 50, { shared: true }) === 'ask'],
    ['Somebody was logged in', () => decide('max-age=60', 1, { shared: true, auth: true }) === 'never' && decide('public, max-age=60', 1, { shared: true, auth: true }) === 'use' && decide('s-maxage=60', 1, { shared: true, auth: true }) === 'use' && decide('must-revalidate, max-age=60', 1, { shared: true, auth: true }) === 'use' && decide('max-age=60', 1, { auth: true }) === 'use'],
    ['Old, and a new one’s on its way', () => decide('max-age=60, stale-while-revalidate=30', 89) === 'use and refresh' && decide('max-age=60, stale-while-revalidate=30', 90) === 'ask' && decide('max-age=60, must-revalidate, stale-while-revalidate=30', 70) === 'ask' && decide('max-age=60, stale-while-revalidate=30', 10) === 'use'],
    ['Strict, as soon as it’s shared', () => decide('s-maxage=60, stale-while-revalidate=30', 70, { shared: true }) === 'ask' && decide('max-age=60, s-maxage=60, stale-while-revalidate=30', 70) === 'use and refresh' && decide('max-age=60, proxy-revalidate, stale-while-revalidate=30', 70, { shared: true }) === 'ask' && decide('max-age=60, proxy-revalidate, stale-while-revalidate=30', 70) === 'use and refresh' && decide('max-age=60, stale-while-revalidate=30', 70, { shared: true }) === 'use and refresh']] } },
  'W2-4': { pset: { items: [
    { q: 'The cache answers in 1 ms and the database in 50 ms. First one looks in the cache, and only then, if it isn’t there, in the database. 90 percent are found. How many milliseconds does it take on average?', ans: 6, tol: 0, sol: 'Everybody pays the 1, and one in ten pays 50 more: 1 + 5.' },
    { q: '20,000 questions a second, and 99 percent are found in the cache. How many reach the database each second?', ans: 200, tol: 0, sol: '1 percent of 20,000.' },
    { q: 'Somebody makes a small change, and now it’s 97 percent. By which factor has the work of the database grown?', ans: 3, tol: 0, sol: 'From 1 percent to 3. “We’ve only lost two percent” is how that one usually sounds.' },
    { q: 'There are 40 servers, and each has its own cache in memory. A value that everybody needs lives for 60 seconds. At most one question at a time from each server. How many times an hour does the database get asked for it, if it’s always needed?', ans: 2400, tol: 0, sol: '40 servers × 60 times an hour.' },
    { q: 'And with one shared cache, in which only one may fetch it?', ans: 60, tol: 0, sol: 'Once a minute.' },
    { q: 'A million entries with 950 bytes each, and 50 bytes around each of them. How many gigabytes (thousand million bytes) is that?', ans: 1, tol: 0, sol: '1,000 bytes × 1,000,000.' },
    { q: 'An answer has <code>max-age=60, s-maxage=600</code>. It was made 300 seconds ago and has been lying at the edge since then. The edge gives it to a browser, and says how old it is. For how many more seconds may the browser use it without asking?', ans: 0, tol: 0, sol: 'The browser’s limit is 60 seconds of age, and it’s 300 already. That’s a trap: behind a shared cache with a long life, a short max-age is used up before it arrives.' },
    { q: 'A question takes 200 ms, and 800 people a second want the same thing that isn’t in the cache. If nobody’s held back, how many ask the database before the first answer’s there?', ans: 160, tol: 0, sol: '800 × 0.2.' }] } },
  'W2-5': { rubric: { prompt: 'Decide for each of the five: whether it’s cached at all, where (browser, edge, shared, in the process), for how long, what the key is, and what happens when it changes. Then say what your database has to stand on the day when all caches are empty, and how you’d let people back in.', points: [
    'The pictures: a name that changes with the content, and as long as possible, at the edge and in the browser', 'The price: short or not at all at the last step; before the payment it’s read from the database', 'The basket belongs to one person: private, and never at the edge', 'The list on the front page is the same for everybody: at the edge for some seconds, with the old one while a new one is fetched', 'The rights of a user: short, and there’s a reason for the number, since somebody who was thrown out can still get in for that long', 'For each, what happens on a change: deletion, expiry, or a new name; deletion after the commit, and who may put it back', 'The number of questions on an empty cache is worked out, and there’s a plan: one fetch for each key, a limit in front of the database, and traffic in steps'] } } }
}, {
why: `Nobody on this planet has a database that could do what Facebook’s does. Facebook’s can’t, either. In 2013 they wrote down how it works: billions of questions every second, and nearly all of them are answered from memory, by something that remembers what somebody else asked a moment ago. It’s called a cache, and you’ve met it in the processor and in your browser. It’s the cheapest way to make something fast. And it’s got a dark side. There’ll be things in it that aren’t true any more. And one day it’ll be empty. Both of those have stopped big companies for hours. So we’ll go through Facebook’s paper, and through what Amazon tells its own people about it, and then you’ll build one that doesn’t lie.`,
order: '1 2 3 4 5 W2-1 6 7 8 9 W2-2 10 11 12 13 W2-3 14 W2-4 W2-5 15 v',
lesson: `
<h3>1. The same question again</h3>
<p>Somebody opens your front page. You ask the database for the ten newest things, and that takes 50 milliseconds. A tenth of a second later somebody else opens it. And you ask again! The same question, and the same ten things.</p>
<p>So write the answer on a slip of paper, and leave it on the table. The next one looks there first. That takes one millisecond, and if it’s there, he’s done. If it isn’t, he goes to the database, and he leaves a slip as well.</p>
${c(`read:   look on the table
        nothing there?
          ask the database
          put the answer on the table`)}
<p>That’s all. If nine in ten find it there, it takes 6 milliseconds on average and not 50. And the database has a tenth of the work. Everybody’s happy. That’s how it always begins.</p>

<h3>2. The table’s too small</h3>
<p>But there are a hundred thousand different things that one could ask for, and your table only has room for some. Is that bad?</p>
${run('A hundred thousand questions about a hundred thousand things, and some things are asked for much more often than others. What part is found, if there’s only room for one in a hundred?', `
import random
from itertools import accumulate
from collections import OrderedDict
def questions(n, things):
    w = [1 / k for k in range(1, things+1)]
    return random.Random(1).choices(
        range(things), k=n,
        cum_weights=list(accumulate(w)))
def found(stream, room, touch):
    table, hit = OrderedDict(), 0
    for x in stream:
        if x in table:
            hit += 1
            if touch: table.move_to_end(x)
        else:
            if len(table) == room:
                table.popitem(last=False)
            table[x] = 1
    return 100 * hit / len(stream)
q = questions(100_000, 100_000)
print('  room  oldest  longest unused')
for room in (100, 1000, 10_000, 50_000):
    print(f'{room:6}{found(q, room, 0):7.0f}%'
          f'{found(q, room, 1):10.0f}%')
`)}
<p>Half of them! With room for one in a hundred. Because people aren’t interested in a hundred thousand things. They’re interested in the same few. (I made the second thing half as popular as the first, and the third one a third. A lot of things in this world are spread more or less like that.)</p>
<p>And look at the last two lines. Five times the room, and it hardly helps any more. So measure it, before you buy memory.</p>

<h3>3. Who has to go?</h3>
<p>If the table’s full and something new comes, something has to go. In the left column it was whatever had been put down first. In the right one it was whatever nobody had <i>looked</i> at for the longest time. That one’s always a bit better, and it’s called <b>least recently used</b>.</p>
<p>And it’s cheap! Each time that somebody looks at a slip, put it on top of the pile. Whatever’s at the bottom can go. You’ve built a list with two ends, so you could do that in your sleep.</p>
<p>At Facebook they found something funny, though. They had put everything into one big pile. And there were things that were asked for once, and never again, thousands of them every second. And there were things that were asked for rarely, but that were terribly expensive to work out. And the cheap ones kept pushing out the expensive ones. So they made several tables.</p>

<h3>4. Nobody remembers how it was before</h3>
<p>A year goes by. There’s more and more going on, and the database has hardly anything to do. “We’re paying for such a big one,” somebody says. “Let’s take a smaller one.” And that’s quite sensible. 99 percent are found on the table.</p>
<p>And then the table’s empty. Somebody’s restarted it, for an update.</p>
<p>How many questions are there now? Not one percent more. A <i>hundred times</i> as many. And the small database that somebody bought gets all of them at once. It was made for two hundred a second, and there are twenty thousand.</p>
<p>So there are two kinds of caches, and nobody tells you when yours turns from the one into the other. With the first kind, everything’s just slower if it’s gone. With the second kind, you can’t live without it. Google’s book has names for them, a latency cache and a capacity cache. And there’s a very simple way to find out which one you’ve got. Switch it off, on a quiet morning, and see.</p>
${box('It went from 99 percent to 98 percent. Is that worth getting up for?', 'The database now gets 2 in a hundred and not 1. That’s twice the work. So don’t draw what’s found. Draw what’s missed.')}

<h3>5. It’s old</h3>
<p>There’s a price on one of those slips, and it’s been changed since. The slip doesn’t know that.</p>
<p>So the easiest thing is a date. “This is good for a minute.” It’s called a <b>TTL</b>, time to live. After that, somebody has to ask again. And for that minute it may be wrong. Is that bad? For the number of likes, nobody will ever notice. For a price, maybe. For “is this person still allowed in here?”, think about it very carefully.</p>
<p>And then the minute’s over, and you go to ask, and the database is down. What now? You’re standing there with yesterday’s answer in your hand. Do you throw it away, and say “error”?</p>
<p>Amazon uses two dates. After the first one, try to get a new one. But if that doesn’t work, the old one will still do. And only after the <i>second</i> one is it really over. Those are called a soft and a hard TTL. So a database can be gone for half an hour, and hardly anybody will notice. It’s about ten lines of code.</p>

<h3>6. Delete it</h3>
<p>But if you’re the one who changes the price, then you <i>know</i> that the slip’s wrong. So first you change it in the database, and then you take care of the slip. And how? You could write the new price on it. Or you could tear it up.</p>
<p>Facebook tears it up. Always. Whoever needs it next will get a new one. And that sounds wasteful, because you had the new price in your hand.</p>
<p>So let’s look at what could go wrong. Ana makes it 20, and a moment later Ben makes it 25. In the database, first 20, then 25. And then both of them want to write it on the slip, and Ben’s a bit quicker. 25. And then Ana. 20. And now it says 25 in the database and 20 on the table, and that’ll stay there.</p>
<p>And if both of them had just torn it up? Tear it up once, tear it up twice. It doesn’t matter in which order, and it doesn’t matter how often. That’s why.</p>

<h3>7. And it still goes wrong</h3>
<p>So you’ve got it. Look on the table, ask the database, put it down. And when it’s changed: database first, and then tear it up. And it’s wrong, now and then, and nobody knows why. Read this slowly, line by line. There are two people, one who’s reading and one who’s writing.</p>
${run('Who’s right at the end, the database or the table?', `
db = {'price': 10}
table = {}
def show(who, what):
    print(f'{who:7} {what:25}',
          db['price'], table.get('price'))
print(f'{"":33} db table')
show('reader', 'finds nothing on the table')
seen = db['price']
show('reader', 'reads the database')
db['price'] = 20
show('writer', 'changes the price')
table.pop('price', None)
show('writer', 'tears up the slip')
table['price'] = seen
show('reader', 'puts down what he saw')
`)}
<p>The reader had got his 10 already. And then he was slow, for a moment. And in that moment, somebody changed the price and tore up a slip that wasn’t even there. And then he puts his 10 down, and he’s got the best of intentions.</p>
<p>And now it says 10 on the table, and nobody’s ever going to tear that up. At Facebook it’s called a <b>stale set</b>. If there’s a date on it, it’ll go away after a while. That’s why you always put a date on it, even if you think that you don’t need one.</p>

<h3>8. A ticket</h3>
<p>How would you repair that? It isn’t the reader’s fault. He doesn’t know. But the table could know! It was there when he found nothing. And it was there when somebody tore something up after that.</p>
<p>So when somebody finds nothing, he gets a ticket with a number on it. “You may bring me a new one.” If anybody tears up that slip in the meantime, the table crosses out the number. And then the reader comes, with his old 10. “Your ticket isn’t good any more.” And he goes away, and nobody’s been hurt.</p>
<p>It’s called a <b>lease</b>. And if it reminds you of something, you’re right. In the chapter about time there was a man who’d fallen asleep while he had the lock. It’s the same number, and the same idea.</p>

<h3>9. Five hundred at the door</h3>
<p>And that ticket can do something else. Your front page is asked for 500 times a second. And its minute’s just over. So the slip’s gone. What do the next 150 people do?</p>
${run('500 questions a second, and a new answer takes 0.3 seconds. The slip’s good for 10 seconds. How often’s the database asked in a minute, and how often ought it to be?', `
def minute(one_only, rate=500, slow=.3,
           good_for=10):
    made, going = -99, []
    asked = most = 0
    for i in range(rate * 60):
        t = i / rate
        for end in going:
            if end <= t: made = end
        going = [e for e in going if e > t]
        if t - made < good_for:
            continue            # on the table
        if one_only and going:
            continue            # please wait
        going.append(t + slow)
        asked += 1
        most = max(most, len(going))
    return asked, most
print('everybody asks:', *minute(False))
print('only one asks :', *minute(True))
`)}
<p>Nine hundred, and it should’ve been six. And what’s worse is the second number. A hundred and fifty at the same moment. All of them found nothing, and all of them ran off to the database, because none of them knew about the others. It’s called a <b>stampede</b>, or a thundering herd.</p>
<p>So the first one gets a ticket, and everybody else hears, “somebody’s on his way already, come back in a moment”. Or you give them the old slip. At Facebook they looked at some of the worst cases for a week. 17,000 questions a second at the peak without tickets, and 1,300 with them.</p>

<h3>10. There’s nothing here</h3>
<p>Somebody asks for user 99,999,999. There isn’t one. You look on the table: nothing. You ask the database: nothing. And what do you put on the table? Well, nothing.</p>
<p>And then he asks again. And again. There’s a robot somewhere that’s trying out all the numbers. And your wonderful cache lets every single one of them through.</p>
<p>So write a slip for that as well. “There’s nobody here. Good for ten seconds.” And the same if the database answers with an error. Otherwise you’ll be asking it ever more often, just when it’s ill. Amazon writes that they’ve had that one for real.</p>

<h3>11. In your own pocket</h3>
<p>Where <i>is</i> the table, by the way? You could keep it in the memory of your own program. It’s a dictionary. It’s as fast as it gets, and there’s nothing that you have to look after. And if there are forty servers, there are forty dictionaries. Somebody presses “reload”, and it’s the new price, and he presses again, and it’s the old one, and again, and it’s the new one. And after each release all forty are empty.</p>
<p>Or there’s one for all of them, on a computer of its own. That’s what Redis and Memcached are, and on AWS it’s called ElastiCache. Then everybody sees the same, and it survives your releases. But it’s one more thing that can break. And when it breaks, you’ll be tempted to write, “if the cache doesn’t answer, ask the database”. Think of the small database. Put a limit there.</p>
<p>A lot of people have both. A tiny one in the pocket for a second or two, and behind it the large one.</p>
${box('You’ve changed what’s written on the slips. There’s a new field in it. And while you’re releasing that, half of the servers are old and half of them are new. What can happen?', 'An old one reads a new slip, or a new one an old slip, and one of them falls over. So each has to put up with the other’s. Put a version into the key, and then they don’t even see each other’s. But then the table’s empty again for the new ones.')}

<h3>12. Around the corner</h3>
<p>Your server’s in Virginia, and somebody’s in Sydney. The light needs 80 milliseconds for one way, and nobody’s ever going to change that. So bring the slips to <i>him</i>. There’s a company with little computers in hundreds of cities, and they all keep slips of your pages. It’s called a <b>CDN</b>, and Amazon’s is CloudFront.</p>
<p>And how do you tell them what they may keep? With one line, in each answer that you send:</p>
${c(`Cache-Control: max-age=60,
               stale-while-revalidate=30`)}
<p>They may use it for 60 seconds. And for 30 seconds after that, they may still hand out the old one, while they’re fetching a new one behind the curtain.</p>
<p>If the ones in the cities ought to keep it longer than a browser does, there’s <code>s-maxage=600</code>. The <code>s</code> is for shared. But that one’s strict: by the standard, when the 600 seconds are over, a shared cache has to ask you first, and it may <i>not</i> hand out the old one in the meantime. So it’s one or the other. And read what your own CDN really does.</p>
<p>And there are two words that everybody mixes up. <code>no-store</code> means, don’t keep it. And <code>no-cache</code> means, you may keep it, but <i>ask me</i> each time whether it’s still right. And then I can say “304, nothing’s changed”, and that’s much shorter than sending it all again.</p>

<h3>13. Mine isn’t yours</h3>
<p>Ana opens “my orders”. And the computer in her city thinks, “what a nice page, I’ll keep that”. And then Ben opens “my orders”.</p>
<p>So everything that belongs to one person gets the word <code>private</code>. And the rule in the standard’s on your side: if somebody was logged in with an Authorization header, a shared cache may only keep it if you’ve said explicitly that it may. But if you’re using cookies, nobody’s going to help you.</p>
<p>And then ask yourself what’s written on the <i>outside</i> of the slip. If it’s only the address, then the German page and the English page are the same slip. If it’s too much, every slip’s used once, and you could leave it all.</p>

<h3>14. Never throw one away</h3>
<p>So you’ve changed your logo, and in two hundred cities there’s the old one, for another week. You could tell all of them to throw it away. That works, and it takes a while, and above a certain number it costs something.</p>
<p>But there’s a trick, and it’s so simple that it makes me happy. Don’t call it <code>logo.png</code>. Call it <code>logo.8f3a2c.png</code>, and that bit in the middle’s a hash of what’s in it. And then tell everybody that they can keep it for a year. If you change the logo, it has another name! And nobody’s got anything old under that name. Nobody has to throw away anything, ever.</p>
<p>The only thing that mustn’t be kept for long is the page that says which name it is. You’ve built that in the module about Git. Whatever’s named after its own content never changes.</p>
${more(`${a('https://aws.amazon.com/builders-library/caching-challenges-and-strategies/', 'What Amazon tells its own people')}, and ${a('https://pdos.csail.mit.edu/6.824/papers/memcache-fb.pdf', 'Facebook’s paper')}. Begin with section 3.2, now that you know what a ticket is.`)}

<h3>15. Saying it out loud</h3>
${ask('How would you add a cache to a read-heavy service?', 'First I’d measure: which questions repeat, how old an answer may be, and what the database could do alone. Then a side cache: read from it, on a miss read the database and store with an expiry; on a write, change the database, and delete the key after the commit. Against the herd, one fetch for each key, with the old value for the others. I store misses too, for a short time. And I watch the misses, and test what happens when it’s empty.', 'Why delete and not update?')}
${ask('How can a cache be wrong for ever, although you delete on every write?', 'A reader misses, reads the old value and is slow. A writer changes the row and deletes the key. Then the reader stores the old value, and nothing will remove it. Leases prevent that: the miss hands out a token, the delete makes it worthless, and the store’s refused. A version number that’s compared does the same. An expiry limits the damage, so I’d always set one. A replica that lags behind leads to the same thing.', 'And if the delete gets lost?')}
${ask('Your CDN shows one user another user’s page. What went wrong?', 'The answer was stored in a shared cache, although it belonged to one person, and the key didn’t contain who it was for. It should’ve been private or no-store. First I’d purge it and switch caching off for these paths, then look at who could have seen what, because that has to be reported. Afterward: private as the default for everything dynamic, caching only for paths on a list, and a test that asks with two different logins.', 'How would you still get personal pages fast?')}`,
project: { name: 'nearby', goal: 'A cache in front of a slow service, which survives being emptied, and can’t be made to lie.', stages: [
 ['l3', 'a slow service and a table', '<p>Write a small service that takes 300 milliseconds for each answer, and counts how often it’s been asked. And in front of it put a cache, in one file. Then send it a stream of questions, a few of them very popular. How many are missed?</p>', ['I’ve drawn the misses for five different sizes.', 'Somebody else can see from the picture how much room is enough.']],
 ['W2-2', 'try to make it lie', '<p>Now two kinds of people, a hundred of them, and they all do things at random times. Some read and some change something. And each time that somebody reads, compare it with what’s in the database. Do it first without tickets, until you’ve caught it lying. And then with them.</p>', ['I caught it, and I have the seed.', 'With tickets, it never lied in ten million steps.']],
 ['W2-3', 'in the browser', '<p>Put it behind HTTP, with the right words in <code>Cache-Control</code> and with an ETag. Open the network tab, and see which ones come out of the cache, and which get a 304. And give one picture a name with its hash.</p>', ['I can show all four cases in the network tab: used, asked and unchanged, asked and new, never stored.']],
 ['l14', 'pull the plug', '<p>Empty it, with a hundred people in there. Measure how long it takes until it’s calm again, with one fetch for each key, and without. And then write it up, with that curve.</p>', ['I have both curves.', 'The README says whether my cache is one that I could live without.']]] },
tasks: {
'W2-1': { title: 'Two dates and a pile', task: 'A table with little room, and two dates on each slip. If it’s full, whatever nobody’s looked at for the longest time goes.</p><p>There’s room for two. Put down a, put down b, look at a, put down c. Who’s gone? And then something that’s good for 10, and will do until 30. What do you say at 9, at 10 and at 30?',
  hints: ['A JavaScript <code>Map</code> keeps things in the order in which they were put in. So taking something out and putting it in again moves it to the end.', 'Don’t ask whether there’s a <i>value</i>, ask whether there’s an entry. The value may be 0.'],
  done: ['All checks pass.', 'I used it in my own service, and when the database was gone, it went on with the old values.'] },
'W2-2': { title: 'Your ticket isn’t good any more', task: 'Whoever finds nothing gets a number, and only with that number may he put something down. And if somebody tears up the slip in the meantime, the number’s worth nothing.</p><p>Go through the five lines from the page about the reader and the writer, with tickets this time. Who gets number 1? What happens to it when the slip’s torn up? And what does the table say at the end?',
  hints: ['For each key, remember the number that’s still good, and when you gave it out.', 'Tearing it up means: the value’s gone, and the number as well. Then the next one who asks gets a new one right away.'],
  done: ['All checks pass.', 'I ran it without the comparison of the numbers, and the last check caught an old value.'] },
'W2-3': { title: 'May I keep this?', task: 'You’re the little computer in Sydney. Here’s the line, and here’s how old it is. May you use it? Do you have to ask first? Or were you never allowed to keep it at all?</p><p>Do four of them on paper. <code>no-cache</code>. <code>private</code>, and you’re serving the whole city. <code>max-age=10, s-maxage=100</code>, and it’s 50 seconds old. And the same one in somebody’s browser.',
  hints: ['Take the line apart into words and numbers first, and only then decide.', 'Begin with “never”, then “ask”, then the ages. In that order no rule gets in another one’s way.'],
  done: ['All checks pass.', 'I looked at the headers of three websites that I use every day, and can say what each of them means.'] },
'W2-4': { title: 'With a pencil', task: 'Eight sums about what’s found and what isn’t.</p><p>To warm up: 95 percent are found, and there are 1,000 questions a second. So 50 a second get through to the database.',
  hints: ['Always work with what’s missed.'],
  done: ['I did all of them on paper first, and can explain the ones that I’d got wrong.'] },
'W2-5': { title: 'A shop, five times', task: 'A shop has a list on its front page, and it’s the same for everybody. It has pictures. It has a price for each thing, and somebody changes those a few times a day. It has a basket for each customer. And for each click it has to know what somebody’s allowed to do. There are 5,000 views a second in the evening, and the database can do 800 questions a second.',
  hints: ['For each of them, ask: what’s the worst that happens if it’s a minute old?'],
  done: ['I wrote it before I looked at the list, and marked it afterwards.'] } }
});
}
