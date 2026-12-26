// Part 7, rewritten from the first line to the last (CP-0045): B1 a web service, B5 testing, C5 reliability.
{
const { more, a, run, ask, tryit, talk, work, tb } = GROW, sh = t => `<pre>\n${t}\n</pre>`, eq = t => `<div class="scroll eq"><span>${t}</span></div>`;

/* ---------- B1 ---------- */
Object.assign(window.RES.B1, {
why: `Behind every app stands a program that answers its questions: a web service. In N5 you built the part that moves bytes. Here you build what comes after it: decide if a request can be trusted, turn it into proper values, do the work, and answer, also when the same request arrives twice. The module begins with the rules of HTTP (RFC 9112), treats the checking of input as MIT’s course 6.005 treats contracts, and ends with a real service in FastAPI. You can do it without N5.`,
lesson: `
<h3>1. A request, as bytes</h3>
<p>An app wants to store a temperature. This is what it sends, exactly as it travels:</p>${sh(`POST /observations HTTP/1.1
Host: api.example.com
Content-Type: application/json
Content-Length: 28

{"value": 21.5, "unit": "C"}`)}
<p>The first line says what is wanted: the <b>method</b> POST, “here is something for you”, and the address. Then come <b>fields</b> with details, one in each line. An empty line ends them. What follows is the <b>body</b>, here some JSON.</p>
<p>How does the server know where the body ends? The connection doesn’t say it. The field <code>Content-Length</code> does: 28 bytes. (There is a second way, in pieces with a size in front of each, called <code>chunked</code>. Without either of the two, there is no body.)</p>
${run('Change the body, but not the length. What does the server read then?', `
raw = (b'POST /observations HTTP/1.1\\r\\n'
       b'Host: api.example.com\\r\\n'
       b'content-length: 28\\r\\n\\r\\n'
       b'{"value": 21.5, "unit": "C"}')
head, rest = raw.split(b'\\r\\n\\r\\n', 1)
first, *lines = head.decode().split(
    '\\r\\n')
method, path, version = first.split(' ')
fields = {}
for line in lines:
    name, value = line.split(':', 1)
    fields[name.lower()] = value.strip()
n = int(fields['content-length'])
print(method, path)
print(rest[:n])
print('left over:', rest[n:])
`)}
<p>Notice <code>name.lower()</code>. Capital letters don’t matter in the names of fields. A program that looks only for <code>Content-Length</code> misses <code>content-length</code>.</p>
${tryit('A client counts characters and not bytes, and sends {"city": "Zürich"} with the length 18. What happens?', 'The ü has two bytes in UTF-8 (S1), so the body has 19 bytes. The server reads 18, the last bracket is missing, and the JSON is broken. The bracket stays in the connection and spoils the next request.')}

<h3>2. When two programs disagree about the end</h3>
<p>In front of your service there is usually another program, a <b>proxy</b>, which passes on the requests of many people over the same connection. What if a request contains two different lengths? The proxy goes by the first, your service by the second. Then a part of one request is left over, and is taken for the beginning of the <b>next person’s</b> request. An attacker can write this part. It is called <b>request smuggling</b> (N5 shows it step by step).</p>
<p>So a service must not be generous here. The standard leaves no choice:</p>
${tb(['What arrives', 'What to do'], ['Transfer-Encoding and Content-Length together', 'treat it as an error'], ['a Content-Length that isn’t a number, or several different ones', '400, and close the connection'], ['a blank between the name of a field and the colon', '400'], ['no Host, or more than one', '400'])}
<p>The idea behind it is useful everywhere. If a rule says “do something sensible with strange input”, then two good programs may do two different things. And the hole is exactly between them. So it is better to refuse what is unclear than to guess.</p>
${tryit('Someone sends Content-Length: 5 twice, with the same value. Refuse or accept?', 'Both are allowed, since there is nothing to disagree about. The stricter way is to refuse, and it is the safer habit. What must not happen: take the first and ignore a different second one.')}

<h3>3. Safe, idempotent, and the codes</h3>
<p>The app sends a request, and no answer comes. Has the server done the work? The app can’t know. May it try again? That depends on the method.</p>
<ul><li><b>Safe</b> means: it asks for no change. GET is safe.</li><li><b>Idempotent</b> means: doing it twice leaves the same state as doing it once. GET, PUT (“store this here”) and DELETE are.</li><li><b>POST</b> is neither. Send “order a lamp” twice, and you get two lamps.</li></ul>
<p>The first line of the answer has a number that says how it went. The first digit is the most important one: 2 it worked, 3 look elsewhere, 4 <b>you</b> made a mistake, 5 <b>we</b> did.</p>
${tb(['Code', 'Meaning', 'Should the client try again?'], ['400', 'the message itself is damaged', 'no'], ['401', 'we don’t know who you are', 'after logging in'], ['403', 'we know, and you may not', 'no'], ['404', 'there is no such thing, or we don’t admit it', 'no'], ['409', 'it is in conflict with the present state', 'look first'], ['422', 'well formed, but the content makes no sense', 'no'], ['429', 'too many requests', 'later'], ['5xx', 'our fault', 'later'])}
<p>The number is read by <b>programs</b>. An answer “200 OK” with the text “error: not found” is a lie. The app believes that all is well, no alarm rings, and the mistake is stored in every cache.</p>
${tryit('An end date lies before the start date. Which code? And if the JSON has a missing bracket?', '422 for the date: the message is fine, but its content makes no sense. 400 for the bracket: the message itself is broken. (Some services use 400 for both. What matters is that it is a 4.)')}

<h3>4. Parse, don’t only check</h3>
<p>Your program gets <code>{"value": "21.5"}</code>. Is that a number? It is a text that looks like one. You could check it, and pass on the text. Then the next function has to check again, and the one after it too. One day somebody forgets.</p>
<p>Better: <b>turn the input into a value that can only be right.</b> Either you get an object whose value really is a number within its limits, or you get an error. After this gate, nobody has to check any more. That is meant by “parse, don’t validate”.</p>
${run('How many of the five get through? Which one surprises you?', `
import math
def observation(d):
    errors = []
    extra = set(d) - {'value', 'unit'}
    for name in sorted(extra):
        errors.append(f'{name}: unknown')
    v = d.get('value')
    if type(v) not in (int, float):
        errors.append('value: no number')
    elif not math.isfinite(v):
        errors.append('value: not finite')
    elif not -90 <= v <= 60:
        errors.append('value: -90 to 60')
    if d.get('unit') not in ('C', 'F'):
        errors.append('unit: C or F')
    return errors or 'fine'

for d in ({'value': 21.5, 'unit': 'C'},
          {'value': '21.5', 'unit': 'C'},
          {'value': 99, 'unti': 'C'},
          {'value': True, 'unit': 'C'},
          {'value': float('nan'),
           'unit': 'C'}):
    print(observation(d))
`)}
<p>Three things to learn from it:</p>
<ul><li><b>Report all mistakes at once,</b> each with its place. Otherwise the user corrects one, sends it, and gets the next.</li><li><b>Unknown fields.</b> <code>unti</code> is a typing error. If you silently ignore what you don’t know, nobody ever finds out why the unit is missing.</li><li><b>NaN</b>, “not a number”, is a float in most languages. Every comparison with it is false. So a check such as “refuse if v &gt; 60” lets it through.</li></ul>
<p>In practice a library does this work. <b>Pydantic</b> does it from a description of your class. Know its defaults: <code>"123"</code> becomes 123 unless you ask for <code>strict</code>; unknown fields are ignored unless you write <code>extra="forbid"</code>; NaN is allowed unless you forbid it.</p>
${tryit('Where does the rule “the end isn’t before the start” belong?', 'Not to one of the fields, but to the whole object. It can be checked only when both dates have been read and are right by themselves.')}

<h3>5. What comes in is not what goes out</h3>
<p>One class <code>User</code> for everything sounds tidy: the app sends one, you store it, you send it back. Now somebody sends <code>{"name": "Eve", "is_admin": true}</code>. Your program turns it into a User and stores it. Eve is an administrator.</p>
<p>And in the other direction: next month you add a field <code>password_hash</code> to the class. From that day on, your service sends it to everybody who asks for a user. Nobody has changed the part that answers.</p>
<p>So make three types: what may <b>come in</b>, what is <b>stored</b>, and what may <b>go out</b>.</p>
${run('Which fields can the caller set, and which can he see?', `
stored = {}
IN = {'name', 'city'}
OUT = ('id', 'name', 'city')

def create(tenant, d):
    bad = set(d) - IN
    if bad: return 422, sorted(bad)
    row = {**d, 'id': len(stored) + 1,
           'tenant': tenant,
           'note': 'pays late'}
    stored[row['id']] = row
    return 201, {k: row[k] for k in OUT}

print(create('a', {'name': 'Ana',
                   'city': 'Rome'}))
print(create('a', {'name': 'Eve',
                   'city': 'Oslo',
                   'tenant': 'b'}))
print(stored[1])
`)}
<p>The list of what goes out names the <b>allowed</b> fields. It doesn’t name the forbidden ones. So a new private field stays private until somebody decides otherwise. That is the safer default, and you will find it in B6 again.</p>
<p>FastAPI checks the answer too, if you name its type. If something is wrong, it rather sends a 500 than data in the wrong form.</p>
${tryit('Why shouldn’t the caller set the tenant, although it is stored in every row?', 'The tenant says to whom the row belongs. It follows from who is logged in, and never from what the caller writes. Otherwise anybody could write into another customer’s data.')}

<h3>6. What the framework does</h3>
<p>With <b>FastAPI</b> you write a function, and the framework reads from its signature what it has to do:</p>${sh(`@app.post('/observations', status_code=201)
def create(o: ObservationIn,
           repo: Repo = Depends(get_repo)
           ) -> ObservationOut:
    return repo.add(o)`)}
<p>From this one line it knows: read the body, turn it into an <code>ObservationIn</code> or answer 422 with all mistakes, call <code>get_repo</code> first and hand over the result, and check that the answer is an <code>ObservationOut</code>. It also writes a page with the description of your interface, under <code>/docs</code>.</p>
<p><code>Depends</code> is more useful than it looks. The function <b>asks</b> for its store instead of making one. So a test can hand it a store in memory, and needs no database.</p>
<p>One detail has stopped many services. A function with <code>def</code> runs in one of several threads. A function with <code>async def</code> runs in the one loop that serves <b>everybody</b> (N5, section 10). If you ask a database there in the ordinary, waiting way, all other requests stand still:</p>
${sh(`# save as loop.py and run it
import asyncio, time
async def wrong():
    time.sleep(.1)           # blocks all
async def right():
    await asyncio.sleep(.1)  # lets others
async def main():
    for f in (wrong, right):
        t = time.perf_counter()
        await asyncio.gather(f(), f(), f())
        print(f.__name__, round(
            time.perf_counter() - t, 1))
asyncio.run(main())`)}<p>Three requests, and each waits 0.1 seconds for a database. Guess both times before you run it. The first needs 0.3 seconds, and the second 0.1.</p>
<p>So if you aren’t sure that everything in a function is made for waiting politely, write plain <code>def</code>.</p>
<p>Three questions stay separate, whatever the framework: <b>who</b> is calling? Is the request <b>well formed</b>? <b>May</b> he do that? B6 is about the first and the third.</p>
${more(`${a('https://fastapi.tiangolo.com/tutorial/', 'the FastAPI tutorial')}, which is good from the first page on, and its page on ${a('https://fastapi.tiangolo.com/async/', 'async and def')}.`)}

<h3>7. Making a POST safe to repeat</h3>
<p>“Pay 50 euros” is sent. The answer gets lost. The app must try again, or perhaps nothing was paid. But if it was paid, the customer pays twice. How do you get out of this?</p>
<p>The client chooses a random text, the <b>idempotency key</b>, and sends it along. If it repeats the request, it uses the <b>same</b> key. The server remembers for each key what it answered. The rules of the payment service Stripe are a good model:</p>
<ol><li>The first time: do the work, and store the status and the answer with the key. Also if it was an error 500.</li><li>The same key again: give the stored answer, and do <b>nothing</b>.</li><li>The same key with <b>other</b> contents: an error. Somebody has made a mistake.</li><li>If the first one is still running, or the input was invalid, nothing is stored, and the client may try again.</li></ol>
${run('Four requests. How often is money taken?', `
paid, answers = [], {}
def pay(key, amount):
    if key in answers:
        old_amount, answer = answers[key]
        if old_amount != amount:
            return 'error: other contents'
        return answer + ' (stored answer)'
    paid.append(amount)
    answer = f'receipt {len(paid)}'
    answers[key] = amount, answer
    return answer

print(pay('k1', 50))
print(pay('k1', 50))   # answer was lost
print(pay('k1', 70))   # a mistake
print(pay('k2', 50))   # really once more
print('paid:', paid)
`)}
<p>In this small program there is one gap left. Between <code>paid.append</code> and <code>answers[key] = …</code> the server can crash. Then the money is taken, and the key is unknown. So both must happen in <b>one transaction</b> of the database: together or not at all. C3 explains why no other order helps.</p>
${tryit('Who should make the key: the app when the button is pressed, or when a request is sent?', 'When the button is pressed, once for each intention. If it made a new key for each sending, the repeated request would have another one, and the whole protection would be gone.')}

${work([
 '<b>Send nonsense.</b> Use <code>curl</code> to send ten broken requests to your service from the project. Is any answer a 500? Each 500 is a mistake of yours, and not of the sender.',
 '<b>Block the loop.</b> Write a FastAPI function with <code>async def</code> and <code>time.sleep(5)</code>. Open a second page meanwhile. Then change it to <code>def</code>.',
 '<b>Press twice.</b> Click “send” in a form of yours twice, very quickly. How many rows are there?',
 '<b>Read a real interface.</b> Open the documentation of a service that you know, and find its rules for errors and for repeating.'], [
 'Write the interface for a small library: borrow, give back, extend, search. For each operation the method, the address, three possible errors.',
 'For an app that you use: which of its buttons must not be carried out twice? How could it be protected?',
 'Explain to a friend why “200 OK” with an error text inside causes trouble.'])}
${talk(
 ask('How do you design a good API?', 'I begin with what the callers want to do, not with my tables. Each thing has an address, and the methods say what happens. Errors have the right code, and a text that says what to change. Lists come in pages. Everything that changes something can be repeated safely. And I plan changes: new fields may be added at any time, but what exists keeps its meaning.', 'How do you bring out a version that isn’t compatible? How do you know who still uses the old one?'),
 ask('A customer was charged twice. How could that happen, and how do you prevent it?', 'Probably the answer to the first request got lost, and the client tried again. Or somebody clicked twice. I give each payment a key that the client makes once per intention, and store it with the result in the same transaction as the payment. The second request with this key gets the stored answer. A unique rule on the key in the database protects against two that arrive at the same moment.', 'How long do you keep the keys? What if the payment is made by another company?'),
 ask('Where do you validate input?', 'At the edge, once, by turning it into a type that can only be right. Inside, functions rely on it. Rules over several fields belong to the object. Rules that concern the data of others, such as “this name is taken”, belong in the database, because only there they can’t be passed by two at once. In the browser I check too, but only to help the user.', 'What do you do with fields that you don’t know?'))}
`});

/* ---------- B5 ---------- */
Object.assign(window.RES.B5, {
why: `A test runs your program with some inputs and looks at the result. But there are always more inputs than you can try. So testing is the art of <b>choosing</b>: which few inputs would find a mistake if there is one? This module teaches that, and more: how a machine can look for inputs, how you find out if your tests are any good, and how you get from a failure to its cause. It follows MIT’s course 6.005, readings 3, 6, 7 and 11, and the paper that introduced property-based testing.`,
lesson: `
<h3>1. Why testing is hard (6.005, reading 3)</h3>
<p>Take the simplest function in the world: multiply two numbers. Can you test it completely? With 32 bits each, there are 2<sup>64</sup> pairs. At a billion tests in a second that takes 585 years.</p>
<p>Then try some at random? An engineer can do that with a bridge. If it holds 100 tons, it holds 99 too. A program isn’t like that. It can be right for every number but one:</p>
${run('A million random tests. Do they find the mistake?', `
import random
def absolute(x):
    if x == -1234567: return x  # mistake
    return -x if x < 0 else x

random.seed(1)
wrong = 0
for _ in range(1000000):
    x = random.randrange(-2**31, 2**31)
    if absolute(x) < 0: wrong += 1
print('found:', wrong)
print('chance:', 1000000 / 2**32)
`)}
<p>So inputs must be <b>chosen</b>, by somebody who wants the program to fail. That is not easy with your own program, because you want it to work. A trick helps: write the tests <b>before</b> the program. Then you think about what the function should do, and not about what your code happens to do. It also shows you early what nobody has decided yet.</p>
${tryit('For a function days(month, year), what has nobody decided yet?', 'What about month 0 or 13? What about the year 1500, before the calendar was changed? An error or a value? If you write the test first, you have to ask, and it costs a minute. Later it costs a day.')}

<h3>2. Partitions and boundaries</h3>
<p>Which inputs do you choose? Divide them into groups in which the program should behave alike. Then one of each group is enough. For “postage: up to 20 grams 1 euro, up to 50 grams 2 euros, above 4” there are three groups. So 10, 30 and 80?</p>
<p>That misses the most important ones. Mistakes gather at the <b>edges</b>, because there somebody wrote <code>&lt;</code> in place of <code>&lt;=</code>. So test on both sides of each edge:</p>
${run('One of the two is wrong. Which inputs show it?', `
def a(g):
    return 1 if g <= 20 else \\
        2 if g <= 50 else 4
def b(g):
    return 1 if g < 20 else \\
        2 if g <= 50 else 4

middle = [10, 30, 80]
edges = [0, 1, 19, 20, 21, 49, 50, 51]
for name, inputs in (('middle', middle),
                     ('edges', edges)):
    print(name, [g for g in inputs
                 if a(g) != b(g)])
`)}
<p>Edges that nearly always deserve a test: 0, 1, −1; an empty text or list; one element; the first and the last; the largest possible value; two equal ones.</p>
<p>With several inputs the groups multiply. For the larger of two numbers a and b: a &lt; b, a = b, a &gt; b; and each of them negative, 0, positive, smallest, largest. All combinations would be 3 · 5 · 5 = 75. If every group should appear <b>at least once</b>, about 5 tests are enough. Usually that is a good choice. Write the groups in a comment above the tests, so that the next person sees what you have left out.</p>
${tryit('Find the groups and edges for: “find the place of a word in a text, or −1”.', 'The word at the beginning, in the middle, at the end; not there; several times; the word longer than the text; equal to the text; an empty word; an empty text. The empty word is the one that most people forget to decide.')}

<h3>3. Black box, glass box, and coverage</h3>
<p>If you choose tests only from the description, the program is a <b>black box</b> for you. If you look into the code, you find more. There is a special case for lists with fewer than 10 elements? Then test with 9 and 10. This is called <b>glass box</b>. But caution: test only what the description promises, and not how the program happens to do it. Otherwise the test breaks at the next tidying up, although nothing is wrong.</p>
<p>How do you know if you have forgotten a part? A tool can note which lines have run. This is the <b>coverage</b>. A line that was never run was certainly not tested. But the other direction is wrong:</p>
${run('Every line runs. Does the test find the mistake?', `
def average(xs):
    total = 0
    for x in xs:
        total += x
    return total / (len(xs) + 1)  # wrong

def test_one():
    average([1, 2, 3])   # looks at nothing
    return 'passed'

def test_two():
    assert average([1, 2, 3]) == 2
    return 'passed'

print(test_one(), 'with 100% coverage')
try: print(test_two())
except AssertionError: print('found it')
`)}
<p>Coverage says what was <b>run</b>. It doesn’t say whether anybody looked at the result. So a low number is a warning, and a high one proves nothing.</p>
${tryit('if a: x() followed by if b: y(). How many tests for all lines, and how many for all ways through?', 'One test with a and b both true runs all lines. The ways are four: both, only a, only b, none. With ten such conditions there would be 1,024, so nobody tests all ways.')}

<h3>4. One module, or several</h3>
<p>A <b>unit test</b> tries one part by itself. If it fails, you know where to look. An <b>integration test</b> lets several parts work together. It finds mistakes between them, for example that one counts from 0 and the other from 1. But it says less about the place. You need both, and many more of the first kind, because they are quick.</p>
<p>How do you test a part that needs others, such as a database or the clock? Hand it something simpler:</p>
<ul><li>a <b>stub</b> always gives the same fixed answer;</li><li>a <b>fake</b> really works, only more simply, such as a store in memory in place of a database.</li></ul>
${run('The function asks for the time. How can a test choose the time?', `
def greeting(hour):   # hour: a function
    h = hour()
    return ('good morning' if h < 12
            else 'good evening')

print(greeting(lambda: 8))
print(greeting(lambda: 12))
print(greeting(lambda: 20))

import datetime
real = lambda: datetime.datetime.now().hour
print(greeting(real))
`)}
<p>The function doesn’t fetch the clock itself. It <b>gets</b> one. This small change makes the difference between code that can be tested and code that can’t.</p>
<p>Don’t test <b>which calls</b> were made (“was save called exactly twice?”), if you can test the <b>result</b> (“is it stored?”). The first breaks as soon as somebody improves the inside.</p>
${tryit('A fake store in memory passes all tests, and with the real database it fails. What did the tests miss?', 'What the fake doesn’t imitate: rules such as UNIQUE, the order of rows, transactions, long texts. So run the same tests now and then against the real one.')}

<h3>5. Properties instead of examples</h3>
<p>Instead of thinking up inputs, say something that must be true for <b>all</b> of them, and let the machine look for a counterexample. Such a statement is called a <b>property</b>. For sorting: the result is in order, <b>and</b> it has the same elements as before. (The second half is easily forgotten. A function that always gives an empty list passes the first.)</p>
<p>Claessen and Hughes introduced this in 2000 with a tool called QuickCheck. In Python it is called <b>Hypothesis</b>. Four kinds of properties go a long way:</p>
${tb(['Kind', 'Example'], ['there and back', 'unpacking what was packed gives the original'], ['something stays true', 'sorted, and the same elements'], ['compare with a simple program', 'the quick search finds the same as the slow one'], ['twice is like once', 'tidying up a tidy text changes nothing'])}
<p>When the machine finds a failure, the input is usually long and full of accidental things. So the tool makes it smaller, as long as it still fails. This is called <b>shrinking</b>:</p>
${run('Which small list is left in the end? What does it tell you about the mistake?', `
def bad_max(xs):
    best = 0
    for x in xs:
        if x > best: best = x
    return best

def fails(xs):
    return len(xs) > 0 and \\
        bad_max(xs) != max(xs)

def shrink(xs):
    changed = True
    while changed:
        changed = False
        tries = [xs[:i] + xs[i+1:]
                 for i in range(len(xs))]
        tries += [xs[:i] + [int(xs[i] / 2)]
                  + xs[i+1:]
                  for i in range(len(xs))
                  if xs[i] < 0]
        for t in tries:
            if fails(t):
                xs, changed = t, True
                print(xs)
                break
    return xs
shrink([-8, -3, -3, -40])
`)}
<p>[−1] is left. One look, and you see it: the program begins with 0, and so it is wrong if all are negative.</p>
<p>Such tools don’t replace thinking. A mistake for exactly one value among four billion isn’t found by 100 random tries, as you saw in section 1. Edges you still choose yourself.</p>
${tryit('Which property would you state for “cut a text into lines of at most 20 letters”?', 'Every line has at most 20 letters; and if you join the lines, you get the same words in the same order. What about a word of 25 letters? The property forces you to decide it.')}
${more(`${a('https://hypothesis.readthedocs.io/', 'Hypothesis')}, the tool for Python.`)}

<h3>6. Would the tests notice?</h3>
<p>All tests are green. Is the program right, or are the tests blind? You can find out. <b>Break the program on purpose</b>, and look if a test turns red. Change <code>&lt;</code> to <code>&lt;=</code>, leave out a line, swap two arguments. Each broken version is called a <b>mutant</b>.</p>
${run('Four mutants of a function that limits a value. Which one survives, and which test is missing?', `
good = lambda x, lo, hi: \\
    lo if x < lo else hi if x > hi else x
mutants = {
 'no lower limit':
    lambda x, lo, hi: hi if x > hi else x,
 'no upper limit':
    lambda x, lo, hi: lo if x < lo else x,
 'limits swapped':
    lambda x, lo, hi: good(x, hi, lo),
 'always the middle':
    lambda x, lo, hi: (lo + hi) // 2}
tests = [((5, 0, 10), 5), ((-3, 0, 10), 0)]

assert all(good(*i) == o for i, o in tests)
for name, f in mutants.items():
    red = any(f(*i) != o for i, o in tests)
    print(name.ljust(18),
          'noticed' if red else 'SURVIVES')
`)}
<p>A survivor shows what nobody tests: here values above the upper limit. (Sometimes a mutant is just another way to write the same. Then it is right that no test notices.) All labs of this course are checked like this. In one of the exercises you write tests that have to catch eight mutants which you can’t see.</p>
${tryit('Your colleague’s tests have 95% coverage and let 6 of 10 mutants live. What do you tell him?', 'That his tests run the code, but don’t look closely at the results. For each survivor there is one line missing, usually an assert or an edge.')}

<h3>7. Tests that fail sometimes</h3>
<p>Yesterday the test was green, today it is red, and nobody has changed anything. Run it again, and it is green. Such tests are poison, because after a while nobody takes a red one seriously.</p>
<p>The reason is always the same: the test has an input that you don’t control. Look for these:</p>
${tb(['Hidden input', 'What to do'], ['the clock, the date', 'hand it over, as in section 4'], ['chance', 'fix the seed, and print it when the test fails'], ['the order of the tests', 'every test makes its own data'], ['other threads', 'wait for a <b>condition</b>, never for a fixed time'], ['the network', 'a fake, or a server on the same machine'])}
<p>The fourth is the most frequent. <code>sleep(1)</code> is enough on your machine and too short on a busy server. Better: “look every 10 ms if it is finished, and give up after 10 seconds”. That is quicker <b>and</b> safer.</p>
${tryit('A test fails always between 23:00 and midnight. What do you suspect?', 'It computes with “today” and “tomorrow” from the real clock, or two clocks have different time zones, and there it is already the next day. Hand over the time, and test 23:30 on purpose.')}

<h3>8. Finding the cause (6.005, reading 11)</h3>
<p>Something is wrong. Many people now change one line after the other and look if it helps. That can take days. A scientist would do it like this:</p>
<ol><li><b>Repeat it.</b> Find a small input that fails every time.</li><li><b>Look.</b> What exactly comes out, and what should come out? Is there a similar input that works? The difference between the two is a trace.</li><li><b>Make a guess</b> that fits everything you have seen.</li><li><b>Test the guess</b> with an experiment that could show it to be wrong. Change only one thing.</li><li>Go on with what you have learned.</li></ol>
<p>The strongest tool is <b>halving</b>. If data goes through ten steps, look at it after the fifth. If it is still right there, the first five are innocent. The same works with history: 1,000 changes ago it worked, and today it doesn’t. Ten tests are enough to find the change:</p>
${run('In which change did it break? How many versions are tried?', `
first_bad = 613          # nobody knows it
tried = 0
def works(version):
    global tried; tried += 1
    return version < first_bad

good, bad = 0, 1000
while bad - good > 1:
    middle = (good + bad) // 2
    if works(middle): good = middle
    else: bad = middle
print('first bad version:', bad)
print('tried:', tried)
`)}
<p>Git does this for you: <code>git bisect</code>. In the lab you write it, also for versions that can’t be tested because they don’t even start.</p>
<p><b>Repair it only when you can say why it happened.</b> Adding 1 until the test is green hides the mistake, and it comes back somewhere else. When you have the reason: first write a test that fails because of it, then repair, then look if the same mistake is in other places too.</p>
${tryit('The list shows 9 of 10 entries. A colleague adds 1 to the length, and now it is right. What do you say?', 'Why was one missing? Perhaps the loop begins at 1. Then the first entry is lost, and now the program reads beyond the end instead. Try a list with one entry, and an empty one.')}

<h3>9. What a result applies to</h3>
<p>“The tests are green.” For which version? Somebody ran them on Monday, on Tuesday a small thing was changed, and on Wednesday it was delivered. A test result is a statement about <b>one</b> state of the code. After any change it says nothing any more.</p>
<p>So store a fingerprint of the code with each result, and compare. You know hashes from N4:</p>
${run('One letter is changed after the test. What may you still say?', `
import hashlib
def mark(code):
    return hashlib.sha256(
        code.encode()).hexdigest()[:8]
code = 'def f(x): return x + 1'
result = {'passed': True,
          'code': mark(code)}
def report(code, result):
    if result is None: return 'not run'
    if result['code'] != mark(code):
        return 'out of date'
    return 'passed' if result['passed'] \\
        else 'failed'
print(report(code, result))
print(report(code.replace('1', '2'),
             result))
print(report(code, None))
`)}
<p>The third case is important. A test that couldn’t run, for example because the database was missing, has <b>not</b> passed. It is a third result of its own. Count it as such, or one day all your tests are skipped, and everything is green.</p>
${tryit('Why isn’t the date of the file enough?', 'It changes when somebody saves without changing anything, or copies the project. And it can stay old when an older version is brought back. The content decides, and so its hash.')}

${work([
 '<b>Mutants of your own.</b> Take a function from an earlier project with tests. Break it in ten ways, one at a time. How many are noticed?',
 '<b>Let a machine look.</b> Install Hypothesis and write one property for your shell’s word cutter from N3, or for any function that turns something round and back.',
 '<b>Bisect.</b> In a repository of yours, hide a mistake in a commit in the middle, and find it with <code>git bisect run</code>.',
 '<b>Hunt a flaky one.</b> Run your tests 50 times in a loop, and in random order. Does one ever fail?'], [
 'Write the groups and edges for a function that splits a restaurant bill among n people, in cents.',
 'Describe a mistake that took you a long time to find. Where could you have halved?',
 'Write one property for each of the four kinds, for functions of your own.'])}
${talk(
 ask('How do you decide what to test?', 'I divide the inputs into groups that should behave alike, take one from each, and then the edges between them: empty, one, last, one more. I test what the description promises, and not how it is done inside. Money, rights and things that can’t be undone get more tests than the color of a button. Where a simple rule holds for all inputs, I let a tool make random ones.', 'What don’t you test? When do you have enough?'),
 ask('A test fails now and then. What do you do?', 'I don’t just run it again. A test that fails sometimes has an input that I don’t control: time, chance, order or another thread. I run it a hundred times and look for the pattern, and print the seed. Then I hand over the clock or the seed, or wait for a condition in place of a fixed time. If I can’t repair it today, I take it out visibly, with a name and a date.', 'Could it be a real mistake in the program? (Yes, often a race.)'),
 ask('Tell me about a difficult bug and how you found it.', 'Here I want to hear steps: how you made it repeatable, what you saw, which guess you had, which experiment showed that it was wrong, how you halved the search. And at the end the reason, the test that now protects against it, and whether it was elsewhere too. (Write your own story down before the interview.)', 'What would have found it earlier?'))}
`});

/* ---------- C5 ---------- */
Object.assign(window.RES.C5, {
why: `Your service is running, and people rely on it. Now you want to change it, every week, without anybody noticing. And when something breaks, you want to know it before the users call, and to have it repaired in minutes. This module covers the way from a change to the running service, how one measures if users are well served, and how to get everything back when it is lost. The words for failures come from MIT’s 6.033, and the measuring from Google’s books on reliability.`,
lesson: `
<h3>1. Build once</h3>
<p>You change a line, and the change travels: it is checked, tested, packed into an <b>image</b> (a file with your program and everything that it needs, C1), tried out, and at last brought into <b>production</b>, where the real users are. Such a chain is called a <b>pipeline</b>.</p>
<p>The most important rule: <b>what was tested is what is delivered, byte for byte.</b> Many people build a second time for production, “with the same code”. But in the meantime a library has brought out a new version. Now something runs there that nobody has ever tested.</p>
<p>So give each image a name that is computed from its content, a <b>digest</b>. (It is a hash, as in Git, N4.) Only this name is passed on from station to station:</p>
${run('The code is the same. Why are the two images different?', `
import hashlib
def build(code, library):
    content = code + library
    return hashlib.sha256(
        content.encode()).hexdigest()[:10]

tested = build('app v7', 'lib 2.1')
again  = build('app v7', 'lib 2.2')
print('tested :', tested)
print('rebuilt:', again)

evidence = {tested: 'all tests passed'}
def may_go_live(digest):
    return digest in evidence
print(may_go_live(tested),
      may_go_live(again))
`)}
<p>The result of a test belongs to <b>one</b> digest and says nothing about another (B5, section 9). In the lab you write the function that decides if an image may go live, and lists every reason if not.</p>
${tryit('An image is called app:latest. What is wrong with this name?', 'It can point to something else tomorrow. If you go back to “latest” after a failure, you get the broken version again. A digest never changes its meaning.')}

<h3>2. Four ways to release</h3>
<p>You have ten servers with the old version. How does the new one get there?</p>
${tb(['Way', 'What happens', 'How you undo it'], ['<b>rolling</b>', 'one server after the other is replaced', 'the same again, backwards: slow'], ['<b>blue-green</b>', 'ten new ones are built beside the old, and then all traffic is moved', 'move it back: seconds'], ['<b>canary</b>', '1% of the traffic goes to the new version. If all is well, more', 'send it back'], ['<b>feature flag</b>', 'the new code is there everywhere, but switched off', 'switch it off'])}
<p>(Miners used to take a canary along. It noticed bad air first.) In the first three, old and new versions run <b>side by side</b> for a while. So each must be able to live with the other’s data. That is why B3 changes tables in small steps.</p>
<p>How long must a canary run? Long enough to see a difference. The old version fails in 0.1% of all requests, the new one in 1%:</p>
${run('How many failures do you expect in each version? When can you tell them apart?', `
import random
random.seed(5)
def fails(rate, n):
    return sum(random.random() < rate
               for _ in range(n))
for n in (100, 1000, 10000):
    old = [fails(.001, n) for _ in range(5)]
    new = [fails(.01, n) for _ in range(5)]
    print(n, 'requests: old', old,
          ' new', new)
`)}
<p>With 100 requests, one failure proves nothing. With 1,000 you expect 1 against 10, and that is clear enough. Decide the number <b>before</b> you look. Otherwise you stop at the moment when it looks good.</p>
${tryit('The new version deletes a column that the old one needs. Which of the four ways can still be undone?', 'None. The old version doesn’t run any more, whatever you do with the servers. So never remove something in the same step in which you stop using it.')}

<h3>3. Measuring what users get</h3>
<p>“Is the service running?” is a bad question. The program may be running while every request takes 20 seconds. Ask: <b>how many of the users got what they wanted, in good time?</b></p>
<ul><li>An <b>SLI</b> (indicator) is this share: good requests divided by all valid ones. For example: answered correctly, and within 300 ms.</li><li>An <b>SLO</b> (objective) is your goal for it: 99.9% over 30 days.</li><li>What is left, 0.1%, is the <b>error budget</b>. With 10 million requests in the month, 10,000 may fail.</li></ul>
<p>The budget is a clever idea, because it ends an old quarrel. Developers want to release often, and operators want peace. Now both look at the same number. If there is budget left, release. If it is used up, repair first.</p>
${run('What does each additional nine allow in a month?', `
minutes = 30 * 24 * 60
for goal in (99, 99.9, 99.99, 99.999):
    share = 1 - goal / 100
    print(f'{goal}%:',
          round(minutes * share, 1),
          'minutes, or',
          round(10_000_000 * share),
          'of 10 million')
`)}
<p>99.999% allows 26 seconds in a month. No human being can even open a laptop in that time. So ask what users really need, before you promise something. Most of them can’t tell 99.9% from 99.99%, because their own network fails more often.</p>
<p>If you may measure only four things, Google’s book recommends: how long answers take, how many requests come, how many fail, and how full the scarcest part is (memory, disk, connections). Measure the time of <b>failed</b> requests separately. An error after 2 ms makes the average look better.</p>
${tryit('Your service depends on another one that promises 99.9%. Can you promise 99.95%?', 'Not if every request needs it. Then you can’t be better than it is. You can if you have an answer for its failures, for example yesterday’s values from a store of your own.')}

<h3>4. Alerting on the budget</h3>
<p>When should a telephone ring at night? If it rings at every single failure, people switch it off. If it rings only when the month’s goal is missed, it is too late.</p>
<p>Look at how <b>quickly</b> the budget is being used up. The <b>burn rate</b> is the present error rate divided by the allowed one. With a goal of 99.9%, 0.1% may fail. If 1% fail right now, the burn rate is 10. At this speed the budget for 30 days is gone after 3.</p>
${run('How much of the month’s budget is gone after each of these?', `
hours = 30 * 24
def used(burn, window):
    return f'{100 * burn * window / hours:.0f}%'
print('14.4 for 1 hour  :', used(14.4, 1))
print('6 for 6 hours    :', used(6, 6))
print('1 for 3 days     :', used(1, 72))
print('1000 for 2 minutes:',
      used(1000, 2 / 60))
`)}
<p>The first three are the limits that Google’s workbook recommends:</p>
${tb(['Burn rate', 'Over', 'Budget used', 'What to do'], ['14.4', '1 hour', '2%', 'wake somebody up'], ['6', '6 hours', '5%', 'wake somebody up'], ['1', '3 days', '10%', 'write a ticket for tomorrow'])}
<p>One detail makes it useful. After the repair, the last hour still contains many failures, and the alarm would go on ringing. So also look at a <b>short</b> window, a twelfth as long, here 5 minutes. Only if <b>both</b> are too high, it rings.</p>
<p>And a rule for every alarm: wake a person only if it is urgent, if he can <b>do</b> something about it, and if users notice it. An alarm that is usually ignored teaches everybody to ignore alarms.</p>
${tryit('“The disk is 80% full.” Alarm or ticket?', 'Ticket, if it fills slowly. Better: compute when it will be full. If that is in four hours, alarm. If it is in three weeks, ticket.')}

<h3>5. When it breaks</h3>
<p>It is three in the morning, and nothing works. The order of the steps decides how long it takes:</p>
<ol><li><b>First help the users.</b> Go back to the old version, switch the flag off, add machines. You needn’t know the cause for this.</li><li><b>Divide the work.</b> One person decides and writes down what happens when. Others search. One tells the people outside.</li><li><b>Only then look for the cause.</b> Tomorrow, with coffee.</li></ol>
<p>Afterwards you write a report. MIT’s textbook has three words for it that are often mixed up:</p>
${tb(['Word', 'Meaning', 'Example'], ['<b>fault</b>', 'the defect, perhaps years old', 'no time limit for questions to the database'], ['<b>error</b>', 'the wrong state that comes from it', 'all connections are taken by one slow report'], ['<b>failure</b>', 'the service doesn’t do what it promised', 'nobody can log in'])}
<p>“The database failed” is hardly ever the fault. Something has allowed one slow question to take everything.</p>
<p>A good report has no culprit. Not “Ben deployed a mistake”, but “the pipeline let a change through that wasn’t tested with real data”. That isn’t politeness. If people are punished for what they report, the next report will leave it out, and you learn nothing. At the end stands a list of what will change, each with a name and a date.</p>
${tryit('Ask “why” five times: the page was down because the disk was full. Why?', 'For example: logs filled it. Why? One request wrote a megabyte each time. Why? A debugging line was left in. Why did nobody notice? The check for disk space only warned at 95%. Why? Nobody had ever looked at the limit. Now you have three things to repair, and not only the disk.')}

<h3>6. Availability is two numbers</h3>
<p>How do you become more reliable? Most people think: fail less often. There is a second way. Let MTTF be the average time until a failure, and MTTR the average time until it is repaired:</p>
${eq('availability = MTTF / (MTTF + MTTR)')}
${run('What is better: failing half as often, or repairing twice as fast?', `
def av(days, minutes):
    up = days * 24 * 60
    return f'{100 * up / (up + minutes):.3f}%'
print('every 30 days, 43 min :', av(30, 43))
print('every 60 days, 43 min :', av(60, 43))
print('every 30 days, 21.5 min:',
      av(30, 21.5))
`)}
<p>Exactly the same. And repairing more quickly is usually much cheaper: small changes that are easy to undo, a way back that has been practised, an alarm that comes in time. That is why teams that release every day are often <b>more</b> reliable than those that release twice a year. Each change is small, and if something breaks, everybody knows what it was.</p>
${tryit('Two servers, each available 99% of the time, and one is enough. How available is the pair?', 'Both are down in 0.01 · 0.01 = 0.0001, so 99.99%. But only if they fail independently. If both have the same mistake, or the same power line, it stays near 99%.')}

<h3>7. A backup is a restore that you have tested</h3>
<p>Everybody makes backups. The question is another one: have you ever brought one <b>back</b>? There are many ways to notice too late that it doesn’t work: the file is empty since March, the password for it is stored on the machine that has burned, or it takes three days.</p>
<p>Decide two numbers beforehand:</p>
<ul><li><b>How much may be lost?</b> If you copy once a day, up to one day is gone.</li><li><b>How long may it take</b> until everything runs again?</li></ul>
<p>Then practise it regularly: restore into an <b>empty</b> database, and measure both. And compare the content, not only the number of rows. One changed value leaves every count the same:</p>
${run('One digit is different in the restored copy. Which check notices?', `
import hashlib
def fingerprint(rows):
    h = hashlib.sha256()
    for row in sorted(rows):
        h.update(repr(row).encode())
    return len(rows), h.hexdigest()[:10]

original = [(1, 'Ana', 500),
            (2, 'Ben', 120)]
restored = [(2, 'Ben', 120),
            (1, 'Ana', 50)]
a, b = map(fingerprint,
           (original, restored))
print(a); print(b)
print('counts equal:', a[0] == b[0])
print('content equal:', a[1] == b[1])
`)}
<p>The rows are sorted first, since the order may be different after a restore, and that is no mistake.</p>
${tryit('Is a second database that copies every change at once a backup?', 'No. It helps if a machine breaks. But if somebody deletes a table by mistake, it is deleted in the copy a moment later. You need both, and at least one copy in another place.')}
${more(`Google’s books are free to read: ${a('https://sre.google/sre-book/table-of-contents/', 'Site Reliability Engineering')}, and ${a('https://sre.google/workbook/alerting-on-slos/', 'the chapter on alarms')} with the numbers from section 4.`)}

${work([
 '<b>Measure yourself.</b> Let a small program ask your service once a minute for a day. Compute the SLI. What failed, and when?',
 '<b>Practise the way back.</b> Bring out a version with a mistake on purpose, and stop the time until the old one runs again.',
 '<b>Fill the disk.</b> In a container with a small volume, write until it is full. What does your service do? What do the logs say?',
 '<b>Restore something of your own.</b> Take your real backup of photos or notes, and restore ten files from it. Today.'], [
 'Define an SLI and an SLO for three things that you use, such as the lift in your house or the bus. How large is the budget?',
 'Read a public report about a failure of a large company, and mark fault, error and failure.',
 'Write a page: what would you do in the first ten minutes if your service was down? Then try it out.'])}
${talk(
 ask('How do you release a change safely?', 'Small changes, tested, built once, and the same image through all stages. It goes to a small part of the traffic first, and I compare its error rate and times with the old version, with a number of requests that I decided beforehand. If something is wrong, I go back first and search afterwards. Changes to the database are made in steps that both versions can live with.', 'What can’t be undone, and how do you handle that?'),
 ask('What is an error budget?', 'If the goal is 99.9%, then 0.1% may fail: with 10 million requests that is 10,000 in a month. As long as something is left, we release and take risks. If it is used up, we work on stability. So the discussion between speed and safety gets a number. For alarms I look at how quickly it is being used up.', 'Who decides on the goal? What if nobody does anything when the budget is gone?'),
 ask('Tell me about a failure and what you learned.', 'I would tell it in this order: what users noticed, and for how long. What we did first to help them. How we found the cause, and what I believed wrongly at first. Then the fault behind it, and which two or three things we changed so that this kind of failure can’t happen again. (Use the report from the project for this.)', 'What would have shortened it by half?'))}
`});
}
