// The cloud, W9: the bill (CP-0060). Prices: AWS's public price list for US East (N. Virginia), on demand, files of December 2026 (pricing.us-east-1.amazonaws.com/offers/v1.0/aws/…).
{
const { run, runjs, more, a, ask, box, c, tab } = window.BOOKKIT;
NEWREF('awsprices', 'AWS, the price list as files (AWS Price List Bulk API)', 'https://docs.aws.amazon.com/awsaccountbilling/latest/aboutv2/using-the-aws-price-list-bulk-api.html', 'Documentation', 'How to fetch the prices of each service as a file. The numbers in this project were read from there in December 2026.');
NEWREF('wacost', 'AWS Well-Architected Framework, Cost Optimization Pillar', 'https://docs.aws.amazon.com/wellarchitected/latest/cost-optimization-pillar/welcome.html', 'Paper', 'To look things up in. The part about expenditure and usage awareness is the most useful.');
window.NEWMOD('W9', {
 level: 'L15', title: 'What does it cost? The bill as part of the design', track: 'Cloud', reads: ['awsprices', 'wacost'],
 gate: ['All checks in the page pass.', 'You can say what one order, or one user, costs you, and which line of the bill is the largest.'],
 viva: { q: '', points: ['You pay for time, for what’s kept, for requests, and for bytes that move', 'The surprises: gateways, traffic between zones and outward, logs', 'Work out where a function and a server cost the same', 'How full things are matters more than what they cost per hour', 'A promise for a year pays if it runs for more than one minus the discount', 'Cost for each order, not the whole sum; labels, and somebody who owns it', 'Saving has a price, too: hours of work, and safety'] },
 ex: {
  'W9-1': { code: { contract: `<code>tiered(amount, tiers)</code>: <code>tiers</code> is a list of <code>[up to, price]</code>, rising, and the last one goes up to <code>Infinity</code>. Each unit costs what the step says that it falls into; the first 100 in <code>[[100, 0], [Infinity, 2]]</code> are free, and only those above cost 2. Return the sum. <code>bill(usage, prices)</code>: both are objects with the same kind of names; <code>usage</code> says how much, and each price is a number or such a list of steps. → <code>{lines, total}</code>. <code>lines</code> is a list of <code>[name, cost, percent]</code>, the most expensive first, and equal ones by the alphabet; the cost rounded to cents, and the percentage of the total rounded to a whole number (0 if the total’s 0). <code>total</code> is the sum of the rounded costs, rounded to cents again. If something’s used that has no price, throw an <code>Error</code> with its name in the message. It’s the worst thing that can happen to a bill, that something’s missing and nobody says so.`,
   stub: `function tiered(amount, tiers) {\n  const t = tiers.find(([upTo]) => amount <= upTo);\n  return amount * t[1];\n}\nfunction bill(usage, prices) {\n  return { lines: [], total: 0 };\n}\n`,
   tests: [
    ['Step by step', () => tiered(50, [[100, 0], [Infinity, 2]]) === 0 && tiered(150, [[100, 0], [Infinity, 2]]) === 100 && Math.abs(tiered(60000, [[10240, .09], [51200, .085], [Infinity, .07]]) - (921.6 + 3481.6 + 616)) < 1e-6],
    ['Right on the edge', () => tiered(0, [[10, 1], [Infinity, 5]]) === 0 && tiered(10, [[10, 1], [Infinity, 5]]) === 10 && tiered(11, [[10, 1], [Infinity, 5]]) === 15],
    ['The largest one first', () => { const b = bill({ hours: 1460, out: 300, logs: 180 }, { hours: .02, out: [[100, 0], [Infinity, .09]], logs: .5 }); return JSON.stringify(b) === '{"lines":[["logs",90,66],["hours",29.2,21],["out",18,13]],"total":137.2}' }],
    ['Equal ones, and nothing at all', () => { const b = bill({ b: 1, a: 1, c: 0 }, { a: 2, b: 2, c: 9 }); return b.lines.map(l => l[0]).join() === 'a,b,c' && b.total === 4 && JSON.stringify(bill({ x: 0 }, { x: 1 })) === '{"lines":[["x",0,0]],"total":0}' }],
    ['No price? Say so', () => { try { bill({ gateway: 3 }, { hours: 1 }); return false } catch (e) { return e instanceof Error && e.message.includes('gateway') } }]] } },
  'W9-2': { code: { contract: `An option is <code>{name, fixed, per, holds}</code>: <code>fixed</code> dollars a month for each piece, <code>per</code> dollars for each million requests, and each piece <code>holds</code> so many millions a month (<code>Infinity</code> is allowed). <code>cost(option, load)</code>: for <code>load</code> millions of requests a month. You need as many pieces as it takes, and at least one. <code>cheapest(options, load)</code> → the name of the cheapest; if equal, the one that’s further ahead in the list. <code>switches(options, max)</code>: go through the loads 0, 1, 2 up to <code>max</code> and return a list of <code>[load, name]</code>: who’s the cheapest at 0, and then each load at which somebody else takes over.`,
   stub: `function cost(option, load) {\n  return option.fixed + option.per * load;\n}\nfunction cheapest(options, load) {\n  return options[0].name;\n}\nfunction switches(options, max) {\n  return [[0, cheapest(options, 0)]];\n}\n`,
   tests: [
    ['At least one, and then another', () => { const t = { name: 't', fixed: 30, per: .5, holds: 10 }; return cost(t, 0) === 30 && cost(t, 10) === 35 && cost(t, 11) === 65.5 && cost({ name: 'f', fixed: 0, per: 2, holds: Infinity }, 7) === 14 }],
    ['Which one?', () => { const o = [{ name: 'f', fixed: 0, per: 2, holds: Infinity }, { name: 't', fixed: 30, per: 0, holds: 100 }]; return cheapest(o, 0) === 'f' && cheapest(o, 15) === 'f' && cheapest(o, 16) === 't' && cheapest([o[1], o[0]], 15) === 't' }],
    ['To and fro', () => { const o = [{ name: 'f', fixed: 0, per: 2, holds: Infinity }, { name: 't', fixed: 30, per: 0, holds: 20 }]; return JSON.stringify(switches(o, 50)) === '[[0,"f"],[16,"t"],[21,"f"],[31,"t"],[41,"f"],[46,"t"]]' }],
    ['Three of them', () => { const o = [{ name: 'small', fixed: 10, per: 1, holds: 1000 }, { name: 'f', fixed: 0, per: 3, holds: Infinity }, { name: 'big', fixed: 100, per: .1, holds: 1000 }]; return JSON.stringify(switches(o, 200)) === '[[0,"f"],[5,"small"],[101,"big"]]' }]] } },
  'W9-3': { code: { contract: `<code>whoPays(lines)</code>. Each line of the bill is <code>{cents, team}</code>, in whole cents; for things that all of them use, <code>team</code> is <code>null</code>. Everybody pays for his own lines, and what’s left is split up in the same proportion as those. (If nobody has any lines of his own that cost something, split it evenly among the teams that appear; if no team appears at all, return <code>{nobody: sum}</code>, or <code>{}</code> if the sum’s 0.) Everything in whole cents, and the sum has to be <i>exactly</i> the sum of the bill: give each his share rounded down, and hand out the remaining cents one by one, to those whose cut-off part was the largest, and if equal, by the alphabet. → an object: team → cents. <code>perUnit(cents, units)</code> → dollars for 1,000 units, rounded to four decimals, or <code>null</code> if there are none.`,
   stub: `function whoPays(lines) {\n  const pay = {};\n  for (const l of lines) pay[l.team] = (pay[l.team] || 0) + l.cents;\n  return pay;\n}\nfunction perUnit(cents, units) {\n  return cents / units;\n}\n`,
   tests: [
    ['In proportion', () => { const p = whoPays([{ cents: 6000, team: 'shop' }, { cents: 2000, team: 'blog' }, { cents: 4000, team: null }]); return p.shop === 9000 && p.blog === 3000 && Object.keys(p).length === 2 }],
    ['Not one cent lost', () => { const p = whoPays([{ cents: 100, team: 'c' }, { cents: 100, team: 'a' }, { cents: 100, team: 'b' }, { cents: 100, team: null }]); return p.a === 134 && p.b === 133 && p.c === 133 }],
    ['Who had the most cut off?', () => { const p = whoPays([{ cents: 10, team: 'a' }, { cents: 35, team: 'b' }, { cents: 55, team: 'c' }, { cents: 5, team: null }, { cents: 4, team: null }]); return p.a === 11 && p.b === 38 && p.c === 60 }],
    ['Odd cases', () => { const e = whoPays([{ cents: 0, team: 'b' }, { cents: 0, team: 'a' }, { cents: 5, team: null }]); return e.a === 3 && e.b === 2 && JSON.stringify(whoPays([{ cents: 7, team: null }])) === '{"nobody":7}' && JSON.stringify(whoPays([])) === '{}' }],
    ['Always the whole bill', () => { let s = 9; const r = n => (s = s * 16807 % 2147483647) % n; for (let k = 0; k < 200; k++) { const l = Array.from({ length: 1 + r(12) }, () => ({ cents: r(5000), team: [null, 'a', 'b', 'c', 'd'][r(5)] })), p = whoPays(l); if (Object.values(p).reduce((x, y) => x + y, 0) !== l.reduce((x, y) => x + y.cents, 0) || Object.values(p).some(v => !Number.isInteger(v))) return false } return true }],
    ['For a thousand of them', () => perUnit(123456, 90000) === 13.7173 && perUnit(5, 0) === null && perUnit(0, 10) === 0]] } },
  'W9-4': { pset: { items: [
    { q: 'A NAT gateway costs $0.045 an hour. You’ve got one in each of 2 zones. How many dollars is that in a month with 730 hours, before a single byte’s gone through?', ans: 65.7, tol: 0.01, sol: '2 × 730 × 0.045.' },
    { q: 'And each GB that goes through costs $0.045, too. Your servers fetch 3,000 GB a month from S3 that way. How many dollars? (And with a gateway endpoint for S3 it’d be nothing.)', ans: 135, tol: 0, sol: '3,000 × 0.045.' },
    { q: 'Between two zones a GB costs $0.01 on the way out and $0.01 on the way in. Two services send each other 5,000 GB a month across zones. Dollars?', ans: 100, tol: 0, sol: '5,000 × 0.02.' },
    { q: 'Your logs: 20 GB a day, for 30 days, and $0.50 for each GB that’s taken in. Dollars a month?', ans: 300, tol: 0, sol: '600 × 0.5.' },
    { q: '500 items of 1 KB are written each second to a DynamoDB table on demand, day and night, for 30 days. A million writes cost $0.625. Dollars?', ans: 810, tol: 0, sol: '500 × 86,400 × 30 = 1,296 million.' },
    { q: 'The same with provisioned capacity: one unit (1 write a second) costs $0.00065 an hour. You want to be only 70 percent full, so you take 715 units. Dollars for 720 hours? Round to whole dollars.', ans: 335, tol: 0.6, sol: '715 × 0.00065 × 720 = 334.6. It’s less than half, but only because the traffic’s so even.' },
    { q: 'Somebody offers 30 percent off if you promise to pay for every hour of the whole year. What percentage of the hours must you really need it, so that it’s worth it?', ans: 70, tol: 0, sol: 'You pay 70 percent of the full price for all hours. Without the promise you’d pay for those that you use.' },
    { q: 'You could save $45 a month, and it takes a programmer 3 days. A day costs the company $600. After how many months is it even?', ans: 40, tol: 0, sol: '1,800 / 45. In three years and four months, nobody will know that service any more.' }] } },
  'W9-5': { rubric: { given: `<p>A company with 20 people. The bill was $5,100 in September and $9,400 in December. In the same time the orders went from 210,000 to 260,000 a month.</p>${window.BOOKKIT.tab(['', 'September', 'December'], [['Servers (12 large ones, 9 percent busy on average, 31 at the most)', '$1,000', '$1,000'], ['Database, with a second one in another zone', '$1,150', '$1,150'], ['NAT gateways, hours and data', '$420', '$1,980'], ['Logs', '$610', '$2,720'], ['Traffic between zones', '$180', '$640'], ['Traffic out to the customers', '$700', '$860'], ['Disks that aren’t attached to anything, and old snapshots', '$390', '$400'], ['A copy of everything for testing, runs day and night', '$650', '$650']])}<p>In October a new service went live. It fetches all the pictures from S3, makes small ones, and writes a line for each. In November somebody turned on the detailed logs to look for a bug.</p>`, prompt: 'Your boss says, “That’s nearly twice as much. Move to something cheaper.” What do you answer? Work out what’s happened, line by line. What would you do today, this month, and not at all? And what has to change so that it doesn’t take three months next time until somebody notices?', points: [
    'Cost per 1,000 orders: from about $24 to about $36, so growth explains only a small part', 'The jump is in three lines that belong together: NAT, logs and traffic between zones, together about $4,100 of the $4,300', 'NAT: the pictures are fetched through the gateway; an S3 gateway endpoint takes that away, today', 'Logs: turn the detailed ones off, set a time after which they’re deleted, one line for a hundred', 'This month: fewer or smaller servers (31 percent at the most) without giving up the room for a zone that fails; the test system off at night and at weekends; delete the unattached disks after a look', 'The second database stays; that’s safety, and not waste', 'No move to somewhere else: it’d cost months, and the mistakes would move along', 'Says roughly what each step saves, and does the largest and easiest first', 'Labels for each service, an alarm on the daily cost, and somebody who looks at it each week; the new service’s cost is worked out before it goes live'] } } }
}, {
why: `You’ve built something, and it works, and it’s fast, and it survives a fire. And at the end of the month there’s a letter, and it says $9,400. Nobody expected that. And nobody can say where it comes from! In the cloud, each line that you write has a price, and some of the most harmless ones are the most expensive. So here you’ll learn to work it out beforehand, on the back of an envelope. And you’ll learn to read such a bill like a detective. All prices in here are real ones, from AWS’s own list, for Northern Virginia in December 2026. They’ll have changed when you read this. How one works with them won’t.`,
order: '1 2 3 W9-1 4 5 6 7 W9-2 8 9 10 W9-4 11 W9-3 12 W9-5 13 v',
lesson: `
<h3>1. Four kinds of things</h3>
<p>There are hundreds of services, and each has a price list that’s several pages long. But they only ever want money for four kinds of things.</p>
<p>For <b>time</b>. Something’s running, and it doesn’t matter if it’s doing anything. For what’s <b>kept</b>, by the gigabyte and the month. For each <b>request</b>. And for bytes that <b>move</b>.</p>
<p>The first one’s the one that everybody thinks of. The last one’s the one that nobody thinks of.</p>
<p>So when you draw a system, you can write one of these four words next to each box and each line. And especially next to the lines! Then you already know where to look.</p>

<h3>2. Take a guess</h3>
<p>Here’s a small shop. Two containers, a small database with a second one in another zone, a load balancer in front. It’s all in a private network, and so there’s a gateway in each of the two zones, so that the containers can get out. It writes 6 GB of logs a day, and sends 250 GB a month to its customers.</p>
<p>What costs the most? Put them in order, before you go on. Really, write it down. Containers, database, load balancer, gateways, logs, traffic.</p>

<h3>3. And now with a pencil</h3>
${run('The prices are from AWS’s list. Was your order right?', `
H = 730                # hours a month
lines = {
 'containers': 2*H*(.5*.03238 + 1*.00356),
 'database x2': H*.129 + 50*.23,
 'load balancer': H*.0225 + H*1*.008,
 'gateways': 2*H*.045 + 400*.045,
 'logs': 6*30*.50,
 'traffic out': (250-100)*.09,
}
total = sum(lines.values())
for name, usd in sorted(lines.items(),
                        key=lambda x: -x[1]):
    print(f'{name:14}\${usd:7.2f}'
          f'{usd/total:5.0%}',
          '#' * round(usd/5))
print(f'{"together":14}\${total:7.2f}')
`)}
<p>The thing that does all the work, your program, costs less than a tenth! And its <i>diary</i> costs three times as much as itself. And the two gateways, which you’d probably forgotten all about, cost three times as much, too.</p>
<p>It’s only a small shop, so who cares about ninety dollars. But it’s the same when it’s a hundred times as big. Then it’s nine thousand, for lines that nobody’s ever going to read.</p>
<p>It doesn’t have to be like that in yours. Maybe with you it’s the database. But you don’t <i>know</i> until you’ve worked it out, and that took twelve lines.</p>

<h3>4. The door in the wall</h3>
<p>Why are those gateways so expensive? Your containers are in a private network, and that’s how it should be. And if they want to reach somebody outside, they go through a <b>NAT gateway</b>. It costs 4.5 cents an hour, just for being there. And another 4.5 cents for each gigabyte that goes through.</p>
<p>And now one of your programs fetches pictures from S3. S3 belongs to AWS, it’s standing practically next door. But its address is a public one. So every single picture goes out through the door, and in again. And you pay for it, as if it had come from the other end of the world.</p>
<p>There’s a thing for that, a <b>gateway endpoint</b>. It’s a shortcut from your network straight to S3, and there’s another one for DynamoDB. It’s a few lines in your Terraform. And it costs nothing, and that’s no joke. It’s the best deal in the whole price list, and you’ll look for it first, each time that you see someone else’s bill.</p>

<h3>5. Across the street</h3>
<p>You’ve put everything in three zones, like a good child. And so your web server in a asks the cache in b, and the cache asks the database in c. And each gigabyte that goes from one zone to another costs one cent on the way out and one on the way in.</p>
<p>Two cents. That’s nothing. And then think about who talks to whom, and how often, and that each message goes there and back. For things that copy a lot, like a cluster with three copies of everything, it can be the largest line of all.</p>
<p>So let those who talk a lot sit in the same zone, if you can. There’s one in each, so ask the one next to you, and only go across the street if he doesn’t answer. It’s quicker, too. But don’t pull everything into one zone because of two cents. You know what that’d cost you.</p>

<h3>6. Out to the people</h3>
<p>Coming in is free. Going out costs 9 cents a gigabyte, after the first hundred each month. So a picture of 3 MB that’s seen a million times is 3,000 GB. That’s about 260 dollars. For one picture!</p>
<p>So make it smaller. That’s all. 300 KB instead of 3 MB, and nobody’ll see any difference on a phone, and it’s 18 dollars, and it’s there ten times as quickly. Turn on compression for everything that’s text. And let the browser keep what it’s already got, and you’ve learned how that works. What isn’t sent costs nothing.</p>
<p>It’s so nice when quick and cheap are the same thing. It happens more often than you’d think.</p>

<h3>7. A function, or something that’s always on?</h3>
<p>I owe you that one, from the project with the functions. A function costs only when it’s called. A container costs always. So when there’s little going on, the function’s cheaper, and when there’s a lot, the container is. And where’s the point in between?</p>
${run('Each request takes 0.2 s with half a GB. At how many a month does it flip, and how many a second is that?', `
# a million requests, in dollars
run_it = .2 * .5 * 13.3334   # GB-seconds
call   = .20
front  = 1.00                # HTTP API
per_m = run_it + call + front
# always on: 2 containers, 1 CPU and
# 2 GB each, and a load balancer
box = 730 * (.03238 + 2 * .00356)
fixed = 2 * box + 730 * (.0225 + .008)
print(f'function: \${per_m:.2f} a million')
print(f'always on: \${fixed:.0f} a month')
m = fixed / per_m
print(f'the same at {m:.0f} million a month')
print(f'that is {m*1e6/730/3600:.0f} a second')
for load in (1, 10, 100):
    print(f'{load:4} million:'
          f' \${load*per_m:7.0f} or \${fixed:.0f}')
`)}
<p>About twelve a second, on average, day and night. Most things that somebody builds never get there. And at a hundred million, the function costs about three times as much.</p>
<p>But look at what’s in that sum, and what isn’t. The two containers have to manage it, and if not, you need a third one. And if the traffic comes in jumps, the average tells you nothing. And somebody has to look after the containers, and that isn’t in there either. Move one of the numbers a little, and the point’s somewhere else entirely. So don’t remember the twelve. Remember how it’s worked out.</p>

<h3>8. Nine percent</h3>
<p>People argue for hours about whether this machine’s five percent cheaper than that one. And it’s standing there, and it’s nine percent busy.</p>
<p>What does a used hour cost? If it’s 8 cents an hour and it’s one tenth full, then the part that you’re really using costs 80. So fill it up! Take one that’s half as big. Put two things on the same one. Let the number of them follow the traffic. And the copy for testing, which nobody needs at night and at the weekend, can be off then. A week has 168 hours, and people work in about 50 of them. So that’s two thirds off, for one line in a timetable.</p>
<p>But look at the <i>highest</i> point before you do that, and not only at the average. And leave room for the zone that might fail. That room isn’t waste, you’ve decided on it.</p>

<h3>9. I promise</h3>
<p>If you promise that you’ll take it for a year, or for three, it’s cheaper. At AWS that’s called Savings Plans, or reserved. How much cheaper depends on what it is and for how long. And when’s it worth it?</p>
<p>Say there’s a third off. Then you pay two thirds, <i>always</i>, whether you need it or not. So if you need it for more than two thirds of the time, you win. And if it’s less, you lose. That’s the whole calculation.</p>
<p>So promise only the part that’s always there, even on the quietest night. And the rest comes and goes at the full price. And first clean up, and promise afterwards. Otherwise you’ve just promised to pay for your waste for three years.</p>
<p>And there’s a third way. AWS sells what’s standing around right now, very cheaply, and takes it back whenever it likes, with two minutes’ notice. That’s called <b>spot</b>. So don’t put your database on it. But if you’ve got a pile of pictures to make smaller, and each can be done again if it’s interrupted? You’ve built exactly that, with the queue.</p>

<h3>10. In the cellar</h3>
<p>You delete a server. And its disk stays. Nobody told you, and it’s 8 cents a gigabyte, each month, forever. And the snapshots that somebody made before an update, two years ago. And the logs, which are kept until the end of time unless you say something else. And the address that isn’t used by anything, and it costs as much as one that is.</p>
<p>So once a month, go down into the cellar with a flashlight. It’s one script: everything that isn’t attached to anything. And for S3, write a rule into your Terraform. After thirty days to a cheaper shelf, and after a year into the bin. Then it cleans up by itself.</p>
<p>And be careful with the cheap shelves. Storing costs hardly anything there, and <i>fetching</i> it does, and for some of them you’ve got to pay for a minimum time. Work it out with how often you’ll really look at it.</p>

<h3>11. Is that a lot?</h3>
<p>The bill’s gone from five thousand to nine thousand. Is that bad? You can’t say! If you’ve got three times as many customers, it’s wonderful.</p>
<p>So divide. What does one <i>order</i> cost? Or one user for a month, or a thousand pictures. That number should go down as you grow, or at least stay where it is. If it goes up, something’s wrong, and you’ll see that in a week, and not after three months. And now you can also talk about it with somebody who sells things. “Each order costs us three cents in computers, and we earn four dollars with it.” Then maybe you needn’t do anything at all.</p>
<p>And for that you’ve got to know what belongs to what. So put a label on each thing, with the service and the team, and have your Terraform refuse whatever has none. And what everybody uses together, you split up. And that has to come out to the cent, because otherwise you’ll be talking about the missing cent for an hour. It’s always like that.</p>

<h3>12. Three days for forty dollars</h3>
<p>And now stop. It’s fun, and you can lose yourself in it.</p>
<p>If you save forty-five dollars a month, and it’s taken you three days, then the company’s paid more for it than it’ll ever get back. And while you were at it you’ve built something that’s harder to understand, and the next one will lose another day. That’s not saving.</p>
<p>So always take the largest line, and then the easiest step. Often there are two or three things that make up most of it, and you’ll find them in an afternoon. Everything else, leave alone. And never save where you’ve bought safety. The second database looks like pure waste. Every month, until that one day.</p>
<p>And set an alarm, today, before you create anything else. On your own account. Ten dollars. You’ll get an email. It comes half a day late, because they only count a few times a day, so it’s a smoke alarm and not a fuse. But it’s so easy to try something on a Sunday, and forget it, and it goes on running.</p>
${more(`${a('https://calculator.aws/', 'AWS’s own calculator')}, if you don’t want to do it by hand, ${a('https://docs.aws.amazon.com/cost-management/latest/userguide/budgets-managing-costs.html', 'how to set that alarm')}, and ${a('https://docs.aws.amazon.com/vpc/latest/privatelink/gateway-endpoints.html', 'the shortcut to S3')}.`)}

<h3>13. Saying it out loud</h3>
${ask('What will this design cost?', 'I go through the boxes and the lines: what runs by the hour, what’s stored, how many requests, and how many bytes cross a zone, a gateway or leave for the internet. With the traffic that we’ve estimated, I work out each to one digit, and usually two or three lines make up most of it. Then I divide by the number of orders, so that we can see if it fits the business, and I say which number I’m least sure of.', 'The traffic gets ten times bigger. Which line grows the fastest?')}
${ask('When would you use Lambda, and when containers, if you only look at the cost?', 'Lambda costs nothing at rest and a fixed amount for each call, while containers cost the same all day. So I work out the crossover: the monthly cost of the smallest safe set of containers, divided by the cost of a million calls. Below that, and for traffic in jumps, functions win. Well above it, with steady traffic, containers do. And then I add what the sum leaves out, which is the work to run them.', 'Each request waits 800 ms for another service. What changes?')}
${ask('The cloud bill has doubled. What do you do?', 'First cost per order, to see if it’s growth. Then the difference line by line between the two months, and what was released in between. The usual suspects are logs, gateways, traffic between zones and things that nobody uses. I fix the largest and easiest first, and leave redundancy alone. And then labels, an alarm on the daily cost, and a weekly look, so that it’s noticed in days.', 'Finance wants to cut the second database.')}`,
project: { name: 'receipt', goal: 'You know what your project costs before it runs, and you find the three lines that matter in somebody else’s bill.', stages: [
 ['l3', 'the envelope', '<p>Take one of your own projects, and work out what it’d cost for a thousand users, and for a million. By hand first, with the four words at each box and each line. And then put the same into AWS’s calculator, and see how far off you were.</p>', ['I was less than twice off, or I know why not.', 'I know my largest line.']],
 ['W9-1', 'the program', '<p>A little tool that reads your numbers from a file and the prices from another one, and prints the bill with the largest first. Fetch the prices from AWS’s list, so that they’re right next year, too.</p>', ['If a price is missing, it says so and stops.', 'The README has the bill of one of my projects.']],
 ['l10', 'the cellar', '<p>A script that only looks, and never deletes: disks and addresses that aren’t attached, snapshots older than a year, logs without an end. If you haven’t got an account, let it read a file that you’ve made up, in the form in which AWS answers.</p>', ['It can’t delete anything, and that’s on purpose.', 'I’ve got an alarm on my own account.']],
 ['W9-5', 'the letter', '<p>Write to the boss. One page: what’s happened, what you’re doing today, what you’re doing this month, and what you’re not doing and why.</p>', ['There’s a number in each sentence that needs one.', 'Somebody who isn’t a programmer read it and understood it.']]] },
tasks: {
'W9-1': { title: 'The receipt', task: 'Work out a bill, with steps in the price, and the largest line first.</p><p>The first 100 GB are free, and after that it’s 9 cents. 300 GB. So 200 × 0.09, and that’s 18. And not 27.',
  hints: ['For each step: how much of the amount falls into it? From where the last one ended to where this one ends, or to the amount.', 'Round each line first, and add up the rounded ones. Otherwise somebody will add up your receipt by hand and get something else.'],
  done: ['All checks pass.', 'I fed it with the shop from the text and got the same.'] },
'W9-2': { title: 'Where does it flip?', task: 'Several ways to do the same thing, with a fixed part and a part for each request. Which one’s the cheapest, for how much traffic?</p><p>A function for 2 dollars a million, or a container for 30 that holds 20 million. At 15 million it’s the same. At 16 it’s the container. And at 21 you need a second container. 60 dollars, or 42?',
  hints: ['<code>Math.ceil</code> tells you how many pieces. And what does it say for 0?', 'In <code>switches</code>, remember who was the cheapest the last time, and only write something down when it’s someone else.'],
  done: ['All checks pass.', 'I put in the real numbers from the text, and a container that can only manage 20 million.'] },
'W9-3': { title: 'Who pays for the hallway?', task: 'Each team pays for its own, and everybody pays for what’s shared. And at the end it has to come out to the cent.</p><p>Three teams with a dollar each, and a shared dollar. 33 cents each. And one cent’s left. Who gets it?',
  hints: ['Shared · own / sum of all own. Cut it off, and remember what you’ve cut off.', 'To compare the cut-off parts without rounding errors, use whole numbers: <code>(shared * own) % sum</code>.'],
  done: ['All checks pass.', 'I know why simple rounding doesn’t come out right.'] },
'W9-4': { title: 'With a pencil', task: 'Eight sums with real prices.</p><p>To warm up: a public address costs half a cent an hour. So in a month with 730 hours, $3.65.',
  hints: ['A day has 86,400 seconds. Round it to 86,000 while you’re checking, and you’ll see at once if you’re off by a factor of ten.'],
  done: ['I did all of them on paper first, and can explain the ones that I’d got wrong.'] },
'W9-5': { title: '“Nearly twice as much”', task: 'Here’s the bill. Be a detective. What changed, when, and who did it?',
  hints: ['First divide by the orders.', 'Which lines have grown, and which haven’t? What do those that have grown have in common?'],
  done: ['I wrote it before I looked at the list, and marked it afterwards.'] } }
});
}
