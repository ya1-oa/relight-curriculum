// "Better programs", written from the first line to the last (CP-0046): P1 Python, P4 design, P3 JavaScript, P2 doing several things at once.
{
const { more, a, run, js, sh, ask, tryit, talk, work, tb } = GROW;

/* ---------- P1 ---------- */
Object.assign(window.RES.P1, {
why: `You can write Python. Do you also know what it does? Most strange bugs in Python programs come from a handful of rules that nobody explained: what = does, when a default is made, what a function remembers. Each is easy to see once you have run a small program for it. That is what we do here. The ideas about shared objects come from MIT’s 6.005, reading 9, and the rules of the language from its reference.`,
lesson: `
<h3>Assignment binds a name</h3>
<p>What does <code>b = a</code> do with a list? Many people say: it copies the list. Look.</p>
${run('How long is a at the end?', `
a = [1, 2]
b = a
b.append(3)
print(a, b)
print('one object?', a is b)
c = [1, 2, 3]
print('equal?', a == c)
print('one object?', a is c)
b = [9]          # b gets a new object
print(a)
`)}
<p>There was only <b>one</b> list, and it had two names. The sign = never copies anything. It ties a name to an object, as one ties a label to a suitcase. A suitcase can have two labels. The line <code>b = [9]</code> ties b to another suitcase, and a doesn’t notice.</p>
<p>So there are two different questions. <code>==</code> asks: do the two have the same content? <code>is</code> asks: are they the same object? You nearly always want ==. Use <code>is</code> for <code>None</code>, of which there is only one. (For small numbers, <code>is</code> sometimes says True by accident, because Python keeps them ready and uses them again. Don’t rely on that.)</p>
${tryit('x = 5, y = x, y = y + 1. What is x?', '5. The sum made a new number 6 and tied y to it. Numbers can’t be changed at all, so with them you never notice that two names share one object.')}

<h3>Why aliasing causes bugs (6.005, reading 9)</h3>
<p>Two names for one object are called <b>aliases</b>. If the object can’t change, like a number, a text or a tuple, they do no harm. Such objects are called <b>immutable</b>. With a list or a dictionary, a change through one name is visible through all.</p>
${run('The sum is right. What is wrong?', `
def sum_abs(xs):
    for i in range(len(xs)):
        xs[i] = abs(xs[i])
    return sum(xs)

readings = [3, -4, 5]
print(sum_abs(readings))
print(readings)     # the caller's list!

_cache = {}
def members(team):
    if team not in _cache:
        _cache[team] = ['Ada', 'Bo']
    return _cache[team]
members('red').append('Eve')
print(members('red'))
`)}
<p>In the first case, a function changed something that it only borrowed. In the second it gave away something that it still needs. Read each function alone, and you find nothing suspicious. The mistake lies in the <b>sharing</b>, and that is why it takes so long to find.</p>
<p>Two remedies: use something immutable, for example a tuple. Or copy at the border, when it comes in and when it goes out.</p>
${tryit('How do you repair both functions?', 'The first: return sum(abs(x) for x in xs), which changes nothing. The second: keep a tuple in the cache, or return list(_cache[team]).')}

<h3>Shallow and deep copies</h3>
<p>So we copy, with <code>list(a)</code>. That makes a new outer list. But what about lists <b>inside</b> it?</p>
${run('Which of the three lines at the end shows the 7?', `
import copy
a = [[0], [0]]
flat = list(a)
deep = copy.deepcopy(a)
a[0][0] = 7
print('list(a) :', flat)
print('deepcopy:', deep)

grid = [[0] * 3] * 2
grid[0][1] = 5
print(grid)
good = [[0] * 3 for _ in range(2)]
good[0][1] = 5
print(good)
`)}
<p><code>list(a)</code> is a <b>shallow</b> copy: a new suitcase that contains the same smaller suitcases. A <b>deep</b> copy copies those as well. And the famous grid has two rows that are one and the same list. Everyone who builds a game board steps into this once.</p>
${tryit('Is deepcopy always the safe choice?', 'It is slow for large things, and it copies also what should be shared, for example a connection. Better: think about who owns the inner objects, and copy one level by hand.')}

<h3>Defaults are evaluated once</h3>
${run('What does the second call return?', `
def add(x, items=[]):
    items.append(x)
    return items
print(add('a'))
print(add('b'))

def better(x, items=None):
    if items is None:
        items = []
    items.append(x)
    return items
print(better('a'), better('b'))
`)}
<p>The empty list is made <b>once</b>, when Python reads the line with <code>def</code>. It isn’t made again at each call. So all calls share it. With <code>None</code> as a sign for “nothing given”, you make the list inside, new each time. In a dataclass you write <code>field(default_factory=list)</code> for the same purpose.</p>
${tryit('def log(text, when=time.time()): what is wrong?', 'The clock is read once, when the program starts. All entries get the same time. Again: when=None, and read the clock inside.')}

<h3>Keys must not change</h3>
<p>A dictionary puts each key into a place that it computes from the key’s value (F3). If the value changed afterwards, Python would look in the wrong place. That is why a list can’t be a key, and a tuple can.</p>
${run('Why isn’t the second Point found, although it is equal?', `
class Point:
    def __init__(self, x): self.x = x
    def __eq__(self, o): return self.x == o.x
    def __hash__(self): return hash(self.x)
p = Point(1)
seen = {p: 'here'}
print(seen.get(Point(1)))
p.x = 2            # the key changes
print(seen.get(p), seen.get(Point(1)))

try:
    {[1, 2]: 'x'}
except TypeError as e:
    print(e)
`)}
<p>After the change, the entry is lost, though it is still in the dictionary. The rule: things that are equal must have the same hash, and it must never change as long as they are keys. With <code>@dataclass(frozen=True)</code> you get both for free.</p>

<h3>A closure keeps the variable</h3>
${run('0 1 2, or something else?', `
fs = []
for i in range(3):
    fs.append(lambda: i)
print([f() for f in fs])

fs = []
for i in range(3):
    fs.append(lambda i=i: i)
print([f() for f in fs])

def counter():
    n = 0
    def up():
        nonlocal n
        n += 1
        return n
    return up
c = counter()
print(c(), c(), c())
`)}
<p>A function may use variables from outside, and it keeps them alive. This is called a <b>closure</b>. It keeps the <b>variable</b>, and not the value that it had at the time. All three lambdas look at the same i, and when they are called, i is 2. A default is evaluated once and at once. That was the trap before, and here it is the solution.</p>
<p>The counter shows what closures are good for: a function with a memory, without a class.</p>

<h3>Iterators are mutable</h3>
<p>A <b>generator</b> is a function with <code>yield</code>. It hands out one value, stops in the middle, and goes on when the next one is wanted. So it can read a file that is larger than the memory. But it has a position, and it only moves forward:</p>
${run('What is the second sum? And which even number survives below?', `
def squares(n):
    for i in range(n):
        yield i * i
s = squares(4)
print(sum(s))
print(sum(s))

xs = [2, 4, 5, 6]
for x in xs:
    if x % 2 == 0:
        xs.remove(x)
print(xs)
print([x for x in [2, 4, 5, 6] if x % 2])
`)}
<p>The generator was used up after the first sum. And in the second part, the 4 was skipped: after removing the 2, everything moved one to the left, while the loop moved on to the right. So never change a list while you go through it. Build a new one.</p>
${tryit('zip, map and open(…) are such things too. What happens if you print list(z) for debugging, and then use z?', 'It is empty afterwards. The print changed the program. Write z = list(z) first, if it isn’t too large.')}

<h3>Exceptions, and where to stop them</h3>
<p>If something fails deep inside, who should deal with it? The one who <b>can do something about it</b>. Everybody else lets it pass. So catch only the kind of error that you expect, and never write <code>except Exception: pass</code>. That line hides the mistake that you will search for tomorrow.</p>
${run('What does the caller learn, and what would it learn without the class?', `
class BadRow(Exception): pass

def amount(row, n):
    try:
        return int(row.split(',')[1])
    except (ValueError, IndexError) as e:
        raise BadRow(f'row {n}: {row!r}') from e

rows = ['tea,3', 'milk', 'rice,x', 'egg,2']
total = 0
for n, row in enumerate(rows, 1):
    try:
        total += amount(row, n)
    except BadRow as e:
        print('skipped', e,
              '|', type(e.__cause__).__name__)
print(total)
`)}
<p>At the border of a component, translate small errors into one that means something: not “list index out of range”, but “row 2 is broken”. With <code>from e</code>, the original cause is kept for the one who has to repair it. And what must happen in every case, such as closing a file, belongs in <code>finally</code>, or better in a <code>with</code>.</p>

<h3>Annotations are not checks</h3>
${run('Will Python complain?', `
def double(n: int) -> int:
    return n * 2
print(double(4))
print(double('ha'))
`)}
<p>Python writes the annotations down and doesn’t look at them. A tool such as mypy reads them <b>before</b> the program runs, and finds many mistakes in your own code. But data from a file or from the network arrives while the program runs. No tool has seen it. So it must be checked by code (B1, section 4).</p>
${more(`${a('https://docs.python.org/3/faq/programming.html', 'the programming FAQ of Python')} explains most of these traps.`)}

${work([
 '<b>Collect traps.</b> Write each of the programs above from memory, and predict before you run it.',
 '<b>Search your own code</b> for defaults with [] or {}, for except without a type, and for loops that remove. What do you find?',
 '<b>How much does a generator save?</b> Compare sum([i*i for i in range(10**6)]) with the version without brackets, using tracemalloc.',
 '<b>Break a cache.</b> Put functools.lru_cache on a function that returns a list. Change the list. What does the next call give?'], [
 'Draw names and objects as boxes with arrows for a = [1]; b = [a, a]; c = list(b); a.append(2).',
 'Explain to a beginner why a tuple with a list inside can’t be a key.',
 'Write down which of your last three bugs came from sharing.'])}
${talk(
 ask('What is the difference between == and is?', '== compares contents, and a class can decide what that means. is asks if both names belong to the same object. I use is for None and for markers that I made myself. It matters for everything that can change: if two names share one list, a change through one is seen through the other. That is the cause of many bugs that look like magic.', 'Why does a is b sometimes give True for two equal numbers?'),
 ask('What happens with a mutable default argument?', 'It is made once, when the function is defined, and all calls share it. So the list grows from call to call. The usual way is None as a default, and a new list inside. The same rule explains why a default like time.time() always gives the same time. And in a loop with lambdas, one uses it on purpose to fix the present value.', 'Can you think of a case where a shared default is useful?'),
 ask('What is a generator, and when do you use one?', 'A function that hands out values one after the other and keeps its place in between. I use it for long or endless sequences, because only one element is in memory. The price: one can go through it only once, there is no length and no index, and an error appears only when that element is reached.', 'How do you close a file that a generator reads, if the caller stops early?'))}
`});

/* ---------- P4 ---------- */
Object.assign(window.RES.P4, {
why: `Your program works. In half a year somebody has to change it, perhaps you. Will that take an hour or a week? This has little to do with clever code. It depends on whether each part has a clear promise, and whether you can understand it without reading all the others. MIT’s 6.005 has three questions for this: Is it safe from bugs? Is it easy to understand? Is it ready for change? We work with small examples, and with this course’s readings 6, 7, 13 and 14.`,
lesson: `
<h3>A specification is a contract</h3>
<p>You order a pizza. You promise to pay and to be at home. The shop promises to bring it within an hour. If you aren’t at home, the shop owes you nothing. A function has the same kind of contract, its <b>specification</b>:</p>
<ul><li>The <b>precondition</b> is what the caller must take care of.</li><li>The <b>postcondition</b> is what the function then promises: the result, possible errors, and what it changes.</li></ul>
${run('Two different bodies. Which of them keeps the contract?', `
# find(a, v): requires that v is in a.
# Returns an i with a[i] == v.
def one(a, v):
    for i in range(len(a)):
        if a[i] == v: return i
def two(a, v):
    for i in reversed(range(len(a))):
        if a[i] == v: return i

a = [7, 3, 7]
for f in (one, two):
    i = f(a, 7)
    print(f.__name__, i, a[i] == 7)
print(one(a, 99))     # contract broken
`)}
<p>Both keep it, though they give different answers. The contract says “an i”, and not “the first”. And if the 99 isn’t there, everything is allowed: None, an error, or nonsense. The caller broke the contract first.</p>
<p>What is this good for? Neither side has to know the other. You may rewrite the body as you like, and nobody who relies on the contract notices. So it must not speak about private things inside, such as “fills the field _cache”.</p>
${tryit('A test says: find([7, 3, 7], 7) must be 0. Is it a good test?', 'No. It demands more than was promised, and fails with a correct new version. Test the promise: a[i] == 7.')}

<h3>Which specification is stronger?</h3>
<p>You want to replace a function by another. When is that safe? If the new one <b>demands no more</b> and <b>promises no less</b>. Then its contract is <b>stronger</b> than, or as strong as, the old one.</p>
${tb(['Contract', 'demands', 'promises'], ['S1', 'v is in a', 'some i with a[i] = v'], ['S2', 'v is in a', 'the <b>lowest</b> such i'], ['S3', 'nothing', 'some i with a[i] = v, or −1'])}
<p>S2 may replace S1: it demands the same and promises more. S3 may also replace S1: it demands less, and where S1 held, it promises the same. But S2 and S3 can’t replace each other. Each promises something that the other doesn’t.</p>
<p>This is the question behind every new version of a library: will the programs that use it still run? A new required parameter demands more. A field that is missing from the answer promises less. Both break somebody.</p>
${tryit('Old: “returns the results sorted.” New: “returns the results.” Safe?', 'No, it promises less. Even if the new version sorts today by accident. And the reverse is true too: if your old version always sorted without saying so, somebody relies on it by now.')}

<h3>Precondition, or check?</h3>
<p>Should <code>sqrt(x)</code> demand that x isn’t negative, or check it and raise an error? Ask two things. <b>What does the check cost?</b> Here nearly nothing, so do it. A search by halves demands a sorted list, and checking that takes longer than the search itself. There, demand it. <b>And who calls it?</b> For three callers in the same file you can rely on yourself. For strangers you can’t.</p>
<p>If the check is cheap, do it. An error that appears where the mistake was made costs minutes. The same mistake three functions further on costs an afternoon.</p>

<h3>A type protects itself</h3>
<p>A fraction consists of two numbers. Is 2/4 allowed? Is 1/−2? Is 1/0? Someone has to decide, and it must hold <b>always</b>. Such a rule is called an <b>invariant</b> of the type. We take: the lower number is positive, and there is no common divisor.</p>
${run('The last two lines get past the protection. How?', `
from math import gcd
class Fraction:
    # rule: den > 0, no common divisor
    # means: num / den
    def __init__(self, num, den):
        if den == 0:
            raise ValueError('den is 0')
        g = gcd(num, den) * (-1 if den < 0
                             else 1)
        self.num, self.den = num//g, den//g
        self._check()
    def _check(self):
        assert self.den > 0
        assert gcd(self.num, self.den) == 1
    def __mul__(self, o):
        return Fraction(self.num * o.num,
                        self.den * o.den)
    def __repr__(self):
        return f'{self.num}/{self.den}'
print(Fraction(2, 4), Fraction(1, -2))
print(Fraction(2, 3) * Fraction(3, 4))
f = Fraction(1, 2)
f.den = 0
print(f)
`)}
<p>How can one be sure that a rule always holds? Three things: every way to make an object establishes it; every operation keeps it; and <b>nobody from outside can touch the fields</b>. The third is the one that breaks, as at the end of the program. It also breaks if a method gives away an inner list (P1). In Python, use <code>@dataclass(frozen=True)</code> and tuples.</p>
<p>So write two lines above the fields: what is the rule, and what do the fields mean? And a function like <code>_check</code>, called after each operation while you test.</p>
${tryit('A shopping basket stores its items and the total. What is the rule? Can you get rid of it?', 'total = the sum of all items. Every method has to keep it. If you don’t store the total but compute it, the rule isn’t needed any more. That is the best kind of rule.')}

<h3>Interfaces, and what may stand in for what</h3>
<p>Three weather services send you data in three forms. If each part of your program knows all three, a fourth one costs a week. So decide on <b>one</b> form of your own, and write a small function for each service that translates into it:</p>
${run('Which lines must change if a third service is added?', `
from dataclasses import dataclass
@dataclass(frozen=True)
class Weather:
    city: str
    celsius: float

def from_a(d):
    return Weather(d['name'], d['temp_c'])
def from_b(d):
    return Weather(d['loc']['city'],
        round((d['f'] - 32) * 5 / 9, 1))

SERVICES = {'a': from_a, 'b': from_b}
def warmest(reports):      # knows no service
    return max(reports, key=lambda w:
               w.celsius)
raw = [('a', {'name': 'Oslo', 'temp_c': 4}),
       ('b', {'loc': {'city': 'Rome'},
              'f': 68})]
print(warmest(SERVICES[s](d)
              for s, d in raw))
`)}
<p>One new function and one entry. Such translators are called <b>adapters</b>. And for tests, write a fourth “service” that always gives the same data. Then you need no network.</p>
<p>An <b>interface</b> is the list of operations together with their contracts. Anything that keeps the contracts may stand in. The compiler checks if the functions exist. It doesn’t check if they keep the promise. A “read-only list” that inherits from a list and refuses <code>append</code> breaks everyone who was promised a list.</p>

<h3>Separate deciding from doing</h3>
<p>A function reads bills from the database, decides who gets a reminder, and sends mails. How do you test it? With a real database and a real mailbox? Divide it: one part that only <b>decides</b>, with data in and data out, and a thin one around it that reads and sends.</p>
${run('Where does this function get the date from, and why?', `
from datetime import date, timedelta
def reminders(bills, sent, today):
    """Whom to remind: unpaid, more than
    14 days late, not reminded yet."""
    late = today - timedelta(days=14)
    return [b['who'] for b in bills
            if not b['paid']
            and b['due'] < late
            and b['id'] not in sent]

bills = [
 dict(id=1, who='Ada', paid=False,
      due=date(2026, 1, 1)),
 dict(id=2, who='Bo', paid=True,
      due=date(2026, 1, 1)),
 dict(id=3, who='Cy', paid=False,
      due=date(2026, 1, 20))]
today = date(2026, 1, 25)
print(reminders(bills, set(), today))
print(reminders(bills, {1}, today))
`)}
<p>No database, no mail, and even the date comes from outside. A test is one line. Try the difficult cases here: exactly 14 days, or a bill without a date. In the outer part, almost nothing is left that can be wrong.</p>
${tryit('Your function calls random.random(). How do you make it testable?', 'Hand in the source of chance as a parameter, for example rng=random.Random(). In the test use random.Random(1), which always gives the same numbers.')}

<h3>States as a table</h3>
<p>An order is new, paid, sent or cancelled. In many programs, rules like “sent orders can’t be cancelled” are hidden in twenty ifs. Write them as a <b>table</b>, which is simply data:</p>
${run('Which states can never be reached from “new”? The table contains a mistake.', `
TABLE = {
 'new':  {'pay': 'paid',
          'cancel': 'cancelled'},
 'paid': {'send': 'sent',
          'cancel': 'cancelled'},
 'sent': {}, 'cancelled': {},
 'returned': {'refund': 'cancelled'}}
def step(state, event):
    if event not in TABLE[state]:
        raise ValueError(
            f'{event} in state {state}')
    return TABLE[state][event]

print(step('new', 'pay'))
try: step('sent', 'cancel')
except ValueError as e: print('refused:', e)
seen, todo = set(), ['new']
while todo:
    s = todo.pop()
    if s not in seen:
        seen.add(s)
        todo += TABLE[s].values()
print('never reached:', set(TABLE) - seen)
`)}
<p>The program found out that nobody ever gets to “returned”. The arrow from “sent” was forgotten. With ifs, a customer would have found it. From a table you can also draw the picture, and check all pairs in a test.</p>

<h3>Writing the decision down</h3>
<p>In a year somebody will ask: why do we use this database? Write it on one page when you decide: what was the situation, what did we decide, what else was possible, and what do we pay for it? This is called an <b>architecture decision record</b> (Z1 writes three). Always include the simplest alternative, and the number that ruled it out. If there is no such number, take the simplest one.</p>
${more(`${a('https://web.mit.edu/6.005/www/sp16/', 'the readings of 6.005')}, free, with exercises.`)}

${work([
 '<b>Replace it.</b> Take a function of yours and write its contract in two lines. Then write a completely different body. Do your tests still pass? If not, did they test too much?',
 '<b>Break the rule from outside.</b> Take a class of yours, and try to bring an object into an impossible state using only public fields and methods.',
 '<b>Count the ifs.</b> Find a place where a state is handled with ifs. Write it as a table. Which pairs were forgotten?',
 '<b>Take out the clock.</b> Search a project for now(), random and open. Which of them could come in from outside?'], [
 'Write the contract of a lift: what does it demand, and what does it promise?',
 'Draw the states of a parcel from the order to the delivery, with everything that can go wrong.',
 'Write a decision on one page for something in your life, with the simplest alternative.'])}
${talk(
 ask('How do you recognise good code?', 'I can understand a part without reading the others, because its promise is written down and it keeps it. Impossible states can’t be made. What decides is separated from what reads and writes, so I can test the rules with plain data. And a likely change touches one place. I would show it with an example, such as adapters for three suppliers.', 'What would you improve first in a project that is hard to change?'),
 ask('When may you replace one implementation by another?', 'If the new one demands no more of the caller and promises no less. More freedom in what it accepts is fine, and a more exact result is fine. A new required parameter, or a result that is no longer sorted, isn’t. In practice people also rely on things that were never promised, so I look at how it is used and bring out changes in steps.', 'How do you change an API that a thousand customers use?'),
 ask('What is an invariant? Give an example.', 'Something that is always true of an object between its operations. In a fraction, the lower number is never 0. Every constructor establishes it, every method keeps it, and nobody from outside can reach the fields. The best invariants are those that one doesn’t need, because nothing is stored twice.', 'What if two threads use the object? (Then a lock protects the invariant, P2.)'))}
`});

/* ---------- P3 ---------- */
Object.assign(window.RES.P3, {
why: `JavaScript runs in every browser and on many servers. Two things surprise nearly everyone: in which order things happen, and that a type in TypeScript protects you from nothing once the program is running. In this module you can run JavaScript directly in the page. The rules come from the documentation of MDN and the TypeScript handbook, and the ideas about types from MIT’s 6.005.`,
lesson: `
<h3>One job at a time</h3>
${js('Three lines. In which order do the letters appear?', `
setTimeout(() => console.log('A'), 0);
Promise.resolve()
  .then(() => console.log('B'));
console.log('C');
`)}
<p>C, B, A. Although A should come “after 0 milliseconds”. Why?</p>
<p>JavaScript does <b>one</b> thing at a time, and it always finishes it. Meanwhile, everything else waits in a queue. And there are two of them:</p>
<ul><li>The queue for <b>tasks</b>: timers, clicks, data from the network.</li><li>The queue for <b>microtasks</b>: what comes after a promise. It has priority.</li></ul>
<p>So first the present program runs to its end (C). Then <b>all</b> microtasks (B). Only then comes the next task (A). A program that goes round and round and decides what comes next is called an <b>event loop</b>.</p>
<p>That has a good side: nobody can interrupt you in the middle of a function, so you need no locks there. And it has a bad one: a loop that computes for three seconds freezes the whole page. No click and no picture gets through.</p>
${tryit('A microtask adds a new microtask each time. What happens to the timers?', 'They never get their turn, and the page freezes. All microtasks come first, including those that were added just now.')}

<h3>What await does</h3>
${js('Write down the order of the five lines first.', `
async function cook() {
  console.log('1 water on');
  await null;        // ready at once!
  console.log('4 pasta in');
}
console.log('0 start');
cook();
console.log('2 table set');
Promise.resolve()
  .then(() => console.log('5 door'));
await null;
console.log('6 end');
`)}
<p>An <code>async</code> function runs like any other, up to its first <code>await</code>. There it goes back to the caller, and the rest is put into the queue of the microtasks. That happens even if there is nothing to wait for.</p>
<p>So at each <code>await</code> <b>something else can happen</b>. What you checked before it may be wrong after it:</p>
${js('100 euros, and two withdrawals of 80 each. What is left?', `
let money = 100;
const sleep = ms =>
  new Promise(r => setTimeout(r, ms));
async function withdraw(n) {
  if (money >= n) {      // checked
    await sleep(10);     // others run
    money -= n;
  }
}
await Promise.all([withdraw(80),
                   withdraw(80)]);
console.log(money);
`)}
<p>−60. This is the lost update from B3 and C3, and there is only one thread. The rule: check and change <b>without an await in between</b>.</p>
<p>And three ways to call something for every element, which are often confused: <code>for (const x of xs) await f(x)</code> does them one after the other. <code>await Promise.all(xs.map(f))</code> starts all at once and waits for them. <code>xs.forEach(async …)</code> starts all and waits for <b>nobody</b>.</p>
${tryit('You have 500 addresses to fetch. Which of the three?', 'None. One after the other takes too long, and 500 at once will annoy the other side. Take a limited number at a time, for example 8 (P2).')}

<h3>Closures, let and var</h3>
${js('Two loops that look the same.', `
const out = [];
for (var i = 0; i < 3; i++)
  out.push(() => i);
console.log(out.map(f => f()));

const good = [];
for (let j = 0; j < 3; j++)
  good.push(() => j);
console.log(good.map(f => f()));
`)}
<p>As in Python (P1), a function keeps the variable and not its value. <code>var</code> makes <b>one</b> variable for the whole function, and at the end it is 3. <code>let</code> makes a new one in each round. So use <code>const</code> wherever you can, <code>let</code> where it has to change, and <code>var</code> never.</p>

<h3>Equality</h3>
${js('Guess each line before you look.', `
console.log(1 == '1', 1 === '1');
console.log([] == false, null == 0);
console.log(null == undefined);
console.log(NaN === NaN, [1] === [1]);
console.log([10, 9, 1].sort());
console.log([10, 9, 1].sort(
  (a, b) => a - b));
`)}
<p><code>==</code> first converts, by rules that nobody can remember. So always write <code>===</code>. Only <code>x == null</code> is useful: it is true for null and undefined, and for nothing else. Two arrays are never equal unless they are the same one. And <code>sort</code> without a function compares <b>as text</b>, so 10 comes before 9.</p>

<h3>What a static type proves</h3>
<p>TypeScript is JavaScript with types. A tool checks them before the program runs. After that it <b>removes them</b>. What runs is ordinary JavaScript, without any trace of a type.</p>${sh(`type Task = { id: number; title: string };
const t = await res.json() as Task;   // believed, not checked
t.title.toUpperCase();                // may crash here`)}
<p>The word <code>as</code> means: “believe me”. The server may send <code>{"error": "busy"}</code>, and nobody notices until the third line. So types prove that <b>your code fits together</b>. They say nothing about what comes from outside. For that you need a function that really looks:</p>
${js('Which two of the four are refused, and does the message help?', `
function toTask(x) {
  if (typeof x !== 'object' || !x)
    throw Error('not an object');
  if (!Number.isInteger(x.id))
    throw Error('id: whole number, got '
      + JSON.stringify(x.id));
  if (typeof x.title !== 'string')
    throw Error('title: text, got '
      + JSON.stringify(x.title));
  return { id: x.id, title: x.title };
}
for (const s of ['{"id":1,"title":"tea"}',
    '{"error":"busy"}',
    '{"id":"2","title":"milk"}',
    '{"id":3,"title":"x","admin":true}'])
  try {
    console.log(toTask(JSON.parse(s)));
  } catch (e) { console.log(e.message) }
`)}
<p>In TypeScript the parameter has the type <code>unknown</code>, and the result <code>Task</code>. After this one place, all your code may rely on it. (B1 calls this parsing instead of checking.) Libraries such as zod write these functions for you.</p>
${tryit('The last one had admin: true, and it was accepted. Is that good?', 'Here yes: the function copies only id and title, so the extra field is lost. If you passed on x itself, admin would travel through your program. For orders from a user it can be better to refuse unknown fields, since they are often typing errors.')}

<h3>Making a wrong state impossible to write</h3>
<p>A page loads data. Often one sees three variables: <code>loading</code>, <code>error</code>, <code>data</code>. What does it mean if all three are set? Nobody knows, and it will happen. Better one value that says which case it is:</p>${sh(`type Load =
  | { state: "loading" }
  | { state: "ok";    data: string[] }
  | { state: "error"; message: string };

function show(l: Load) {
  switch (l.state) {
    case "loading": return "…";
    case "ok":      return l.data.join();
    case "error":   return l.message;
    default: const never: never = l;   // a new case? stops here
  }
}`)}
<p>Now nobody can write “ok” without data. In each branch the compiler knows which fields exist. And if someone adds a fourth case, the line with <code>never</code> no longer compiles, in every place that has forgotten it. This is called a <b>discriminated union</b>.</p>

<h3>Answers that arrive out of order</h3>
<p>You type “ca” and then “cat”. Two requests leave. The first answer takes longer:</p>
${js('What does the page show at the end? Then set safe to true.', `
const safe = false;
const sleep = ms =>
  new Promise(r => setTimeout(r, ms));
const slow = { ca: 80, cat: 20 };
let page = '', latest = 0;
async function search(word) {
  const my = ++latest;
  await sleep(slow[word]);
  if (safe && my !== latest) return;
  page = 'results for ' + word;
}
search('ca');
search('cat');
await sleep(150);
console.log(page);
`)}
<p>Nothing failed, and still the page is wrong. The remedy is a number for each request. Only the answer to the latest one counts. You can also cancel the old request with an <code>AbortController</code>, which saves work. But don’t rely on it alone, since the answer may already be in the queue.</p>
${more(`${a('https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Using_promises', 'MDN on promises')} and ${a('https://www.typescriptlang.org/docs/handbook/2/narrowing.html', 'the TypeScript handbook on narrowing')}.`)}

${work([
 '<b>Freeze the page.</b> In an own HTML file, let a click start a loop of three seconds. What else stands still? Then cut the work into pieces with setTimeout.',
 '<b>Repair the withdrawal</b> so that the money never falls below 0, and both waits remain.',
 '<b>Turn on strict.</b> Set "strict": true in the tsconfig of a project. What does it find?',
 '<b>Search for “as”.</b> Which of the places in your code believe data from outside?'], [
 'Write down the order of the output for five programs with setTimeout and promises that you invent yourself, and check them.',
 'Which states does a login form have? Write them as a union.',
 'Explain the two queues with an example from a doctor’s waiting room.'])}
${talk(
 ask('Explain the event loop.', 'JavaScript runs one piece of code to its end. Whatever finishes meanwhile puts its callback in a queue. Then all microtasks run, which are the continuations of promises, and after that the next task, such as a timer or a click. So a promise comes before a timer of 0 ms. A long calculation blocks everything, so I divide it, or move it into a worker.', 'What is printed by this program? (They will show you one with setTimeout, then and await.)'),
 ask('Can there be races in JavaScript, with only one thread?', 'Yes, at every await. Other code can run there, so a check before it can be out of date after it. Between two awaits nothing can interrupt me. So I check and change without waiting in between, or I give each request a number and ignore old answers, or the database decides with a condition.', 'How would you protect a button against a double click?'),
 ask('What does TypeScript guarantee?', 'That my own code fits together, as long as nobody writes any or as. At run time there are no types left. Data from the network has to be checked by a function that takes unknown and returns the type or an error with the place. And with unions I arrange my types so that impossible states can’t be written.', 'What is the difference between any and unknown?'))}
`});

/* ---------- P2 ---------- */
Object.assign(window.RES.P2, {
why: `A program that waits for the network could do something else meanwhile. A program with eight processors could use them all. Both sound simple, and both bring the most unpleasant kind of bug: it appears once in a thousand runs, and disappears when you look. Here you build a small machine in which you can repeat every such bug exactly. The ideas come from MIT’s 6.828 and the book on its small system xv6, chapters 4 and 5.`,
lesson: `
<h3>What Python runs at the same time</h3>
<p>You cook alone: the water heats up while you cut onions. That is <b>concurrent</b>: several things are under way. If a friend cuts too, that is <b>parallel</b>: two things happen at the same moment. For the second you need two cooks, or two processors.</p>
<p>So first ask what your program does all the time. Does it <b>wait</b>, for a disk or a server? Then one cook is enough. Does it <b>compute</b>? Then you need more of them.</p>
${tb(['Tool', 'Good for', 'Why'], ['<b>asyncio</b>', 'waiting for very many things', 'one thread, which changes over whenever something waits'], ['<b>threads</b>', 'waiting, with ordinary libraries', 'share all data, but usually only one executes Python at a time'], ['<b>processes</b>', 'computing in Python', 'each has its own Python and its own memory'])}
<p>Why only one thread at a time? The usual Python has a lock around itself, the <b>GIL</b> (global interpreter lock). It protects Python’s own data. While a thread waits, it lets go of it. Since version 3.13 there is also a Python without this lock, but not all libraries are ready for it.</p>
${tryit('You want to shrink 1,000 photos, and a library written in C does the work. Threads or processes?', 'Try threads first. Many such libraries let go of the lock while they compute. Then threads really run in parallel, and you needn’t copy the pictures to other processes. Measure it (exercise P2-2).')}

<h3>Tasks, groups and cancellation</h3>
<p>Save this as <code>fetch.py</code> and run it on your machine:</p>${sh(`import asyncio, time

async def fetch(name, limit):
    async with limit:                 # at most 3 at a time
        await asyncio.sleep(0.2)      # stands for the network
        return name.upper()

async def main():
    limit = asyncio.Semaphore(3)
    start = time.perf_counter()
    async with asyncio.TaskGroup() as group:
        tasks = [group.create_task(fetch(n, limit))
                 for n in "abcdefg"]
    print([t.result() for t in tasks])
    print(round(time.perf_counter() - start, 1), "seconds")

asyncio.run(main())`)}
<p>Seven names, three at a time, 0.2 seconds each. That makes three rounds, so 0.6 seconds and not 1.4. The <b>semaphore</b> is the doorkeeper who lets in only three. The <b>task group</b> waits for all of them. If one fails, it cancels the others. Nothing runs on in secret.</p>
<p>Two rules save you much trouble. <b>Never block.</b> <code>time.sleep(1)</code> or a long calculation stops <b>all</b> tasks, because there is only one cook. And <b>cancelling is only a request.</b> It appears in the task as an error, <code>CancelledError</code>, at its next <code>await</code>, so that the task can tidy up. If you swallow it with an <code>except:</code>, your task can’t be stopped any more.</p>
${tryit('How long would 100 downloads of 0.5 s take, with at most 8 at a time?', '100 / 8 is 12.5, so 13 rounds: 6.5 seconds. One after the other it would be 50.')}

<h3>The same race, in Python</h3>
<p>Two threads count together. Each one does <code>count += 1</code>. What can go wrong with a single line? It isn’t a single step. It is three: read, add, write. Here each “thread” is a generator, and a random choice says who goes next. So we can repeat every run:</p>
${run('Two threads, 3 times +1 each. Is the result always 6?', `
import random
def adder(mem):
    for _ in range(3):
        x = mem['n']        # read
        yield
        mem['n'] = x + 1    # write
        yield

def play(seed):
    rng, mem = random.Random(seed), {'n': 0}
    threads = [adder(mem), adder(mem)]
    while threads:
        t = rng.choice(threads)
        try: next(t)
        except StopIteration:
            threads.remove(t)
    return mem['n']

results = [play(s) for s in range(1000)]
for n in sorted(set(results)):
    print(n, results.count(n), 'times')
`)}
<p>If the second one reads before the first one has written, one of the two additions is lost. Whether this happens depends on the order. This is called a <b>race condition</b>. In a real program it perhaps goes wrong once in a million, and always with the customer.</p>
<p>The remedy is a <b>lock</b>: <code>with lock: count += 1</code>. Only one can be inside at a time. In asyncio you need one only if there is an <code>await</code> between reading and writing.</p>

<h3>Retrying without synchronising</h3>
<p>A server is overloaded, and 1,000 clients get an error. All wait exactly one second and try again. What happens? All come back at once, and it is overloaded again. So wait longer each time, and <b>by chance</b>:</p>
${run('What is the largest number of clients in one tenth of a second?', `
import random
from collections import Counter
rng = random.Random(4)
def busiest(wait):
    c = Counter(int(wait() * 10)
                for _ in range(1000))
    return max(c.values())
print('all after 1 s :', busiest(lambda: 1))
print('0 to 1 s      :',
      busiest(rng.random))
def wait(k, base=.1, cap=2):
    return rng.uniform(0, min(cap,
                              base * 2**k))
for k in range(6):
    print('try', k, 'at most',
          min(2, .1 * 2**k), 's, this time',
          round(wait(k), 2))
`)}
<p>Doubling is called <b>exponential backoff</b>, and the randomness <b>jitter</b>. And don’t forget: repeat only what can pass by itself, only what may safely be done twice (B1), and not for ever.</p>

<h3>What a lock protects</h3>
<p>“A lock protects a variable.” This isn’t exact enough. It protects a <b>rule</b> about the data, for example: “the sum of both accounts is 200.” During a transfer this is briefly false, since the money has left one and hasn’t arrived at the other. The lock makes sure that nobody looks at that moment.</p>
<p>From this follow rules for use:</p>
<ul><li>Everyone who touches the data takes the lock, <b>also those who only read</b>.</li><li>If a rule concerns two things, one lock covers both.</li><li>If you need several locks, everybody takes them in <b>the same order</b>. Otherwise two wait for each other for ever: a <b>deadlock</b>.</li></ul>
${run('Which order of the locks can end in a deadlock?', `
import itertools
def run_order(plan, wants):
    held, pos = {}, [0, 0]
    for t in plan:
        if pos[t] < 2:
            lock = wants[t][pos[t]]
            if held.get(lock, t) != t:
                continue        # must wait
            held[lock] = t; pos[t] += 1
            if pos[t] == 2:     # done
                held = {k: v for k, v in
                    held.items() if v != t}
    return pos != [2, 2]
def stuck(wants):
    return sum(run_order(p + (0, 1) * 4,
                         wants) for p in
        itertools.product((0, 1), repeat=4))
print('A B and B A:', stuck(['AB', 'BA']),
      'of 16 plans get stuck')
print('A B and A B:', stuck(['AB', 'AB']))
`)}
<p>How fine should the locks be? One for everything is simple, and then only one can work. One for each part allows more at the same time, and more mistakes. Begin with one, and measure.</p>
<p>And how is a lock itself built? “Is it free? Then take it” would be two steps, with the same gap. So processors have an instruction that swaps a value with the memory in <b>one</b> step. You write 1 and get the old value. If it was 0, the lock is yours. You build that in the lab.</p>

<h3>Waiting without spinning: sleep and wakeup</h3>
<p>The encoder waits for a picture. It could ask a million times per second if one is there. Better: it <b>sleeps</b>, and the camera wakes it up. That has a trap. Read slowly:</p>
<ol><li>The encoder looks: no picture.</li><li>Before it has fallen asleep, the camera puts one there and calls “wake up!”. Nobody is asleep yet, so nobody hears it.</li><li>The encoder falls asleep. For ever.</li></ol>
<p>This is a <b>lost wakeup</b>. Looking and falling asleep have to be <b>one</b> step. So one hands the lock to <code>sleep</code>, and it lets go of it only when the thread is safely asleep. In Python this is a <code>Condition</code>:</p>${sh(`with cond:                    # the lock
    while not pictures:       # while, not if!
        cond.wait()           # sleeps, and lets go of the lock
    p = pictures.pop()        # here we have the lock again

with cond:
    pictures.append(p)
    cond.notify()`)}
<p>Why <code>while</code> and not <code>if</code>? Perhaps two were woken, and the other was quicker. So look again after waking up. Always.</p>
${tryit('Would notify() without the lock also work?', 'Then the gap is back: the camera could call exactly between looking and falling asleep. Python even refuses it with an error.')}

<h3>A thread is a saved context</h3>
<p>What does a processor need to leave one thread and go on with another? Only the place in the program and the contents of the registers. It writes them into memory, loads those of the other, and goes on there. That is all a <b>context switch</b> is. You have already seen it: a generator stops at <code>yield</code> and keeps its place.</p>
<p>The only question is <b>who decides</b>. With threads, a clock interrupts you, at <b>any</b> point, for example 100 times in a second. With asyncio, you decide yourself, with <code>await</code>. That is why races between threads can happen anywhere, and in asyncio only where an await stands.</p>

<h3>The lab</h3>
<p>In xvthreads, every thread is a generator, as in our small program above. The next one is chosen by chance from a starting number, the seed. So every race can be repeated as often as you like. <b>Parts 1 and 2:</b> a lock from the swap instruction, a hash table with a lock for each part, transfers without a deadlock, then sleep and wakeup, pipes, and a barrier, at which all wait for each other. <b>Part 3:</b> a lock with numbers, as at the baker’s, and a semaphore. The checker runs everything in hundreds of orders.</p>
${more(`${a('https://pdos.csail.mit.edu/6.828/2023/xv6/book-riscv-rev3.pdf', 'the xv6 book')}, chapters on locks and scheduling, and ${a('https://docs.python.org/3/library/asyncio-task.html', 'asyncio, coroutines and tasks')}.`)}

${work([
 '<b>Count for real.</b> Let two real threads each do count += 1 a million times, with a function call in between. Is the result right? Try several versions of Python.',
 '<b>Block the loop.</b> Put time.sleep(1) into one of ten asyncio tasks. What happens to the other nine?',
 '<b>Leave out the while.</b> Replace it by if in your lab. Which seed shows the mistake?',
 '<b>How many are best?</b> Fetch 100 pages from a server of your own with a limit of 1, 2, 4, … 64. When does it stop getting faster?'], [
 'Write down all orders in which two threads can do “read, write” each. How many of the 6 give the wrong result?',
 'Find a deadlock in daily life, for example at a crossing. Which of our rules solves it?',
 'Explain the lost wakeup with an alarm clock.'])}
${talk(
 ask('Threads, processes or asyncio: how do you choose?', 'By what the program spends its time on. Waiting for many connections: asyncio, with a limit. Waiting, with libraries that block: threads. Computing in Python: processes, because the usual interpreter runs only one thread at a time. And I measure first, since libraries in C often let go of that lock. Asyncio makes a program slower if the work is computing, or if something blocks the loop.', 'What do you do if one asyncio task has to compute for two seconds?'),
 ask('What is a race condition, and how do you find one?', 'The result depends on the order in which things happen. The classic is read, change, write by two at once. Tests find it rarely. So I think about it: which rule must hold, who touches the data, and is the same lock held everywhere? Then a test that forces many orders, with a seed so that I can repeat it, or a tool such as ThreadSanitizer.', 'Is count += 1 safe in Python?'),
 ask('What is a deadlock, and how do you avoid it?', 'Two hold what the other needs, and wait for ever. The simplest rule is one fixed order in which everybody takes the locks. Also: hold them briefly, don’t call strange code while holding one, and wait with a time limit. In databases it is found by looking for a circle, and one of the two is cancelled.', 'How would you write a transfer between two accounts?'))}
`});
}
