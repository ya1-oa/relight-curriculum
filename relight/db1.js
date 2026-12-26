// Part 6, rewritten from the first line to the last (CP-0044): B2 and B3, a database.
{
const { more, a, run, ask, tryit, talk, work, tb } = GROW, sh = t => `<pre>\n${t}\n</pre>`, eq = t => `<div class="scroll eq"><span>${t}</span></div>`;

/* ---------- B2 ---------- */
Object.assign(window.RES.B2, {
why: `When a web page is slow, the reason is usually its database, and usually one of three things: a question for every single row, a missing index, or a page that is found by counting past all the others. The first half of this module shows how to see and repair these, after the documentation of PostgreSQL and Django. The second half goes underneath, after MIT’s course 6.830: how rows lie on the disk, what each way to find them costs, and how a database chooses among thousands of ways. You compute the costs by hand, and then build the parts of a database that pay them.`,
lesson: `
<h3>1. Reading a plan</h3>
<p>You ask a database for “all open orders of customer 7”. In the language SQL that is:</p>${sh(`SELECT * FROM orders
WHERE customer = 7 AND status = 'open'`)}
<p>This says <b>what</b> you want. It doesn’t say <b>how</b> to find it. Should the database go through all rows? Is there a sorted list by customer that would help? It decides this itself, and the decision is called a <b>plan</b>. The part of the database that makes it is the <b>planner</b>.</p>
<p>You can look at the plan. Put <code>EXPLAIN</code> in front of the question (in SQLite <code>EXPLAIN QUERY PLAN</code>). You did this in the first stage of the project, or will do it now. There are two words to look for:</p>
${tb(['SQLite says', 'PostgreSQL says', 'Meaning'], ['SCAN', 'Seq Scan', 'it goes through the whole table'], ['SEARCH … USING INDEX', 'Index Scan', 'it uses a sorted list to go directly to the right rows'])}
<p>PostgreSQL also writes how many rows it <b>expects</b> in each step. With <code>EXPLAIN ANALYZE</code> it carries out the question too, and writes beside it how many there really <b>were</b>, and how long it took. (So don’t use it on a <code>DELETE</code> that you don’t mean.)</p>
<p>A plan is a tree. Read it from the innermost line outwards. And look for the first line in which the two numbers are far apart: expected 5 rows, got 50,000. The planner chose its way because it believed in 5. That line is nearly always where the trouble begins.</p>
${tryit('A plan says SCAN for a table with 40 rows. Is that bad?', 'No. 40 rows lie on one or two pages, and reading them all is as quick as looking into an index. A scan is a problem only if the table is large and few of its rows are needed.')}

<h3>2. What a composite index can serve</h3>
<p>An <b>index</b> is a sorted copy of some columns, with a reference to each row. Think of a telephone book: sorted by last name, and within one name by first name. That is an index over (last name, first name). What can you find quickly in it?</p>
<ul><li>Everybody called Miller: yes, they stand together.</li><li>Anna Miller: yes, even quicker.</li><li>Everybody whose first name is Anna: <b>no</b>. They are scattered over the whole book.</li></ul>
<p>That is nearly the whole theory of indexes over several columns. The order of the columns decides.</p>
${run('Which conditions lead to one piece of neighbouring entries?', `
rows = sorted((t, s, d)
    for t in (1, 2, 3)
    for s in ('done', 'open')
    for d in (10, 20, 30))

def places(test):
    hit = [i for i, r in enumerate(rows)
           if test(*r)]
    span = hit[-1] - hit[0] + 1
    return f'{len(hit)} hits in {span} rows'

print('tenant 2:         ',
      places(lambda t, s, d: t == 2))
print('tenant 2, open:   ', places(
    lambda t, s, d: (t, s) == (2, 'open')))
print('only open:        ',
      places(lambda t, s, d: s == 'open'))
print('2, open, after 15:', places(
    lambda t, s, d: (t, s) == (2, 'open')
                    and d > 15))
`)}
<p>From this comes a rule for choosing the order: <b>first the columns that you compare with =, then the one by which you sort or ask for a range.</b> With an index over (tenant, status, updated_at), this question reads exactly 20 neighbouring entries, and nothing has to be sorted:</p>${sh(`WHERE tenant = 7 AND status = 'open'
ORDER BY updated_at DESC LIMIT 20`)}
<p>(A <b>tenant</b> is one of several customers who share the same system.)</p>
<p>New versions of PostgreSQL can do a little more. If you ask only for the status, they can repeat the search for each tenant. This is called <b>skip scan</b>. It helps if there are five tenants, and not if there are 10,000.</p>
<p>Why not simply an index for everything? Because each one costs something. Every new row must be entered in all of them. And if a question needs a large part of the table anyway, going through it is quicker. Section 9 shows why, with numbers.</p>
${tryit('The question is: WHERE city = ? AND price < ? ORDER BY price. Which index?', '(city, price). First the column with =, then the one with the range, which is also the order. With (price, city) the database would have to go through all cheap things in every city.')}
${more(`${a('https://use-the-index-luke.com/', 'Use The Index, Luke')}, a free book about exactly this, with examples for all large databases.`)}

<h3>3. One query for each row</h3>
<p>In many programs you don’t write SQL yourself. A library turns rows into objects. Such a library is called an <b>ORM</b>, for object-relational mapper. In Django it looks like this:</p>${sh(`for claim in Claim.objects.all()[:50]:
    print(claim.number, claim.room.name)`)}
<p>How many questions does this send to the database? It looks like one. But <code>claim.room</code> isn’t there yet. When you read it, the library quickly asks the database, for <b>each</b> claim: 1 + 50 = 51 questions. Each needs a trip to the other machine and back. This is called the <b>N + 1 problem</b>, and it is the most frequent reason for slow pages.</p>
${run('Each trip takes 2 ms. How long does the page need for 50 and for 1,000 rows?', `
trips = 0
rooms = {i: f'room {i}'
         for i in range(1000)}
def ask(ids):        # one trip each time
    global trips; trips += 1
    return {i: rooms[i] for i in ids}

for n in (50, 1000):
    trips = 1                  # the list
    for i in range(n): ask([i])
    slow = trips
    trips = 1
    ask(range(n))        # all at once
    print(n, 'rows:', slow * 2, 'ms or',
          trips * 2, 'ms')
`)}
<p>The remedy is to say beforehand what you will need:</p>
<ul><li><code>select_related("room")</code> fetches the room <b>together</b> with the claim, in the same question. It fits if there is exactly one.</li><li><code>prefetch_related("documents")</code> sends <b>one more</b> question for the documents of all claims, and distributes them in Python. It fits if there can be many. In a common question, the claim would be repeated for each of its documents.</li></ul>
<p>From Django 6.1 on, there are also <b>fetch modes</b>. With one of them, the first access loads the rooms of all claims at once, so 51 questions become 2 by themselves. Another one gives an error if you have forgotten to say it.</p>
<p>The best protection is a test that <b>counts</b>: “this page needs at most 3 questions”. In Django that is <code>assertNumQueries</code>. Without it, somebody adds one harmless line next month, and the page is slow again.</p>
${tryit('Your page is fast on your machine and slow for customers. You have 10 rows, and they have 2,000. What do you check first?', 'The number of questions. If it grows with the number of rows, that is N + 1. With 10 rows and a database on the same machine nobody notices.')}

<h3>4. Finding page 500</h3>
<p>You show 20 entries on each page. The obvious way for page 501:</p>${sh(`ORDER BY updated_at DESC
LIMIT 20 OFFSET 10000`)}
<p>“Skip 10,000, then give me 20.” But the database can’t jump to entry 10,001, because it doesn’t know where that is. It reads 10,020 and throws 10,000 away. The further back, the slower.</p>
<p>And the result can be wrong too. While you read page 1, somebody adds a new entry at the top. Everything moves down by one. On page 2 you see the last entry of page 1 again.</p>
${run('Something new arrives between page 1 and page 2. What does each way show?', `
rows = list(range(10, 0, -1)) # newest first
def offset(skip, n=3):
    return rows[skip:skip + n]
def after(last, n=3):
    return [r for r in rows if r < last][:n]

one = offset(0)
print('page 1       ', one)
rows.insert(0, 11)              # new entry
print('offset, page 2', offset(3))
print('after 8      ', after(one[-1]))
`)}
<p>The better way remembers the <b>last entry that was seen</b> and asks for what comes after it. This is called <b>keyset pagination</b>:</p>${sh(`WHERE (updated_at, id) < (:last_time, :last_id)
ORDER BY updated_at DESC, id DESC
LIMIT 20`)}
<p>With an index over these two columns, the database goes directly to the place and reads 20 entries, on page 1 as on page 500.</p>
<p>Why the <code>id</code> as well? Two entries can have the same time. If the end of a page falls between them, one would be left out or shown twice. The id decides in such a case. What you give up: nobody can jump to page 500 directly. For a list in which people scroll, that doesn’t matter.</p>
${tryit('Is (updated_at, id) < (5, 9) the same as updated_at < 5 AND id < 9?', 'No. It means: an earlier time, or the same time and a smaller id. The row (4, 50) belongs to it, and the second condition would lose it.')}

<h3>5. Isolation, and the check that races</h3>
<p>Several users work with the same database at once. A <b>transaction</b> is a group of steps that belong together: all of them take effect, or none. But what does one transaction see of the others that are still running? You choose this with the <b>isolation level</b>. In PostgreSQL:</p>
${tb(['Level', 'A question sees'], ['Read Committed (the default)', 'what was finished before <b>this question</b> began'], ['Repeatable Read', 'what was finished before the <b>transaction</b> asked its first question'], ['Serializable', 'the same, and the result must be as if all had run one after the other'])}
<p>On the first level, two equal questions in the same transaction can give different answers. On the two higher ones, your transaction may be refused with an error, and then your program has to run it again.</p>
<p>Now an example that nearly everybody gets wrong once. “If there is no user with this address, create one.” Two requests come at the same moment:</p>
${run('Both look first. How many users are there afterwards?', `
users = []
def look(mail): return mail in users

# two requests, step by step in turn
a_sees = look('ana@x')
b_sees = look('ana@x')
if not a_sees: users.append('ana@x')
if not b_sees: users.append('ana@x')
print('first look, then write:', users)

unique = {}
def insert(mail, who):   # one single step
    return unique.setdefault(mail, who)
print(insert('ana@x', 'request A'))
print(insert('ana@x', 'request B'))
print('unique:', unique)
`)}
<p>Between looking and writing there is a gap, and in this gap the other one looks too. A transaction on the first two levels doesn’t help, because neither of them has read something that the other one <b>changed</b>. There was nothing there.</p>
<p>What helps is a rule in the database itself: <code>UNIQUE (email)</code>. It is checked at the moment of writing, and there is no gap. With <code>INSERT … ON CONFLICT</code>, the loser doesn’t get an error, but the row that is already there. Remember the form of this mistake, <b>first check, then act</b>. You will meet it with files, with seats in a theatre and with money.</p>
${tryit('“If the stock is > 0, subtract 1”, as two questions. Where is the gap, and how do you close it?', 'Between reading and subtracting. Two buyers both see 1. Do it in one step: UPDATE … SET stock = stock - 1 WHERE id = ? AND stock > 0, and look at how many rows were changed. If it is 0, it was sold out.')}

<h3>6. One table, many customers</h3>
<p>A hundred companies use your program, and their data stands in the same table, with a column <code>tenant_id</code>. Every question needs the condition <code>WHERE tenant_id = …</code>. One day somebody forgets it in one place, and company A sees the invoices of company B. For your firm that is a catastrophe.</p>
<p>So don’t rely on everybody remembering. There are two lines of defence:</p>
<ul><li><b>In the program:</b> a small layer through which every question has to go, and which always adds the condition. You build this in the lab.</li><li><b>In the database:</b> PostgreSQL has <b>row-level security</b>. You write a rule for a table, and the database applies it to every question, whoever asks. If a table is protected and has no rule yet, one sees no rows at all.</li></ul>
<p>There is a trap in the second, and the manual warns of it: the <b>owner</b> of a table is not bound by the rule. If your program connects as the owner, which is common, nothing is protected. Use another user for the program, or <code>FORCE ROW LEVEL SECURITY</code>. And write a test that tries to read foreign rows. Otherwise you only believe that you are protected.</p>
${tryit('Which test would you write for this?', 'Create a row for company A and one for B. Connect in the same way as the program does, as company A, and ask for everything without a condition. The result may contain only the row of A. Then also try to change and delete the row of B.')}

<h3>7. Underneath: what a page read costs</h3>
<p>Now we open the lid. A database keeps its data on a disk. Reading from it isn’t like reading from memory: before the first byte arrives, there is a pause. MIT’s course computes with round numbers for a spinning disk:</p>
${tb(['', 'Time'], ['find the place (a <b>seek</b>)', '10 ms'], ['read 1 MB in a row', '10 ms'], ['one instruction of the processor', '0.000001 ms'])}
<p>So during one seek, the processor could do ten million instructions. Now compute:</p>
${run('Which costs more: twice as much data, or one more place?', `
SEEK, PER_MB = 10, 10       # ms
def cost(places, kb):
    return places * SEEK \\
        + kb / 1000 * PER_MB

print('10 KB in one place ', cost(1, 10))
print('20 KB in one place ', cost(1, 20))
print('20 KB in two places', cost(2, 20))
print('1 MB in one place  ', cost(1, 1000))
print('100 x 10 KB apart  ',
      cost(100, 1000))
`)}
<p>Reading more from the <b>same</b> place costs nearly nothing. Every new place costs a lot. That is why databases never read a single row. They read whole <b>pages</b>, for example 8 KB, and try to keep together what is needed together. A plan is judged above all by two numbers: how many places, and how many pages.</p>
<p>Today’s disks without moving parts (SSDs) have a much shorter pause. The difference is smaller, but it is still there, and the way of counting is the same. You have seen the same thing with the caches in F1.</p>
${tryit('A table has 100 MB. Reading it completely, or 200 single rows at random places: which is quicker?', 'Completely: 10 + 1,000 = about 1 second. 200 places: 200 · 10 ms = 2 seconds. So 200 single rows already cost twice as much as the whole table.')}

<h3>8. Heap pages and record ids</h3>
<p>How do rows lie on a page? In the lab all rows of a table are equally long, and that makes it simple. The page is a row of places, called <b>slots</b>. At the beginning stands a list of bits: 1 means that this slot is used, 0 that it is free.</p>
<p>How many rows fit? Each needs its own bytes and one bit. For a page with P bytes and rows with t bytes, everything counted in bits:</p>
${eq('rows = ⌊8P / (8t + 1)⌋')}
<p>(The signs ⌊ ⌋ mean: round down.) With 4,096 bytes and rows of 100 bytes: 32,768 / 801 = 40.9, so 40 rows, and 5 bytes for the bits.</p>
${run('How many bytes are left over on this page?', `
def page(P, t):
    rows = 8 * P // (8 * t + 1)
    head = (rows + 7) // 8
    left = P - head - rows * t
    return rows, head, left
print(page(4096, 100))
print(page(4096, 8))

bits = bytes([0b00010110])
used = [i for i in range(8)
        if bits[i // 8] >> i % 8 & 1]
print('used slots:', used)
`)}
<p>Every row has an address: which page, and which slot. This pair is the <b>record id</b>. An index contains exactly such ids: “customer 7 is on page 312, slot 4”.</p>
<p>And if rows have different lengths, such as texts? Then the page has a small table of contents, with the beginning and the length of each row. A row can then be moved within its page without a new address: only the table of contents changes. Such a page is called a <b>slotted page</b>.</p>
${tryit('You delete the row in slot 4. What happens to the page?', 'Only one bit is set to 0. The bytes of the row are still there until another row takes the slot. That is one reason why deleted data can sometimes be recovered.')}

<h3>9. Access paths: scans and indexes</h3>
<p>There are three ways to the rows that you want:</p>
<ol><li><b>Scan:</b> read all pages of the table, one after the other. One seek, and then everything in a row.</li><li><b>Clustered index:</b> the table itself is sorted by the key of the index. So the rows that you want stand next to each other.</li><li><b>Unclustered index:</b> the index is sorted, but the rows lie anywhere in the table. For each row you may have to go to another page.</li></ol>
<p>Which is best depends on how <b>many</b> rows you want. Let F be the share, for example 0.01 for one in a hundred. The course gives these costs, in pages:</p>
${run('A table with 100,000 rows on 1,000 pages. From which share on is the scan better than the unclustered index?', `
pages, rows, index = 1000, 100000, 100
print('share   clust. unclust.  scan')
for F in (.0001, .001, .01, .05, .5):
    c = F * (index + pages)
    u = F * (index + rows)
    print(f'{F:<7} {c:6.0f} {u:8.0f}',
          f'{pages:6}')
`)}
<p>From 1% on, the unclustered index is already as bad as reading everything. That is the solution to a riddle which confuses many people: “I have made an index, and the database doesn’t use it!”. It is right. If a column has only four different values, each value matches a quarter of the table. Then an index makes things worse.</p>
${tryit('A table can have only one clustered index. Why?', 'Because its rows can lie in only one order. A telephone book can be sorted by name or by number, but not by both.')}

<h3>10. Operators as iterators</h3>
<p>A plan is a tree of small workers. One reads the table, one filters, one adds up. How do they work together? The simplest idea: each finishes its work and hands over the complete result. With 10 million rows, that would fill the memory again and again.</p>
<p>So every worker has the same three buttons: <code>open</code>, <code>next</code> and <code>close</code>. Whoever wants a row presses <code>next</code> on the worker below, and that one presses <code>next</code> on the one below it. One row after the other comes up. In Python this is a generator:</p>
${run('How many rows does the scan read, if only two are wanted?', `
def scan(table):
    for row in table:
        print('  read', row)
        yield row

def keep(test, below):
    return (r for r in below if test(r))

def limit(n, below):
    for _ in range(n):
        yield next(below)

prices = [5, 80, 12, 95, 70, 88]
plan = limit(2, keep(
    lambda p: p > 50, scan(prices)))
print(list(plan))
`)}
<p>The scan stops after four rows, although nobody told it about the limit. Only two kinds of workers have to see everything first: one that sorts, and one that builds a table for looking things up.</p>
<p>In the lab you write filter, join, adding up, insert and delete in exactly this form. Because all have the same buttons, they can be plugged together in any way.</p>
${tryit('Why does ORDER BY price LIMIT 2 have to read everything, if there is no index on price?', 'The cheapest row could be the last one. Only when all have been seen is it known which two are the smallest. (It needn’t remember all of them, though: a heap with two entries is enough, F3.)')}

<h3>11. Join algorithms and their I/O</h3>
<p>Orders are in one table, and customers in another. To put them together is a <b>join</b>. How would you do it with two stacks of cards? There are three basic ways.</p>
<ul><li><b>Nested loops.</b> Take each order, and go through the customers until you find the right one. Good if the customers fit into memory, or if there is an index.</li><li><b>Sort and merge.</b> Sort both stacks by customer number. Then go through both side by side, like the zip of a jacket.</li><li><b>Hash.</b> Put the customers into a dictionary by number (F3). Then look up each order.</li></ul>
<p>What does it cost, if the tables don’t fit into memory? Write |R| and |S| for the number of their pages, and M for the pages of memory.</p>
${tb(['Way', 'Pages read and written', 'Needs'], ['nested loops, the small one in memory', '|R| + |S|', 'M ≥ the smaller table'], ['sort and merge', 'about 3 · (|R| + |S|)', 'M > √ of the larger one'], ['simple hash, in N rounds', 'N · (|R| + |S|)', 'N = the smaller one / M, rounded up'], ['Grace hash', '3 · (|R| + |S|)', 'M ≥ √ of the smaller one'])}
<p>Where does the 3 come from? In the <b>Grace hash join</b>, you first divide both tables by the hash of the key into small parts: read everything, write everything. Equal keys land in parts with the same number. Then read the parts in pairs, each of which fits into memory. So each page is read, written, and read again.</p>
<p>Two examples from an exam of the course, with 102 pages of memory. Tables with 100 and 1,000 pages: the small one fits, so 1,100. Tables with 1,000 and 5,000 pages: Grace hash, 3 · 6,000 = 18,000. A study that the course discusses found that sorting and hashing need about the same number of pages, but hashing needs less work of the processor.</p>
${tryit('Two tables with 400 and 900 pages, and 50 pages of memory. What do the simple and the Grace hash join cost?', 'Simple: 400 / 50 = 8 rounds, 8 · 1,300 = 10,400. Grace: √400 = 20, and 50 is enough, so 3 · 1,300 = 3,900.')}

<h3>12. Choosing a plan: Selinger’s optimizer</h3>
<p>You join five tables. In which order? There are 5! = 120 orders, and for each join several ways. For ten tables there are 3.6 million orders. The database must choose a good one, in a few milliseconds. The method comes from Patricia Selinger and others, from 1979, and is still the model for nearly all databases. It has three parts.</p>
<p><b>Part 1: guess how many rows are left.</b> That share is called <b>selectivity</b>. If a column has 50 different values, <code>col = 7</code> keeps about 1/50. If the values go from 0 to 100, <code>col &gt; 80</code> keeps about 20/100. Two conditions with AND: multiply. With OR: 1 − (1 − F₁)(1 − F₂). For better guesses, a database keeps a <b>histogram</b>: how many rows have values from 0 to 9, from 10 to 19, and so on.</p>
<p><b>Part 2: compute the cost</b> of each step, as in the last sections. For nested loops: the cost of the outer table, plus, for each of its rows, the cost of the inner one.</p>
<p><b>Part 3: don’t try all orders.</b> Here comes dynamic programming (F4). The best way to join {A, B, C} ends with one of the three. Before that, the other two were joined, and of course in <b>their</b> best way. So compute the best way for every pair, then for every three, and so on, and remember each.</p>
${run('Which order is the cheapest, and what does the worst one cost?', `
from itertools import combinations
from itertools import permutations
rows = {'A': 1000, 'B': 100, 'C': 10}
keep = {'AB': .01, 'BC': .1, 'AC': 1}
def size(S):
    n = 1
    for t in S: n *= rows[t]
    for x, y in combinations(sorted(S), 2):
        n *= keep[x + y]
    return n
def cost(order):   # rows made on the way
    return sum(size(order[:k]) for k in
               range(2, len(order) + 1))

best = {t: (0, t) for t in 'ABC'}
for k in (2, 3):
    for S in combinations('ABC', k):
        best[''.join(S)] = min(
            (best[''.join(x for x in S
                          if x != t)][0]
             + size(S),
             best[''.join(x for x in S
                          if x != t)][1] + t)
            for t in S)
print('best:', best['ABC'])
for o in permutations('ABC'):
    print(''.join(o), round(cost(o)))
`)}
<p>For n tables this takes about 2ⁿ · n steps in place of n!. For ten tables that is 10,000 in place of 3.6 million. Selinger also leaves out plans in which two tables are joined that have nothing to do with each other, and looks only at trees in which each new table comes from the right. One more detail: a result that happens to be <b>sorted</b> may be worth more than a cheaper one, since a later step can use the order. So the best plan is remembered for each such order too.</p>
<p><b>The weak point is part 1.</b> A guess that is wrong by a factor of 10 at the bottom of the tree goes into all guesses above it. After three joins it can be 1,000. That is why section 1 told you to compare expected and real rows.</p>
${tryit('“city = Paris” keeps 1/100 and “language = French” 1/50. The planner multiplies: 1/5,000. What is wrong?', 'The two belong together. Nearly everybody in Paris speaks French, so really about 1/100 is left. The guess is wrong by a factor of 50. PostgreSQL can be told about such pairs with CREATE STATISTICS.')}

<h3>13. Where the ORM sits</h3>
<p>Now you can say more exactly what a library such as Django’s does. It hides the plan. That is pleasant when you write a program, and unpleasant when it is slow. A lecture of the course sums it up: good for abstraction, bad for speed. A loop that looks like reading attributes becomes a hundred searches in an index, each with a trip over the network.</p>
<p>The way out isn’t to give up the library. Look at what it really asks. Every such library can print its SQL. Then use sections 1 to 4: how many questions, which plan, how many rows expected and found.</p>

${work([
 '<b>Read plans.</b> Take the database from your project, and ask <code>EXPLAIN QUERY PLAN</code> for ten different questions. Write down your guess for each before you look: SCAN or SEARCH?',
 '<b>Too many indexes.</b> Insert 100,000 rows into a table with no index, with one, and with six. How much longer does it take?',
 '<b>The point where it turns.</b> With an index on a column, ask for 0.1%, 1%, 10% and 50% of the rows. When does SQLite need longer than without the index?',
 '<b>Look at your own ORM.</b> If you have a project with Django or another library, print the number of questions for each page.'], [
 'Compute by hand: a table with 2 million rows of 200 bytes, pages of 8 KB. How many pages? How long does a scan take with the numbers from section 7?',
 'Write the index for each of five questions from an app that you use, and give a reason for the order of its columns.',
 'Explain to a colleague why the database ignores his new index, in five sentences and without the word “selectivity”.'])}
${talk(
 ask('A page is slow. How do you find out why?', 'First I measure where the time goes, and usually it is the database. Then I count the questions for this page. If the number grows with the rows, it is N + 1, and I fetch the related data together. If it is one slow question, I look at its plan: is there a scan of a large table, and where do expected and real rows differ? Then an index with the columns in the right order, or a different question. And I measure again, with as much data as in production.', 'What if the plan is good and it is still slow? (Waiting for locks, too much data over the network, a full machine.)'),
 ask('When does an index not help?', 'If the question keeps a large part of the table, since for each row the database may have to go to another page. Then reading everything in order is cheaper. If the first column of the index isn’t in the condition. If the condition uses a function of the column. And if the table is small. Every index also makes writing slower, so I drop those that nobody uses.', 'What is the difference between a clustered and an unclustered index?'),
 ask('How does a database decide in which order it joins tables?', 'It estimates how many rows each step leaves, from statistics such as histograms. From that it computes the cost of each step. To search the orders it uses dynamic programming: the best way for a set of tables is the best way for the set without one table, plus that table. The estimates are the weak point, because errors multiply from step to step.', 'How do you notice a wrong estimate, and what can you do?'))}
`});

/* ---------- B3 ---------- */
Object.assign(window.RES.B3, {
why: `A program is replaced every few years. Its data stays. So this module asks how you keep data right for a long time: rules that the database itself checks, a history that is never overwritten, changes to tables while people use them. That half follows the documentation of PostgreSQL. The other half follows MIT’s 6.830: how to find good tables from the facts, and what a database does so that hundreds of people can write at the same moment without spoiling each other’s work. You build the part that keeps them apart.`,
lesson: `
<h3>1. Rules the database checks</h3>
<p>“The balance of an account is never negative.” Where do you write this rule? In the program, of course. But next year a second program comes, and somebody corrects some rows by hand at night. The rule holds only as long as everybody remembers it.</p>
<p>So write it where nobody gets past: in the database. It checks the rule at <b>every</b> write, whoever writes. Such a rule is called a <b>constraint</b>:</p>
${tb(['Constraint', 'What it guarantees'], ['<code>NOT NULL</code>', 'there is a value'], ['<code>CHECK (cents &gt;= 0)</code>', 'the condition isn’t false in any row'], ['<code>UNIQUE (tenant, number)</code>', 'no two rows have the same pair'], ['<code>REFERENCES t(id)</code>', 'the row that is referred to exists'], ['<code>EXCLUDE …</code>', 'no two rows are in conflict, for example two bookings of a room at the same time'])}
<p>You tried this in the first stage of the project. Three details cause trouble:</p>
<ul><li><b>A CHECK lets “unknown” pass.</b> In SQL a missing value is <code>NULL</code>, and <code>NULL &gt;= 0</code> is neither true nor false but unknown. The rule says “not false”, so the row is accepted. If there must be a value, write <code>NOT NULL</code> as well.</li><li><b>What happens to the children?</b> If you delete a customer, what about his invoices? With <code>ON DELETE CASCADE</code> they disappear too. With <code>RESTRICT</code> the deletion is refused. For business data, refusing is safer.</li><li><b>SQLite forgets one.</b> It checks <code>REFERENCES</code> only if each connection first says <code>PRAGMA foreign_keys = ON</code>.</li></ul>
${sh(`# save as rules.py and run it
import sqlite3
db = sqlite3.connect(':memory:')
db.execute('PRAGMA foreign_keys = ON')
db.execute('''create table customer(
    id integer primary key)''')
db.execute('''create table invoice(
    customer int references customer(id),
    cents int check (cents >= 0))''')
db.execute('insert into customer values (1)')
for row in [(1, 500), (1, -5), (9, 500),
            (1, None), (None, 7)]:
    try:
        db.execute('insert into invoice '
                   'values (?, ?)', row)
        print(row, 'accepted')
    except sqlite3.IntegrityError as e:
        print(row, 'refused:', e)`)}
<p>Write down for each of the five rows what you expect. The last two are accepted, and probably nobody wanted that.</p>
${tryit('“An order has at least one item.” Which of the constraints can say this?', 'None of them. Each looks at one row, or compares rows of one table. When the order is inserted, its items don’t exist yet. Such rules over several tables need a trigger (a small program inside the database), or a check at the end of the transaction. Section 5 comes back to this.')}

<h3>2. When it was true, and when you knew it</h3>
<p>In March, the price of a lamp was 12. In May you notice that this was wrong: it should have been 10 since 1 March. You correct it. In June somebody asks: “why did we write 12 on the invoice of 1 April?”. If you have overwritten the 12, nobody can answer.</p>
<p>There are two different times here, and most mistakes come from mixing them:</p>
<ul><li>the time at which something was <b>true</b> in the world: the <b>valid time</b>;</li><li>the time at which your database <b>learned</b> it: the <b>recorded time</b>.</li></ul>
<p>So there are two different questions. “What do we <b>now</b> believe that the price was on 1 April?” and “what did we believe <b>then</b>?”. You can answer both if you never overwrite. A correction closes the old row and adds a new one:</p>
${run('What was the price on day 91, as we knew it on day 100, and as we know it on day 150?', `
END = 10**9      # no end yet
# price, true from-to, known from-to
rows = [(12, 60, END, 60, 130),
        (10, 60, END, 130, END)]

def price(day, known):
    for p, v1, v2, r1, r2 in rows:
        if v1 <= day < v2 \\
                and r1 <= known < r2:
            return p

print('known on day 100:', price(91, 100))
print('known on day 150:', price(91, 150))
print('before it began: ', price(10, 150))
`)}
<p>Look at the signs: ≤ at the beginning and &lt; at the end. So one interval can end exactly where the next begins. There is no gap, and no moment belongs to two of them. It is the rule for ranges from S2, and it is worth having everywhere.</p>
<p>New versions of PostgreSQL can check the first kind of time for you: <code>PRIMARY KEY (product, valid_at WITHOUT OVERLAPS)</code> refuses two prices for the same day. The recorded time you still have to keep yourself.</p>
${tryit('An employee moved on 1 March, but told the office only on 20 March. On which day does each time begin?', 'The valid time on 1 March, and the recorded time on 20 March. If somebody asks why a letter of 10 March went to the old address, the recorded time has the answer.')}

<h3>3. A log as the source of truth</h3>
<p>Go one step further. Don’t store the present state at all, but only what has <b>happened</b>: “account opened”, “500 paid in”, “200 paid out”. The balance isn’t stored. It is computed from this list. A bank has worked like this for centuries, on paper.</p>
<p>Such a list is a <b>log</b>, and each entry is an <b>event</b>. This way of building is called <b>event sourcing</b>. A state that was computed from the log is a <b>projection</b>. You can have several from the same log: the balance, the number of payments, a list for the tax office. If one was computed wrongly, throw it away and compute it again. The log itself never changes.</p>
${run('After the snapshot, how many events have to be read?', `
log = [('in', 500), ('out', 200),
       ('in', 50), ('out', 30)]

def play(events, state=0):
    for kind, n in events:
        state += n if kind == 'in' else -n
    return state

print('from the start:', play(log))
snap = (3, play(log[:3]))     # place, state
print('snapshot      :', snap)
place, state = snap
print('from there    :',
      play(log[place:], state),
      'with', len(log) - place, 'event')
`)}
<p>Databases do the same inside (R5): the log is the truth, and the tables are a copy that can be built again. And they pay the same price for it:</p>
<ul><li>The longer the log, the longer the computation. So save the state now and then, a <b>snapshot</b>, and go on from there.</li><li>Events from five years ago are still there, in the form of five years ago. Today’s program must be able to read them (E2).</li><li>Two readers of the log may have got to different places, and so see different states for a while.</li></ul>
<p>What if a person asks you to delete his data, and the log must never change? One way: encrypt the data of each person with a key of its own. When he asks, throw away the key. The entries remain, but nobody can read them.</p>
${tryit('Somebody has paid in 500 by mistake. How do you correct it in the log?', 'Not by deleting the event, but with a new one: “correction, −500, because of event 17”. The balance is right again, and it stays visible what happened.')}

<h3>4. Changing a table that is in use</h3>
<p>A column is called <code>name</code>, and you want to call it <code>full_name</code>. One command does it. But your program runs on ten servers, and they are updated one after the other. For some minutes, old and new versions run <b>side by side</b>. The old ones look for <code>name</code>, the new ones for <code>full_name</code>. Whenever you rename, one half crashes.</p>
<p>So don’t do it in one step. Take five, and after each step both versions must work:</p>
<ol><li><b>Add</b> the new column. The old program doesn’t notice.</li><li>Bring out a version that <b>writes both</b> columns, and reads the new one if it is filled, otherwise the old one.</li><li><b>Copy</b> the old rows, in small portions. Don’t overwrite what the new version has already written.</li><li>Bring out a version that uses only the new column.</li><li><b>Remove</b> the old column.</li></ol>
<p>Until step 5 you can always go back. This is slower than one command, and it is how large systems are changed without a break. It is often called “expand and contract”.</p>
${run('The copy is interrupted, and started again. Is anything overwritten?', `
rows = [{'name': f'n{i}', 'full': None}
        for i in range(7)]
rows[2]['full'] = 'new!'  # by new program

def copy(portion, stop_after):
    done = 0
    while True:
        todo = [r for r in rows
                if r['full'] is None]
        if not todo: return 'finished'
        for r in todo[:portion]:
            r['full'] = r['name']
        done += 1
        if done == stop_after:
            left = len(todo) - portion
            return f'stopped, {left} open'

print(copy(2, stop_after=2))
print(copy(2, stop_after=99))
print([r['full'] for r in rows])
`)}
<p>The copy needs no memory of its own. It always asks “what is still empty?”. So it can be stopped at any moment and started again. That is the property idempotent from N5.</p>
<p>What PostgreSQL does in each step is worth knowing:</p>
<ul><li>Adding a column without a default, or with a fixed one, is a matter of a moment, however large the table is. Only a default that is different for each row, such as the present time, rewrites the whole table.</li><li><code>CREATE INDEX</code> blocks all writes until it is finished. <code>CREATE INDEX CONCURRENTLY</code> takes longer, and people can go on working.</li><li><b>Set <code>lock_timeout</code>.</b> Your change needs the table for itself for a moment, and waits behind a report that has been running for ten minutes. All later requests now wait behind <b>you</b>. The site stands still, although nobody is doing anything. With the limit, your change gives up after a few seconds, and you try again later.</li></ul>
${tryit('Why must the new version still write the old column in step 2?', 'Because old programs are still running and read it. And if you have to go back to the old version, the old column must be complete.')}

<h3>5. Deriving tables: dependencies and entities</h3>
<p>Here is a table of a zoo:</p>
${tb(['name', 'species', 'age', 'cage', 'cage size'], ['Leo', 'lion', '5', '1', '80'], ['Lea', 'lion', '4', '1', '80'], ['Pia', 'parrot', '9', '2', '6'])}
<p>The size of cage 1 stands there twice. What if somebody changes only one of them? Then the table contradicts itself. And where do you enter an empty cage? Nowhere. Both problems have the same reason: the size doesn’t depend on the animal but on the <b>cage</b>.</p>
<p>“If two rows agree in A, they also agree in B” is written <b>A → B</b>, and is called a <b>functional dependency</b>. Here cage → cage size. The remedy is to give the cages a table of their own:</p>${sh(`cage(id, size)
animal(name, species, age, cage)`)}
<p>Now each fact stands in exactly one place. This work is called <b>normalisation</b>. Its steps have names, from the first to the third normal form and beyond. As a rule of thumb: every column should depend on the key, the whole key, and nothing else.</p>
<p>That is the way from a finished table to better ones. In practice people go the other way, and the course says so openly. Ask: which <b>things</b> are there (animals, cages, keepers)? What do we know about each? How are they related? Then translate mechanically:</p>
<ul><li>Each kind of thing becomes a table with a key.</li><li>“One cage has many animals”: the animal gets a column with the cage.</li><li>“Many keepers feed many animals”: a table of its own with both keys, and what belongs to the pair, for example the hour.</li></ul>
${run('Is “a → b” true in this table? Which dependencies hold?', `
from itertools import permutations
cols = ['name', 'species', 'cage', 'size']
rows = [('Leo', 'lion', 1, 80),
        ('Lea', 'lion', 1, 80),
        ('Pia', 'parrot', 2, 6),
        ('Tom', 'tiger', 1, 80)]
for i, j in permutations(range(4), 2):
    seen = {}
    if all(seen.setdefault(r[i], r[j])
           == r[j] for r in rows):
        print(cols[i], '->', cols[j])
`)}
<p>The program also prints <code>species -> cage</code> and <code>size -> cage</code>. These hold by accident in four rows. A second cage for lions would end them. So data can only <b>disprove</b> a dependency. If it is a rule, you have to know from the world.</p>
<p><b>What tables can’t say.</b> In an exam of the course, a good set of tables guaranteed six of eight wishes. One that it couldn’t: “a student may only use the refrigerator of a professor for whom he works”. This rule goes over three tables. The answer was a trigger, a small program that the database runs at every change. Whatever you leave to the application will be broken one day by some other way in.</p>
${tryit('An order has a customer and a delivery address. The customer has an address too. Is the address in the order a repetition that should go?', 'No. The order needs the address as it was then. If the customer moves, old orders must not change. So it is another fact, and it only looks the same on the first day. Compare section 2.')}

<h3>6. Serializability and two-phase locking</h3>
<p>Two transactions run at the same moment. The first gives everybody in the shoe department 10% more. The second moves Ana and Ben into the shoe department. If the first finishes before the second, neither gets more. If the second is first, both do. But if they run into each other, it can happen that Ana gets more and Ben doesn’t. No order explains this result.</p>
<p>So this is the demand: <b>the result must be as if the transactions had run one after the other, in some order.</b> This property is called <b>serializable</b>. They may well run at the same time, as long as nobody can tell from the result.</p>
<p>How does one achieve that? With locks. Whoever wants to read something takes a <b>shared</b> lock on it. Several may have one at the same time. Whoever wants to write takes an <b>exclusive</b> one, and then nobody else may read or write it. But locks alone aren’t enough. It matters <b>when</b> you give them back:</p>
${run('A moves 100 from x to y. B adds up both. What does B see, if A gives x back too early?', `
def test(early):
    data = {'x': 500, 'y': 500}
    locked = {'x', 'y'}      # A has both
    seen = {}
    data['x'] -= 100
    if early: locked.discard('x')
    # now B gets its turn and reads
    # everything that it can get
    for k in ('x', 'y'):
        if k == 'y' and early:
            locked.discard('y')
            seen[k] = data[k]
        elif k not in locked:
            seen[k] = data[k]
    data['y'] += 100         # A goes on
    locked.clear()
    for k in ('x', 'y'):     # the rest
        seen.setdefault(k, data[k])
    return sum(seen.values())

print('given back early:', test(True))
print('kept to the end: ', test(False))
`)}
<p>With early release, 100 have disappeared for B. The rule that prevents it: <b>after you have given back the first lock, you may not take a new one.</b> So the number of locks first only grows, and then only shrinks. This is <b>two-phase locking</b>. In practice, one keeps them all until the end of the transaction. This is called <b>strict</b>, and has a second advantage: nobody ever reads something that is later taken back.</p>
<p>In the lab you build exactly this. Four things belong to it:</p>
<ul><li><b>How large is a lock?</b> One for each row lets many people work, but adding up ten million rows would need ten million locks. So databases change to a lock for the whole table beyond a certain number.</li><li><b>Deadlock.</b> A has x and waits for y. B has y and waits for x. Both wait for ever. Draw an arrow from each one who waits to the one he waits for. If there is a <b>circle</b>, stop one of them. The others go on, and it has to start again.</li><li><b>Locks and latches.</b> The table of locks itself is used by many threads, and needs protection too. For this there are very short locks inside the program, called <b>latches</b>. They last microseconds, and not until the end of a transaction.</li><li><b>Phantoms.</b> You lock all animals in cage 1, and count them. Somebody <b>adds</b> one. It wasn’t there, so you couldn’t lock it. Against this one has to lock the condition, for example a piece of an index.</li></ul>
${run('Who waits for whom? Is there a circle, and who is in it?', `
waits = {'A': 'B', 'B': 'C', 'C': 'A',
         'D': 'A'}
def circle(start):
    seen, t = [], start
    while t in waits and t not in seen:
        seen.append(t)
        t = waits[t]
    return seen[seen.index(t):] \\
        if t in seen else None
print(circle('D'))
del waits['C']         # C is stopped
print(circle('D'))
`)}
${tryit('How do you avoid deadlocks when you transfer money between two accounts?', 'Always lock the accounts in the same order, for example the smaller number first. Then two transfers in opposite directions both begin with the same account. One waits at the beginning, and no circle can arise.')}

<h3>7. Weaker isolation, versions, and optimism</h3>
<p>Complete protection means waiting. So databases offer weaker levels, and you have to know what each leaves open. The course counts them like this:</p>
${tb(['Level', 'What can go wrong'], ['0', 'you read something that is taken back later'], ['1, read committed', 'you read the same row twice, and get two answers'], ['2, repeatable read', 'new rows appear between two questions'], ['3, serializable', 'nothing'])}
<p>The mistake “first check, then act” from B2 is possible on level 1. That is why a UNIQUE rule helped there and a transaction alone didn’t.</p>
<p><b>Another way: keep old versions.</b> Why should a reader wait for a writer? Let him read the version from before. Each write makes a <b>new</b> version, and every transaction sees the state from when it began. Then readers never wait. PostgreSQL and Oracle work like this, and it is called <b>MVCC</b>, several versions at once.</p>
<p><b>A third way: hope for the best.</b> Take no locks. Work on a copy, and check at the end if anybody has written something that you have read. If yes, throw your work away and begin again. This is <b>optimistic concurrency control</b>. You know it from N5, where <code>If-Match</code> does it for web pages. If conflicts are rare, it is excellent. If many want the same thing, much work is thrown away. In the studies that the course reports, locking was better in most cases.</p>
<p><b>A trap that has caught many.</b> With versions, everybody sees a clean picture from the beginning of his transaction. And if two change the same row, one is refused. Isn’t that enough? No:</p>
${run('Rule: one doctor must stay on duty. Both want to go home. What is left?', `
duty = {'ana': True, 'ben': True}

# both begin, and see the same picture
ana_sees = dict(duty)
ben_sees = dict(duty)
if sum(ana_sees.values()) >= 2:
    duty['ana'] = False    # writes ana
if sum(ben_sees.values()) >= 2:
    duty['ben'] = False    # writes ben
print(duty)
print('on duty:', sum(duty.values()))
`)}
<p>Each has checked the rule, and each has written another row. So nobody is refused. But nobody is on duty any more. This is called <b>write skew</b>. PostgreSQL’s level “Repeatable Read” lets it happen. Only “Serializable”, a lock on both rows, or a rule in the database prevents it.</p>
<p><b>When a transaction would last too long.</b> A trip needs a flight, a hotel and a car, from three companies. You can’t keep locks open for hours. So do the steps one by one, and write down for each how it can be <b>undone</b>: cancel the flight, cancel the hotel. If step 3 fails, carry out the undoing of 2 and 1. This is a <b>saga</b>. It is the idea of section 3 again: nothing is erased, but something is added that sets it right.</p>
${tryit('Which level would you choose for: showing a product page; transferring money; a report over a whole month?', 'The page: read committed is enough. Money: serializable, or explicit locks in a fixed order, together with a CHECK. The report: repeatable read, so that all its numbers belong to the same moment.')}
${more(`${a('https://www.postgresql.org/docs/current/transaction-iso.html', 'PostgreSQL on its isolation levels')}, with an example for each.`)}

${work([
 '<b>Watch a lock.</b> Open the same SQLite file in two terminals. Say <code>BEGIN IMMEDIATE</code> in both. What does the second one do? Then try it with a time limit.',
 '<b>Make a deadlock.</b> In your lab solution, let two transactions take pages 1 and 2 in opposite orders, 100 times. How often is one stopped?',
 '<b>Lose an update on purpose.</b> In your ledger project, read a balance, wait 10 ms, and write it back changed, from 20 threads. How much money is missing?',
 '<b>Correct the past.</b> Enter a wrong price, three invoices, and then the correction. Print both answers from section 2 for each invoice.'], [
 'Find the things and their relations for an app that you use, and write the tables with keys. Then name two rules that the tables can’t guarantee.',
 'Write the five steps for splitting a column <code>name</code> into two columns. For each step: what do old and new programs see?',
 'Explain write skew with an example of your own, without doctors.'])}
${talk(
 ask('What do the letters ACID mean, in your own words?', 'Atomicity: all steps of a transaction or none. Consistency: the rules of the database hold afterwards. Isolation: others don’t see something half finished, how strictly depends on the level. Durability: what was confirmed survives a crash. The first and the last rest on a log that is written before the data. Isolation rests on locks or on several versions.', 'Which level does your database use by default, and what can go wrong there?'),
 ask('Two requests change the same row. How do you prevent that one change gets lost?', 'The best is to do it in one step in the database: set x = x + 1. If I have to compute in the program, I either lock the row when I read it, with SELECT FOR UPDATE, or I store a version number and write only if it is still the same. The first is good if conflicts are frequent, the second if they are rare or if a human is thinking in between.', 'What does the user see if his change is refused?'),
 ask('How do you rename a column without stopping the service?', 'In steps that both versions of the program can live with. Add the new one, write both, copy old rows in small portions, then read only the new one, and at last drop the old one. Each step can be undone. I set a time limit for locks, so that my change doesn’t block everybody behind it.', 'How do you know that the copy is complete? When do you dare to drop the old column?'))}
`});
}
