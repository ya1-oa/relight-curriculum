// The cloud, W8: zones, regions and disasters (CP-0060). Written from: the Amazon Builders' Library on static stability and on shuffle sharding; AWS's papers on disaster recovery, on fault isolation and on cells.
{
const { run, runjs, more, a, ask, box, c, tab } = window.BOOKKIT;
NEWREF('static', 'Weiss and Furr, Static stability using Availability Zones (Amazon Builders’ Library)', 'https://aws.amazon.com/builders-library/static-stability-using-availability-zones/', 'Article', 'The first two thirds: control plane and data plane, and the two patterns. The rest is about how EC2 is built inside.');
NEWREF('shuffle', 'MacCárthaigh, Workload isolation using shuffle-sharding (Amazon Builders’ Library)', 'https://aws.amazon.com/builders-library/workload-isolation-using-shuffle-sharding/', 'Article', 'In full. It’s short, and the pictures are very good.');
NEWREF('drpaper', 'AWS, Disaster Recovery of Workloads on AWS: Recovery in the Cloud', 'https://docs.aws.amazon.com/whitepapers/latest/disaster-recovery-workloads-on-aws/disaster-recovery-options-in-the-cloud.html', 'Paper', 'The chapter about the four options.');
window.NEWMOD('W8', {
 level: 'L15', title: 'When a whole building goes dark: zones, regions and cells', track: 'Cloud', reads: ['static', 'shuffle', 'drpaper'],
 gate: ['All checks in the page pass.', 'You’ve restored your own data from a backup, somewhere else, with a stopwatch.'],
 viva: { q: '', points: ['Zones are close enough to copy to at once, and far enough apart to fail on their own; regions aren’t', 'Have enough in the other zones already; don’t count on starting new ones in the middle of a disaster', 'Control plane and data plane, and which of them a recovery needs', 'Shards, cells and shuffle sharding: how many people one bad customer or one bad release can hurt', 'How much may be lost, and how long may it take: two numbers, and the business decides them', 'Four ways, from a backup to two regions at work, and what each costs', 'Who decides to switch, how the old one is kept from writing, and that it’s practiced'] },
 ex: {
  'W8-1': { code: { contract: `<code>assign(names, workers, size, maxShared)</code>. Workers are the numbers 0 to <code>workers − 1</code>. In the order of <code>names</code>, give each customer <code>size</code> different workers. Of all possible sets, only those are allowed that share at most <code>maxShared</code> workers with each set that’s been given out already. Of these take the one whose workers have the fewest customers so far, added up; if several are equal, the one that comes first when you compare the sorted lists number by number. If none’s allowed, he gets <code>null</code>. → an object: name → sorted list of workers, or <code>null</code>. <code>hurt(sets, bad)</code>: the customer <code>bad</code> brings down all of his workers. → <code>{down, slow}</code>, two sorted lists of names, without <code>bad</code> and without those who’ve got <code>null</code>: <code>down</code> has no worker left, <code>slow</code> has lost some of them, but not all.`,
   stub: `function assign(names, workers, size, maxShared) {\n  const sets = {};\n  names.forEach((n, i) => { sets[n] = [i % workers]; });\n  return sets;\n}\nfunction hurt(sets, bad) {\n  return { down: [], slow: [] };\n}\n`,
   tests: [
    ['The first ones don’t meet at all', () => JSON.stringify(assign(['a', 'b', 'c'], 6, 2, 1)) === '{"a":[0,1],"b":[2,3],"c":[4,5]}'],
    ['28 pairs, and then it’s over', () => { const n = Array.from({ length: 30 }, (_, i) => 'c' + i), s = assign(n, 8, 2, 1), given = n.filter(x => s[x]); return given.length === 28 && new Set(given.map(x => s[x].join())).size === 28 && s.c28 === null && s.c29 === null }],
    ['Fairly spread', () => { const n = Array.from({ length: 12 }, (_, i) => 'c' + i), s = assign(n, 8, 2, 1), load = Array(8).fill(0); n.forEach(x => s[x].forEach(w => load[w]++)); return load.every(l => l === 3) }],
    ['Never more in common than allowed', () => { const n = Array.from({ length: 25 }, (_, i) => 'c' + i); for (const m of [0, 1, 2]) { const s = assign(n, 10, 3, m), g = n.filter(x => s[x]); if (g.length < 3) return false; for (const a of g) for (const b of g) if (a !== b && s[a].filter(w => s[b].includes(w)).length > m) return false } return true }],
    ['Who feels it?', () => { const s = { rose: [0, 7], rain: [0, 3], twin: [0, 3], sun: [3, 5], far: [1, 2], none: null }, h = hurt(s, 'rain'); return h.down.join() === 'twin' && h.slow.join() === 'rose,sun' }]] } },
  'W8-2': { code: { contract: `A system is an object: name → <code>{zones, needs, uses}</code>. <code>zones</code> says how many servers it has in which zone, such as <code>{a: 2, b: 2}</code>; <code>needs</code> is how many it takes to carry the load; <code>uses</code> is a list of names that it can’t work without. <code>standing(system, dead)</code>: the zones in the list <code>dead</code> are gone. Return the sorted names of those that go on working: enough servers left, and all of those it uses are working, too. (A name that isn’t in the system doesn’t work. If two use each other and both have enough servers, they go on.) <code>weak(system, name)</code>: the sorted zones for which it’s true that if only this one goes, <code>name</code> doesn’t work any more. <code>boot(system)</code>: everything’s off, and all servers are there again. Something can only be started when all of those it uses are running. Start one after the other, and always the one that comes first in the alphabet of all that can be started. → <code>{order, stuck}</code>, where <code>stuck</code> is the sorted rest.`,
   stub: `function standing(system, dead) {\n  return Object.keys(system).sort();\n}\nfunction weak(system, name) {\n  return [];\n}\nfunction boot(system) {\n  return { order: Object.keys(system).sort(), stuck: [] };\n}\n`,
   tests: [
    ['Two zones, and no room', () => { const s = { shop: { zones: { a: 2, b: 2 }, needs: 4, uses: [] } }; return standing(s, []).join() === 'shop' && standing(s, ['a']).length === 0 && weak(s, 'shop').join() === 'a,b' }],
    ['Three zones, half again as many', () => { const s = { shop: { zones: { a: 3, b: 3, c: 3 }, needs: 6, uses: ['db'] }, db: { zones: { a: 1, b: 1 }, needs: 1, uses: [] } }; return weak(s, 'shop').length === 0 && standing(s, ['a', 'b']).length === 0 && standing(s, ['a']).join() === 'db,shop' }],
    ['Somebody three steps away', () => { const s = { shop: { zones: { a: 3, b: 3 }, needs: 3, uses: ['pay'] }, pay: { zones: { a: 1, b: 1 }, needs: 1, uses: ['gate'] }, gate: { zones: { b: 1 }, needs: 1, uses: [] }, blog: { zones: { a: 1 }, needs: 1, uses: [] } }; return weak(s, 'shop').join() === 'b' && standing(s, ['b']).join() === 'blog' && weak(s, 'blog').join() === 'a' }],
    ['It runs, and can’t be started', () => { const s = { names: { zones: { a: 1 }, needs: 1, uses: ['login'] }, login: { zones: { a: 1 }, needs: 1, uses: ['names'] }, app: { zones: { a: 1 }, needs: 1, uses: ['login', 'disk'] }, disk: { zones: { a: 1 }, needs: 1, uses: [] } }, b = boot(s); return standing(s, []).length === 4 && b.order.join() === 'disk' && b.stuck.join() === 'app,login,names' }],
    ['In the right order', () => { const s = { a: { zones: { x: 1 }, needs: 1, uses: ['c'] }, b: { zones: { x: 1 }, needs: 1, uses: [] }, c: { zones: { x: 1 }, needs: 1, uses: ['d'] }, d: { zones: { x: 1 }, needs: 1, uses: [] }, e: { zones: { x: 1 }, needs: 1, uses: ['ghost'] } }, b = boot(s); return b.order.join() === 'b,d,c,a' && b.stuck.join() === 'e' && standing(s, []).join() === 'a,b,c,d' }]] } },
  'W8-3': { code: { contract: `<code>makeSwitch({observers, rounds, maxLag})</code> → <code>{active, epoch, tick(r), back(), may(region, epoch)}</code>. It starts with <code>active: 'a'</code> and <code>epoch: 1</code>. <code>tick({down, standbyOk, lag})</code> is called once a round: <code>down</code> is how many of the <code>observers</code> say that region a is gone. It returns <code>'stay'</code>, <code>'ask'</code> or <code>'go'</code>. Only if <i>more than half</i> of them say so, in <code>rounds</code> rounds in a row (this one counts), something happens: if <code>standbyOk</code> is true and <code>lag</code> is at most <code>maxLag</code>, then <code>'go'</code>, <code>active</code> becomes <code>'b'</code>, and <code>epoch</code> goes up by 1. Otherwise <code>'ask'</code>, and a person has to decide; nothing changes, and the next round counts on. Once b is active, <code>tick</code> always says <code>'stay'</code>. Only <code>back()</code>, which a person calls, makes a active again, with an epoch that’s 1 higher, and it begins to count at zero. If a is active already, <code>back()</code> does nothing. <code>may(region, epoch)</code>: is this region allowed to write? Only the active one with the present epoch.`,
   stub: `function makeSwitch({ observers, rounds, maxLag }) {\n  return {\n    active: 'a', epoch: 1,\n    tick(r) {\n      if (r.down > 0) { this.active = 'b'; return 'go'; }\n      this.active = 'a';\n      return 'stay';\n    },\n    back() {},\n    may(region, epoch) { return true; }\n  };\n}\n`,
   tests: [
    ['One of them has a bad line', () => { const s = makeSwitch({ observers: 5, rounds: 2, maxLag: 10 }); for (let i = 0; i < 9; i++) if (s.tick({ down: 2, standbyOk: true, lag: 0 }) !== 'stay') return false; return s.active === 'a' }],
    ['Only for a moment', () => { const s = makeSwitch({ observers: 3, rounds: 3, maxLag: 10 }), d = { down: 3, standbyOk: true, lag: 1 }, u = { down: 0, standbyOk: true, lag: 1 }; return [d, d, u, d, d].every(r => s.tick(r) === 'stay') && s.tick(d) === 'go' && s.active === 'b' && s.epoch === 2 }],
    ['Too much would be lost', () => { const s = makeSwitch({ observers: 4, rounds: 1, maxLag: 10 }); return s.tick({ down: 2, standbyOk: true, lag: 0 }) === 'stay' && s.tick({ down: 3, standbyOk: true, lag: 11 }) === 'ask' && s.tick({ down: 3, standbyOk: false, lag: 0 }) === 'ask' && s.active === 'a' && s.epoch === 1 && s.tick({ down: 3, standbyOk: true, lag: 10 }) === 'go' }],
    ['It doesn’t go back by itself', () => { const s = makeSwitch({ observers: 1, rounds: 2, maxLag: 9 }), d = { down: 1, standbyOk: true, lag: 0 }; s.back(); if (s.epoch !== 1) return false; s.tick(d); s.tick(d); for (let i = 0; i < 5; i++) if (s.tick({ down: 0, standbyOk: true, lag: 0 }) !== 'stay') return false; if (s.active !== 'b') return false; s.back(); return s.active === 'a' && s.epoch === 3 && s.tick(d) === 'stay' && s.tick(d) === 'go' && s.epoch === 4 }],
    ['The old one wakes up again', () => { const s = makeSwitch({ observers: 1, rounds: 1, maxLag: 9 }); const before = s.may('a', 1) && !s.may('b', 1); s.tick({ down: 1, standbyOk: true, lag: 0 }); const mid = !s.may('a', 1) && !s.may('a', 2) && s.may('b', 2); s.back(); return before && mid && s.may('a', 3) && !s.may('a', 1) && !s.may('b', 2) }]] } },
  'W8-4': { pset: { items: [
    { q: 'You need 24 servers at the busiest time. How many do you need in total, if they’re spread over 2 zones and one of them may fail?', ans: 48, tol: 0, sol: '24 in each.' },
    { q: 'And over 3 zones?', ans: 36, tol: 0, sol: '12 in each, so that two zones still have 24.' },
    { q: 'And over 4?', ans: 32, tol: 0, sol: '8 in each.' },
    { q: 'With 3 zones: how full may each server be at the busiest time at most, in percent, so that the other two can carry it all? Round down to a whole number.', ans: 66, tol: 0, sol: 'Two thirds.' },
    { q: '12 workers, and each customer gets 3 of them. How many different sets are there?', ans: 220, tol: 0, sol: '12 · 11 · 10 / 6.' },
    { q: 'A backup’s made every 6 hours, and making it takes half an hour; it holds what was there when it began. How many hours of work can be lost in the worst case?', ans: 6.5, tol: 0, sol: 'It’s gone just before the next one is finished. The last finished one shows how it was 6.5 hours ago.' },
    { q: 'The copy in the other region is 2 seconds behind, and there are 150 orders a second. How many orders are missing after a switch?', ans: 300, tol: 0, sol: '2 × 150. Somebody has to find those and sort them out, by hand or with a program.' },
    { q: 'The database is 2 TB (2,000 GB), and it’s restored with 250 MB a second. How many hours does that take? Round to one decimal.', ans: 2.2, tol: 0, sol: '2,000,000 / 250 = 8,000 seconds. And then the log since the backup has to be played on top.' }] } },
  'W8-5': { rubric: { given: `<p>A company that sells tickets has four systems. All of them run in one region, in three zones.</p>${window.BOOKKIT.tab(['', 'What it is', 'If it’s gone for an hour', 'If the last hour is lost'], [['Sale', 'tickets and payments, 40 orders a minute', '$60,000 less, and angry phone calls', 'people have paid and have no ticket'], ['Entrance', 'the scanners at the doors', 'queues in the rain, on show days only', 'a ticket could be used twice'], ['Program', 'the web pages about the shows, mostly read', 'annoying', 'somebody types two texts again'], ['Accounts', 'a report for the bookkeepers each night', 'nobody notices', 'it’s worked out again from the sales']])}<p>There’s $4,000 a month for all of it. Two full regions for everything would cost $31,000.</p>`, prompt: 'Somebody from the board asks, “What happens if the whole region’s gone?” For each of the four, write down how long it may be away and how much may be lost, and which of the four ways you’d take. What would you do first, with the money that there is? Who decides that it’s switched, and how do you find out if it works?', points: [
    'Two numbers for each system, with a reason from the table, and not the same for all', 'Sale: a running copy of the data and a small, running version of the rest (warm standby), since it’s about minutes and hardly anything may be lost', 'Names what’s missing after a switch (a few seconds of orders) and how those are found, for example by comparing with the payment company', 'Entrance: the scanners carry the list with them and work without a network; that’s better than a second region', 'Program: static files with a copy in another region, which costs little', 'Accounts: backup, or nothing, since it can be worked out again', 'Everything’s in code, and the switch doesn’t depend on creating lots of new things in the middle of a disaster', 'A person decides, with a written order, and one button; the old region can’t write any more', 'It’s practiced, for instance twice a year, with a stopwatch, and restoring the backup is part of it', 'Says what’s not covered for $4,000, openly'] } } }
}, {
why: `A digger cuts through a cable. A cooling system fails on the hottest day of the year. Or somebody presses the wrong button, and a whole data center’s dark. None of that has anything to do with your program, and it’ll take your program down with it, unless you’ve thought about it beforehand. You’ll work out what it costs to survive that. And you’ll see that it’s often not the digger at all, but one single customer, or one single release, that takes everybody down. There’s a beautiful trick against that, and it costs nothing. It follows two articles by engineers at Amazon, and their paper about disasters.`,
order: '1 2 3 4 W8-2 5 6 W8-1 7 8 9 10 11 W8-4 12 W8-3 W8-5 13 v',
lesson: `
<h3>1. Where is it, really?</h3>
<p>“In the cloud.” All right. But it’s a computer, and it’s standing in some hall, and the hall’s got an address and a power cable.</p>
<p>AWS says it like this. A <b>region</b> is a part of the world, like Northern Virginia or Ireland. And in each region there are several <b>Availability Zones</b>, and such a zone is one data center or a few, with its own power and its own cooling and its own lines. They’re up to a hundred kilometers apart. So a fire or a flood or a power cut should only ever hit one. And still they’re so close together that a message needs only a few milliseconds.</p>
<p>That’s well thought out, and you’ll need both halves. Far enough apart to break on their own. And close enough so that you can write something down in two of them at once, and wait for both before you say “saved”. Between two regions you can’t do that, or not without everybody noticing.</p>

<h3>2. Two thirds</h3>
<p>You need twelve servers at the busiest time. So you put four in each of three zones. Good, you’re spread out. And now one zone’s gone. How many are left?</p>
<p>Eight. And you need twelve. So the other eight drown, too, and now everything’s gone! You’ve spread it out, and it didn’t help you at all.</p>
<p>So you need six in each. Eighteen altogether, and that’s half again as many as you’d need. And on a normal day none of them may be more than two thirds full. Amazon does it exactly like that with its own services, and they say it with the same numbers.</p>
<p>And with only two zones you’d need twelve in each, twice as many. So three is cheaper than two. Funny, isn’t it?</p>

<h3>3. “Then we’ll just start some new ones”</h3>
<p>That’s what everybody says first. Why pay for six that are doing nothing? If a zone’s gone, we’ll start some in the other two. It only takes three minutes.</p>
<p>And who’s doing that at the same moment? <i>Everybody</i> who was in that zone. And the thing that starts servers for you is a complicated machine. It has to find a place, and a network, and a disk, and the rights, and then your server still has to fetch its program and its settings and its passwords from somewhere. Each of these has to work. Now, of all times, in the middle of a disaster.</p>
<p>Amazon’s people distinguish two halves in everything that they build. One half <i>changes</i> things: starting, deleting, setting up. That’s the <b>control plane</b>. And the other half does the daily work, and that’s the <b>data plane</b>. The first one’s much more complicated, so it breaks more often. So their rule is that what’s running has to go on running, even if nothing can be changed for a while. And that a rescue mustn’t need the first half. They call it <b>static stability</b>.</p>
<p>So do nothing, when it happens. It’s the best plan there is. But you’ve got to have paid for it before.</p>

<h3>4. The one thing in zone b</h3>
<p>So you’ve got eighteen servers in three zones. The database has a second one in another zone. You’re safe.</p>
<p>And then zone b’s gone, and nothing works. Why? Because there’s that one little thing that all of them need, and it was only ever in b. The gateway to the internet, through which all of them reach the payment company. Somebody set it up three years ago, in an afternoon. Or the cache. Or the machine with the scheduled jobs. Or the server that hands out the settings, and nobody can start without it.</p>
<p>You don’t find it by looking at each thing by itself. You’ve got to follow the lines: what does this one need, and what does that one need?</p>
<p>And there’s an even nastier one. Two services that need each other. Both are running, and it’s been fine for years. And then there’s a power cut, everything’s off, and it comes back on. And each of them’s waiting for the other one. You’ll never notice while it’s running. So in the next exercise you’ll look for both.</p>

<h3>5. It wasn’t a digger</h3>
<p>Now forget the building. One of your customers sends something that makes your program crash. Maybe it’s by accident, a file with a strange character. Worker number 1 takes it, and dies. So the work’s given to number 2. Dies. Number 3…</p>
<p>You’ve got eight workers, and in a few seconds all eight are gone, and with them all your customers. And it’s precisely <i>because</i> you’ve done it so well, and somebody else always takes over!</p>
<p>So don’t let everybody work for everybody. Divide the eight into four pairs, and each customer belongs to one pair. Now he takes down his pair, and with it a quarter of the customers. That’s much better. Can it be better still, with the same eight?</p>
${run('Everyone for everyone, or four fixed pairs, or each customer gets any two of the eight. What percentage of the others goes down with the bad one?', `
import random
rng = random.Random(1)
N, W = 2000, 8
def test(pick):
    sets = [pick() for _ in range(N)]
    bad = sets[0]
    gone = sum(s <= bad for s in sets[1:])
    part = sum(0 < len(s & bad) < len(s)
               for s in sets[1:])
    return (f'{gone/N*100:5.1f} % gone,'
            f'{part/N*100:5.1f} % lost one')
def pair():
    p = rng.randrange(4) * 2
    return {p, p + 1}
print('all    ', test(lambda: set(range(W))))
print('pairs  ', test(pair))
print('any two', test(
  lambda: set(rng.sample(range(W), 2))))
`)}
<p>With any two of eight, there are 28 different pairs. So only about one in 28 has exactly the same two as he does. Nearly half of the others have lost <i>one</i>. But they’ve got another one! And if their program simply tries the second one, they don’t notice anything at all.</p>
<p>And it costs nothing. It’s the same eight workers, only dealt out differently, like cards. That’s why it’s called <b>shuffle sharding</b>. And with more workers it gets so much better that it’s almost silly. Amazon’s DNS has 2,048 of them and gives each customer four. Count the possibilities, and there are 730 billion.</p>

<h3>6. Watertight</h3>
<p>That helps if the customer’s the problem. And if it’s <i>you</i>? You release something, and it’s wrong, and it’s wrong everywhere at the same time.</p>
<p>A ship has walls inside, from one side to the other. If there’s a hole, one room fills up with water, and the ship stays afloat. So build your whole system ten times. Ten small ones, each with its own servers and its own queue and its own database, and each has a tenth of the customers. They know nothing of each other. Such a small one is called a <b>cell</b>.</p>
<p>And a new version goes to cell 1 first. You wait an hour. If it breaks, nine tenths of the people haven’t noticed.</p>
<p>It’s got a second side to it, and I like that one even better. You know exactly how big a cell may get, because you’ve tested it until it broke. And when you grow, you don’t make anything bigger. You build another one, just like the last one. So you never come to a size that nobody’s ever seen before.</p>
<p>And what’s the price? There’s somebody in front who has to know which customer lives where, and he’s there for all of them. So he has to be as stupid as possible. And as soon as somebody says, “I’d like a list across all customers”, you’ve got a problem.</p>

<h3>7. Not all at once</h3>
<p>It’s the same thought for everything that you change. One server first. Then one zone, and never two zones on the same day, and that’s how Amazon does it with EC2. Then one region. And then the others.</p>
<p>And it goes for settings, too! It’s strange. People test their code for days, and then somebody changes one line in a settings file, and that’s everywhere within a second, because that’s considered practical. But it’s a change, and it can break everything just as well. So it has to go the same slow way.</p>

<h3>8. Light isn’t that fast</h3>
<p>Now the whole region. It’s rare. And if you want to be safe from it, you have to have everything a second time, far away. What does “far away” mean? From Virginia to Oregon it’s about 3,700 kilometers.</p>
${run('In glass, light does about 200,000 km a second. How many things can you do one after the other in a second, if each has to wait for an answer from over there?', `
c = 200_000            # km per second
for name, km in [('next zone', 50),
                 ('Oregon', 3_700),
                 ('Ireland', 5_500),
                 ('Sydney', 15_700)]:
    ms = 2 * km / c * 1000
    print(f'{name:10} {ms:6.1f} ms at least,'
          f' {1000/ms:5.0f} a second')
`)}
<p>And that’s in a straight line, and no cable’s straight. So it’s more, in reality. And nobody’ll ever fix that for you. No new hardware’s going to help.</p>
<p>So if you wait with each order until Oregon says “got it”, each order takes that much longer. And if you don’t wait, then Oregon’s always a little bit behind. And when Virginia disappears, that little bit has disappeared too. You can’t have both, and you’ve met that question before, with the copies of a database. It’s the same one, and it’s only farther away.</p>

<h3>9. Two numbers</h3>
<p>“It must never fail.” That’s what they’ll tell you, when you ask. Ask differently.</p>
<p>If it all burns down tonight, <i>how long</i> can you be without it? An hour? A day? That’s the <b>RTO</b>, the recovery time. And when it’s back, <i>how much of the work</i> may be missing? The last second? Or is yesterday evening good enough? That’s the <b>RPO</b>, the recovery point.</p>
<p>They’re two completely different things. A newspaper’s page has to be back quickly, and if the last comment’s missing, nobody cares. At the bookkeeper’s it’s the other way round. He can wait until Thursday. But not one line may be missing.</p>
<p>And then put a price next to it, and ask again. It’s amazing how quickly “never” turns into “well, until tomorrow morning”.</p>

<h3>10. Four ways</h3>
${tab(['', 'Over there, there’s', 'Back in', 'Costs'], [['<b>backup</b>', 'a copy of the data, and your code to build the rest', 'hours', 'next to nothing'], ['<b>pilot light</b>', 'the data, always up to date; everything else is ready and switched off', 'tens of minutes', 'a second database'], ['<b>warm standby</b>', 'everything’s running, only small', 'minutes', 'maybe a quarter more'], ['<b>both at work</b>', 'the same as here, and it’s got customers', 'next to nothing', 'twice as much, and a lot of thinking']])}
<p>AWS’s paper calls them that, too. The times are only rough, and yours depend on how big your database is. Measure it. And take a different one for each thing that you’ve got. The shop and the blog don’t need the same.</p>
<p>And careful. A copy that’s always up to date isn’t a backup! If somebody deletes the customers’ table, it’s gone over there, too. Half a second later. So you always need the first one as well, whatever else you do. With versions, and in an account to which the normal password doesn’t fit.</p>
<p>And a backup that you’ve never restored isn’t one either. It’s a file, and you hope.</p>

<h3>11. Both at work</h3>
<p>It sounds like the best. Two regions, and both of them have customers. If one fails, the other one simply takes all of them, and nothing’s ever idle.</p>
<p>And then Anna changes her address in Virginia, and at the same moment her husband changes it in Oregon. And both regions say “saved”. Who’s right? DynamoDB’s tables that span regions normally take the one who was last. So the other one’s change is gone, and he was told that it was saved. For an address, that may do. And for a stock of one single ticket?</p>
<p>So do it like this, if you can. Each customer has a home. Anna’s is Virginia, and everything about her is <i>written</i> there, no matter where she is. She may be read anywhere. Only if Virginia’s gone, her home moves. Then there’s never anything to argue about. It’s the cells from before, only farther apart.</p>

<h3>12. Who presses the button?</h3>
<p>Region a doesn’t answer. Is it gone? Or is your own line gone? You’ve met that question again and again, and it’s never had a good answer. So ask several who are standing in different places. And wait a bit.</p>
<p>And if you switch, the last two seconds are lost. So a false alarm costs real orders. That’s why AWS’s paper is careful about doing it all by itself. Often a person decides. But then it has to be <i>one</i> button, and everything behind it runs on its own. At four in the morning nobody should be reading a list with 30 steps in it.</p>
<p>And then the worst thing happens. Region a comes back! It doesn’t know anything. It thinks that it’s still the boss, and takes orders. Now there are two. So each time that you switch, a number goes up, and who comes with an old number may not write any more. It’s the same trick as with the lock.</p>
<p>And never let it switch <i>back</i> by itself. Otherwise it flaps to and fro all night. Look at it in the morning, over a coffee.</p>
<p>And practice it! Twice a year, on a Tuesday at ten, when everybody’s there. If you’re afraid to do it then, you know what it’ll be like at night.</p>
${more(`${a('https://aws.amazon.com/builders-library/static-stability-using-availability-zones/', 'The article about doing nothing')}, ${a('https://aws.amazon.com/builders-library/workload-isolation-using-shuffle-sharding/', 'the one about shuffling')}, and ${a('https://docs.aws.amazon.com/whitepapers/latest/disaster-recovery-workloads-on-aws/disaster-recovery-options-in-the-cloud.html', 'AWS’s four ways')}, with pictures of each.`)}

<h3>13. Saying it out loud</h3>
${ask('How would you make this service survive the loss of a zone?', 'Three zones, and each only loaded to two thirds, so that two can carry it all without starting anything new, because starting things depends on the control plane just when everybody needs it. The database has a synchronous standby in another zone. Then I look for hidden single points: gateways, caches, schedulers, whatever’s needed to start. And I test it by taking a zone away in daylight.', 'Isn’t it a waste to keep a third of it idle?')}
${ask('What’s shuffle sharding?', 'Each customer gets a small random set of the workers instead of all of them or a fixed group. A customer who kills his workers takes down only those who have exactly the same set, and with eight workers and sets of two that’s one in 28. All others still have at least one good worker, so they need retries. It uses the same hardware, and it gets better quickly with more workers.', 'When doesn’t it help?')}
${ask('Do we need a second region?', 'First I ask how long it may be down and how much may be lost, for each part of the system, and what that costs the business. Three zones cover most of what happens to a building. Against deleted data I need backups with versions in a separate account, and a second region doesn’t help there. If a region’s loss really has to be covered, I take the cheapest way that meets the two numbers, often a small running copy, and practice the switch.', 'They say, “both regions should take writes”.')}`,
project: { name: 'evacuation', goal: 'You take away a zone, a customer and a whole region from your own system, and it stays up, or you know for how long it doesn’t.', stages: [
 ['W8-2', 'the map', '<p>Draw one of your systems, with everything that it needs, and really everything: names, passwords, the place where the images come from. And write next to each one where it’s standing. Feed it to your program from the exercise.</p>', ['I found at least one thing that’s only there once.', 'I know if it could be started again from nothing.']],
 ['W8-1', 'the bad customer', '<p>Eight workers, a hundred customers, and one of them sends something that kills each worker who touches it. First let everybody work for everybody. And then shuffle, and let the clients try a second worker.</p>', ['I’ve got a picture of both, with the share of customers who got an answer.']],
 ['l10', 'from the ashes', '<p>Make a backup of your database. Delete the database. Yes, a test one. And now restore it on another computer, with a stopwatch.</p>', ['I’ve got two numbers now, and both are measured.', 'I wrote down each step that wasn’t in the list.']],
 ['W8-3', 'the button', '<p>Two copies of a small service, “two regions”, and one button that switches. And then let the old one wake up again and try to write.</p>', ['The old one can’t write any more.', 'The README says what’s lost when it’s switched, and how one finds it.']]] },
tasks: {
'W8-1': { title: 'Deal the cards', task: 'Give each customer a few workers, so that no two of them have too many in common, and no worker has too many customers. And then see who suffers when one of them goes wrong.</p><p>Six workers, and everybody gets two. The first one gets 0 and 1. The second gets 2 and 3, since nobody’s there yet. And the third one 4 and 5. And the fourth? Everybody has one now. So the first pair in the order that hasn’t been given out. 0 and 1 is gone. 0 and 2.',
  hints: ['First write something that lists all sets of a given size, in order. A small function that calls itself does it.', 'If you go through them in order, and only change your mind when one’s really <i>better</i>, then the first of the equal ones wins by itself.'],
  done: ['All checks pass.', 'I worked out on paper how many sets there are for 8 and 2, and for 100 and 5.'] },
'W8-2': { title: 'Take one away', task: 'Who goes on working if a zone’s gone? Which zone can you not do without? And could you start it all again from nothing?</p><p>The shop uses pay, and pay uses the gate, and the gate’s only in b. What happens if b goes? First the gate. So pay. So the shop, although it’s got three servers in a.',
  hints: ['Begin with everybody who’s got enough servers. Then throw out those who use somebody that isn’t in there. Again and again, until nothing changes any more.', '<code>boot</code> is the other way round. Begin with nobody, and add one at a time.'],
  done: ['All checks pass.', 'I can say why <code>standing</code> begins with all of them and <code>boot</code> with none.'] },
'W8-3': { title: 'One button', task: 'When do you switch, when do you ask, and who’s still allowed to write afterwards?</p><p>There are 4 observers, and 2 say it’s gone. Is that more than half? No. So stay. Then 3, but the copy’s too far behind. So ask. And then it’s caught up. Go.',
  hints: ['Count the rounds in a row. As soon as one isn’t clear, it’s zero again.', 'In <code>may</code> both things have to be right, the region and the number.'],
  done: ['All checks pass.', 'I know what’d happen if it went back by itself.'] },
'W8-4': { title: 'With a pencil', task: 'Eight sums. How many servers, how many sets, how much is lost, and how long it takes.</p><p>To warm up: you need 10 servers, and you’ve got 3 zones. So 5 in each, 15 altogether.',
  hints: ['If one of the zones is gone, the others have to have enough <i>together</i>.'],
  done: ['I did all of them on paper first, and can explain the ones that I’d got wrong.'] },
'W8-5': { title: '“And if the region’s gone?”', task: 'Somebody from the board wants to know. You’ve got one page and $4,000. Write it so that she understands it.',
  hints: ['Which of the four doesn’t need a second region at all?', 'Say what you <i>don’t</i> cover. She’ll trust you more for it.'],
  done: ['I wrote it before I looked at the list, and marked it afterwards.'] } }
});
}
