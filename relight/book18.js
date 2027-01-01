// B2 and B3 as books (CP-0055). See book1.js.
{
const { run, runjs, more, a, ask, OLD, box, c, tab } = window.BOOKKIT;
{
const o = OLD('B2');
BOOK('B2', {
why: `There’s a page in every company that takes eleven seconds. Everybody knows it, and people get coffee while it loads. Nearly always the reason is the database, and nearly always it’s one of three things, and each can be repaired in an afternoon if you know how to look. In this module you build a slow little application on purpose, with two hundred thousand orders in it, and then you make it fast and write down the numbers. That’s the first half. In the second half you go down into the cellar and build a database yourself. Pages full of bytes, a search for the best way to answer a question, and the whole of it in one file. After that, when a database does something stupid, you’ll know what it was thinking. The first half follows the documentation of PostgreSQL and Django, and the second MIT’s 6.830.`,
order: '1 2 3 B2-3 4 B2-1 5 B2-2 6 B2-4 7 B2-5 8 9 B2-6 10 11 B2-7 12 13 14 B2-8 15 B2-9 B2-10 16 v',
lesson: `
<h3>1. You say what, it decides how</h3>
<p>“Give me all open orders of customer 7.” In SQL, the language that you talk to databases in, that’s</p>
${o.pre[0]}
<p>Look at what’s missing. There’s nothing in there about <i>how</i>. Should it read all two hundred thousand orders? Is there some sorted list that would help? You haven’t said, and it won’t ask. It makes up its own mind, and what comes out of that is called a <b>plan</b>.</p>
<p>You can have a look at it. Put <code>EXPLAIN</code> in front of the question, or <code>EXPLAIN QUERY PLAN</code> in SQLite, and it tells you what it’s going to do. There are really only two words that you have to know:</p>
${o.tab[0]}
<p>Scan means that it reads everything. Search means that it knows where to go. With that, you’re ahead of most people who’ve been complaining about the page with the eleven seconds.</p>
${box('A plan says SCAN, for a table with 40 rows. Is that bad?', 'No. Forty rows fit on a page or two, and reading them is as quick as looking into an index. A scan hurts when the table’s large and you only need a few rows from it.')}

<h3>2. Expected five, got fifty thousand</h3>
<p>PostgreSQL will tell you more. In front of each step, it writes how many rows it <i>expects</i>. And with <code>EXPLAIN ANALYZE</code>, it also does the thing, and writes beside it how many there really were. (So don’t do that with a DELETE, unless you mean it.)</p>
<p>A plan’s a tree. Read it from the inside out, and look for the first line where the two numbers are far apart. It expected 5 rows and got 50,000. It chose its way because it believed in the 5. With five rows, that way would have been a good idea. Everything above that line is now wrong as well.</p>
<p>It’s nearly always where the trouble starts. Not because the database is stupid. It was told something false, or nobody told it anything. By the end of the module you’ll have written the part that does this guessing, and you’ll be a lot more forgiving.</p>

<h3>3. The phone book again</h3>
<p>An <b>index</b> is a sorted copy of some columns, and beside each entry it says where the row is. You’ve known one since S1. The phone book is sorted by last name, and within the same last name, by first name.</p>
<p>So what’s quick in a phone book? All the Millers: yes, they stand together. Anna Miller: even quicker. Everybody whose first name is Anna? Good luck. They’re all over the place.</p>
${o.pre[1]}
<p>That’s the whole theory of indexes with several columns. “Only open” has nine hits, and they’re spread out over the whole list. The others sit together in one piece.</p>
<p>So in which order do you put the columns? First those that you compare with an equals sign. Then the one that you sort by, or want a range of. With an index over (tenant, status, updated_at), “the newest 20 open ones of customer 7” is twenty neighbors in a row, already in the right order. It reads twenty entries and it’s done.</p>
<p>And why not an index for everything, to be on the safe side? Because each new row has to be written into every one of them. You’ll measure that in the next exercise.</p>
${box('<code>WHERE city = ? AND price &lt; ? ORDER BY price</code>. Which index?', '(city, price). With (price, city) it’d have to go through all the cheap things in every city on earth.')}
${more(`${a('https://use-the-index-luke.com/', 'Use The Index, Luke')} is a free book about exactly this.`)}

<h3>4. Fifty-one questions</h3>
<p>Often you don’t write SQL yourself. There’s a library that turns rows into objects for you, and it’s called an <b>ORM</b>. In Django that looks like this:</p>
${o.pre[3]}
<p>How many questions is that to the database? One, you’d say. But <code>claim.room</code> isn’t there yet. When you touch it, the library quickly goes and asks. For each claim. That’s one question for the list and fifty for the rooms.</p>
${run('Each trip takes 2 ms. How long does the page take with 50 rows, and with 1,000?', `
trips = 0
rooms = {i: f'room {i}'
         for i in range(1000)}

def ask(ids):        # one trip each time
    global trips
    trips += 1
    return {i: rooms[i] for i in ids}

for n in (50, 1000):
    trips = 1                # the list
    for i in range(n):
        ask([i])
    slow = trips
    trips = 1
    ask(range(n))            # all at once
    print(n, 'rows:', slow * 2, 'ms or',
          trips * 2, 'ms')
`)}
<p>It’s known as the <b>N + 1 problem</b>, and it’s behind a great many slow pages. You won’t see it on your own machine, because there are ten rows in your test and the database is in the same box.</p>
<p>So tell it beforehand what you’ll need. In Django, <code>select_related("room")</code> brings the room along in the same question, and that’s for when there’s exactly one. <code>prefetch_related("documents")</code> asks a second question for the documents of all of them together. And then write a test that <i>counts</i>: this page may ask three questions. Otherwise somebody adds one harmless line next month, and you’re back at eleven seconds.</p>

<h3>5. Page five hundred</h3>
<p>You show twenty things on a page. For page 501, the obvious way is “skip 10,000, and then give me 20”:</p>
${o.pre[5]}
<p>It can’t skip, though. It doesn’t know where number 10,001 is. So it reads ten thousand and twenty rows and throws ten thousand of them away. The further back you go, the longer it takes.</p>
<p>And it’s wrong, too. While you’re reading page 1, somebody adds a new one at the top.</p>
${run('Something new arrives between page 1 and page 2. What does each way show?', `
rows = list(range(10, 0, -1))  # newest 1st

def offset(skip, n=3):
    return rows[skip:skip + n]
def after(last, n=3):
    return [r for r in rows
            if r < last][:n]

page1 = offset(0)
print('page 1      ', page1)
rows.insert(0, 11)
print('skip three  ', offset(3))
print('after the 8 ', after(page1[-1]))
`)}
<p>Everything has moved down by one, and you see the 8 twice. So don’t count. Remember the last one that you’ve seen, and ask for what comes <i>after</i> it. With an index it goes straight to the place, on page 1 as on page 500. It’s called <b>keyset pagination</b>.</p>
<p>If you sort by time, two rows may have exactly the same time. Then “after this time” loses one of them, or shows it twice. So always take the id along as a tiebreaker, and compare the pair. What you give up is that nobody can jump to page 500 directly. You can live with that.</p>

<h3>6. Look, and then leap</h3>
<p>“If there’s no user with this address yet, make one.” Two people press the button at the same moment. Or the same person does it twice, because nothing seemed to happen.</p>
${o.pre[8]}
<p>You know this by now. Between looking and writing there’s a gap, and in that gap the other one looks too. But surely, you’ll say, a database has <b>transactions</b> for this? You say BEGIN, do your things, and say COMMIT, and either all of it happens or none.</p>
<p>That’s true, and it doesn’t help here. Neither of the two has read anything that the other one has changed. They’ve both read that there’s <i>nothing</i>. On the usual settings the database sees no conflict.</p>
<p>What helps is a rule in the table: <code>UNIQUE (email)</code>. It’s checked at the moment of writing, in one step, and there’s no gap. Then the second one gets an error, or, if you write <code>INSERT … ON CONFLICT DO NOTHING</code>, he finds the row that’s already there.</p>
${box('“If there’s more than 0 in stock, take 1 away”, as two questions. Where’s the gap, and how do you close it?', 'Two buyers both see 1. Do it in one step: <code>UPDATE … SET stock = stock - 1 WHERE id = ? AND stock &gt; 0</code>, and look how many rows were changed. If it’s none, it was sold out.')}

<h3>7. A hundred companies in one table</h3>
<p>A hundred companies use your program, and all of their invoices are in the same table, with a column that says whose it is. So every question needs <code>WHERE tenant_id = …</code>. Every one. And one day somebody forgets it, in one place, and company A can see what company B is being paid. That’s the kind of thing that ends companies, and I don’t mean A or B.</p>
<p>So don’t rely on people remembering. Put a thin layer in between that every question has to go through, and let that one add the condition, always. You’ll build it, and then you’ll try to get around it.</p>
<p>PostgreSQL can guard the door too. It’s called row-level security, and you give a table a rule that applies to each question, no matter who’s asking. But there’s a trap in it. The rule doesn’t apply to the <i>owner</i> of the table. And most programs connect as the owner, because that’s what the tutorial said. Then you think you’re protected, and you aren’t. So write a test that really tries to read somebody else’s row.</p>

<h3>8. Ten milliseconds</h3>
<p>Now we lift the lid. Why is a scan sometimes the better idea? Why does everything in a database happen in pages? It all comes from how a disk works. These are round numbers for one with a spinning plate, and they’re the ones that MIT calculates with:</p>
${o.tab[2]}
<p>While the arm is moving to the right place, the processor could have done ten million things. So what costs more, twice as much data, or one more place?</p>
${o.pre[9]}
<p>Reading more from the same place costs you practically nothing. Each new place costs a fortune. So a database never reads a single row. It reads a whole <b>page</b>, 8 KB say, and tries to keep things together that are needed together. And when it compares two plans it counts mostly two things: how many places, and how many pages.</p>
<p>Today’s disks have no arm, and the pause is a lot shorter. It’s still there, and everything here still holds with smaller numbers. It’s the cache from F1 in another size.</p>
${box('A table has 100 MB. What’s quicker, reading all of it, or 200 single rows in random places?', 'All of it: 10 + 1,000 ms, one second. 200 places: two seconds. So with 200 rows you’re already worse off than with everything.')}

<h3>9. What a page looks like</h3>
<p>Here’s a page in the lab. All the rows of a table are equally long, which makes it easy. At the beginning there’s a row of bits, one for each place, and a 1 means that somebody’s in it. Then come the places.</p>
${o.pre[10]}
<p>How many rows fit? Each one needs its own bytes and one bit. With 4,096 bytes and rows of 100, that’s 40, and the bits take 5 bytes.</p>
<p>So every row has an address: which page, and which place on it. That’s what’s in an index. “Customer 7 is on page 312, place 4.”</p>
<p>And if you delete a row? One bit turns to 0. That’s all. The bytes are still lying there until somebody else moves in. Remember that when you sell a computer.</p>

<h3>10. “It doesn’t use my index!”</h3>
<p>There are three ways to get at your rows. Read all the pages. Or use an index, and then there are two kinds. Either the table itself is sorted in the same order as the index, so that your rows stand next to each other. Or it isn’t, and then each row that you find may be on a different page. Which is best depends on how many you want:</p>
${run('100,000 rows on 1,000 pages. From which share on is reading everything better than the scattered index?', `
pages, rows, index = 1000, 100000, 100
print('share  sorted scattered  all')
for F in (.0001, .001, .01, .05, .5):
    s = F * (index + pages)
    u = F * (index + rows)
    print(f'{F:<7}{s:6.0f}{u:9.0f}'
          f'{pages:7}')
`)}
<p>At one percent they’re even. At five percent, the index costs five times as much as reading the whole table.</p>
<p>That solves a riddle that has driven a lot of people crazy. “I’ve made an index, and the database doesn’t use it!” It’s right. If there are only four different values in your column, each one’s a quarter of the table. It did the sum that you’ve just done, and it read everything.</p>

<h3>11. Little workers</h3>
<p>A plan’s a tree of small workers. One reads the table, one throws out what doesn’t fit, one adds up. How do they work together? They could each finish their job and hand over the whole pile. With ten million rows, that’s quite a pile.</p>
<p>So they all get the same button, and it says “next”. Whoever’s on top presses it on the one below, who presses it on the one below him, and up comes one single row.</p>
${o.pre[12]}
<p>You see that the reader stops after four rows. Nobody told him that there was a limit of two. Nobody pressed the button any more, that’s all. It’s the generator from P1, and it’s the pipe from the shell, and I don’t think it’ll be the last time.</p>
<p>In the lab you’ll write five or six of these workers. Since they all have the same buttons, you can plug them together in any order. Some of them can’t pass on anything before they’ve seen it all. Which ones, do you think?</p>

<h3>12. Two piles of cards</h3>
<p>Orders in one table, customers in the other, and you want them together. That’s a <b>join</b>. Do it with two piles of cards on a desk. How would you go about it?</p>
<p>You could take each order and go through all the customers until you find the right one. That’s fine if there are few customers. Or you sort both piles by customer number, and go through them side by side like a zipper. Or you put the customers into a dictionary and look up each order.</p>
<p>Those are the three ways that there are. What they cost depends on whether the desk’s big enough. With |R| and |S| for the pages of the two tables, and M for how many fit into memory:</p>
${o.tab[3]}
<p>Where does the 3 come from? If even the smaller pile doesn’t fit on the desk, split up both of them first, into small piles, by the hash of the customer number. So you read everything and write everything. Equal numbers end up in piles with the same label. Then take the small piles in pairs, and each of those does fit. So every page is read, written, and read once more.</p>
${box('400 and 900 pages, and 50 pages of memory. What do the simple and the Grace hash join cost?', 'Simple: 8 rounds, so 8 · 1,300 = 10,400. Grace: 3 · 1,300 = 3,900.')}

<h3>13. Three and a half million ways</h3>
<p>You’re joining ten tables. Which two first? There are 3.6 million orders, and for each join there are three ways of doing it. The database has a few milliseconds to choose. And some of those orders take a thousand times as long as others.</p>
<p>Patricia Selinger and her colleagues at IBM solved it in 1979, and nearly every database still does it their way. You’ve got the tools. The best way to join A, B and C ends with one of the three. Before that, the other two were joined, and of course in <i>their</i> best way. So work out the best for every pair, then for every three, and remember each one. That’s dynamic programming, from F4.</p>
${o.pre[13]}
<p>For ten tables it’s ten thousand steps and not 3.6 million. In the lab you’ll write exactly this, for your own database.</p>

<h3>14. Guessing</h3>
<p>To compare two plans, you need to know how many rows come out of each step, and you can’t know that before you’ve done it. So it guesses. If a column has fifty different values, “equals 7” probably keeps one in fifty. If the values go from 0 to 100, “more than 80” keeps about a fifth. For better guesses it keeps a histogram, so many rows from 0 to 9, so many from 10 to 19. And for two conditions at once, it multiplies.</p>
<p>You know what’s wrong with multiplying. “City is Paris” keeps one in a hundred, and “language is French” one in fifty. So both together keep one in five thousand? Nearly everybody in Paris speaks French. It’s still about one in a hundred. The guess is off by a factor of fifty, and it goes into all the guesses above it.</p>
<p>That’s the line in the plan where it says “expected 5, got 50,000”. It assumed that two things had nothing to do with each other. You’ve seen in F2b what that can cost.</p>

<h3>15. What the library was hiding</h3>
<p>So what does an ORM really do for you? It hides the plan. That’s lovely when you’re writing, and it’s awful when it’s slow. A loop that looks like reading attributes is a hundred trips across the network and a hundred searches in an index, and the code doesn’t show it.</p>
<p>You don’t have to throw it out. Just look at what it’s asking. Every one of these libraries can print its SQL. Turn that on once for each page that you build, count the questions, and look at the plan of the slowest. It takes ten minutes.</p>
<p>A few things to do with your own database in between. Guess for ten questions whether it’ll say SCAN or SEARCH, and then look. Put 100,000 rows into a table with no index, with one, and with six, and time it. And with an index on a column, ask for a tenth of a percent of the rows, then 1, 10 and 50, and find the point where it’d have been better off without.</p>

<h3>16. Saying it out loud</h3>
${ask('A page is slow. How do you find out why?', 'I measure where the time goes: in the browser, on the network, in the program, in the database. Then I count the queries for that page. If the number grows with the number of rows, it’s N + 1. Then I take the slowest query and look at its plan, and at the first step where the expected and the real number of rows are far apart. I change one thing, measure again with realistic data, and keep a test that counts the queries.', 'What if it’s only slow in the mornings? What if every query’s fast and there are just too many of them?')}
${ask('When does an index not help?', 'When a large part of the table matches, since then reading everything is cheaper. When the condition isn’t about the first column of the index. When there’s a function around the column, like lower(email), unless the index has it too. When the table’s small. And it always costs something, because each write has to keep it up to date.', 'The database ignores my index. How do you find out whether it’s right?')}
${ask('How does a database decide in which order it joins tables?', 'It estimates how many rows each step leaves, from statistics about the columns, and turns that into a cost, mostly pages read. Then it searches with dynamic programming: the best plan for every pair of tables, then for every three, and so on, keeping only the best for each set. The weak point’s the estimate. If two conditions depend on each other, it can be wrong by a factor of a hundred, and then the order is wrong too.', 'What can you do about it? (Fresh statistics, statistics over several columns, or a simpler question.)')}`,
project: { name: 'inspector', goal: 'A slow little application that you make fast, with the numbers to prove it.', stages: [
 ['l2', 'too many to guess', `<p>SQLite comes with Python, so you’ve got a database already. Save this as <code>plan.py</code> and run it on your own machine:</p>${c(`import sqlite3
db = sqlite3.connect(':memory:')
db.execute('create table orders'
  '(id integer primary key, '
  'customer int, amount int)')
db.executemany('insert into orders'
  '(customer, amount) values (?, ?)',
  [(i % 500, i % 97)
   for i in range(20000)])
q = ('explain query plan select * '
     'from orders where customer = 7')
print(db.execute(q).fetchall()[0][3])
db.execute('create index byc '
           'on orders(customer)')
print(db.execute(q).fetchall()[0][3])`)}<p>One word changes. Now do it with 200,000 orders, in a file this time, and time the question a hundred times, without the index and with it.</p>`, ['I can read SCAN and SEARCH in a plan.', 'I have two times, and measured both in the same way.']],
 ['B2-2', 'five slow questions', '<p>Write a small program on top of it that somebody could really use. The newest orders of a customer. The ten best customers. Page 500 of all orders. Orders with the customer’s name. A search by amount.</p><p>Write each one in the simplest way first, and time it. Then make each one fast, with what you’ve just learned. One of the five won’t get any better with an index. Find out which.</p>', ['Each question has a time and a plan, before and after.', 'For one of them an index didn’t help, and I know why.']],
 ['B2-7', 'ask your own database', '<p>Your SimpleDB can read, pick out, join and add up now. Put a small table in and ask it one of your five questions. It counts the pages that it reads. Work out on paper how many it should be, before you look.</p>', ['The answer’s the same as SQLite’s.', 'The number of pages agrees with my paper, or I know why not.']],
 ['B2-10', 'the table', '<p>The README of inspector is a table. The question, the first version, its plan, the better version, its plan, and both times. And one command to do it all again. Say what each index costs when a row’s added, since you’ve measured that as well.</p><p>If you apply for a job with a backend in it, bring that table. It answers half of the questions that they were going to ask.</p>', ['The README has the table, and one command repeats it.', 'I explained out loud how I’d look for the cause of a slow page.']]] },
tasks: {
'B2-3': { title: 'Scan, and then search', task: 'A query’s slow. Ask the database what it’s doing, build the right index, and measure what that brings. And measure what it costs, each time something is added.', teach: `
<p>Write <code>plans.py</code> with <code>QUERY</code>, <code>PARAMS</code> and <code>create_index(conn)</code>. The table is <code>claims(id, tenant, status, updated_at, amount)</code>. The query picks <code>id, amount, updated_at</code> for one tenant and one status, newest first, 20 rows, with <code>?</code> for the values. <code>PARAMS</code> could be <code>("t3", "open")</code>.</p>
<p>Ask for the plan without any index first. It says SCAN, and also <code>USE TEMP B-TREE FOR ORDER BY</code>, which means that it has to sort afterwards. Write down what you’d like to see in the end. Both of those should be gone.</p>
<p>The checker puts in 60,000 rows, prints the plans and the times, and shows how much slower adding rows has become.</p>`,
  hints: ['The columns with an equals sign come first, and the one that you sort by after them.'],
  done: ['6 of 6 from the checker.', 'I wrote down what I expected beside both plans.', 'I made a second index with the columns in another order, and can explain its plan.', 'I ran the same query in PostgreSQL, if I have one.'] },
'B2-1': { title: 'From 101 questions to three', task: 'A page shows fifty claims with their rooms and their documents. The old code asks the database 101 times for it. Write one that asks three times, however many claims there are.</p><p>Run <code>naiveLoad</code> in your head for two claims and count. 1 + 2 + 2, so five. Then ask yourself: what do I need to know before I can ask for all the rooms at once?',
  hints: ['Collect the ids, ask once with <code>in</code>, and put the rows together from a <code>Map</code>.', 'A claim without a room, and one without any documents. What should come back?'],
  done: ['All checks pass.', 'I counted the questions of the old version for 50 claims, and worked it out on paper too.', 'I know which of mine Django would ask for <code>prefetch_related</code>, and what <code>select_related</code> would do.'] },
'B2-2': { title: 'Go on after this one', task: 'You’re on page 2 of a list, and meanwhile somebody adds something at the top. Write the version in which you don’t see anything twice.</p><p>Write five rows with times on paper, and give two of them the same time. Pages of two. After which row does page 2 begin? You can’t say it without the id.',
  hints: ['A row comes after the last one if its time is smaller, or if it’s the same and the id is smaller.', 'Ask for one row more than you need. What does it tell you?'],
  done: ['All checks pass.', 'I have five rows and one new one for which skipping shows something twice.', 'I wrote the SQL with the pair (ts, id), and the index for it.'] },
'B2-4': { title: 'Twelve people, one address', task: 'Twelve people press “create account” at the same moment, with the same address. Afterwards there has to be exactly one. First watch it go wrong, and then let the table look after it.', teach: `
<p>Write <code>dupes.py</code> with <code>setup(conn)</code>, which makes the table <code>users</code>, and <code>get_or_create(conn, tenant, email)</code>, which gives back the id. Capital letters in an address make no difference.</p>
<p>Write the obvious version, look first and then insert. Run the checker and count the rows. I’d like you to see that number. Then put the rule into the table, use <code>INSERT … ON CONFLICT DO NOTHING</code>, and read the row afterwards.</p>`,
  hints: ['The rule is about the tenant and the address together. In what form do you store the address?'],
  done: ['4 of 4 from the checker, with the second version.', 'I know how many rows the first version made, and in how many of the rounds.', 'I wrote down two transactions, step by step, that both look, both find nothing and both insert.'] },
'B2-5': { title: 'The layer that never forgets', task: 'Several companies keep their data in the same table, and none may ever see anything of another. Build a layer that makes it impossible to forget that. Then try to break out of it.</p><p>Write down three attacks before you write the layer. Here’s one: <code>update(id, {tenant: \'other\'})</code>. What should happen each time?',
  hints: ['Look at the tenant first, always, and then at whatever the caller wants.', 'What may be in <code>changes</code>?'],
  done: ['All checks pass.', 'I listed all the ways in which a caller could name another tenant, and what stops each of them.', 'I wrote the same as a rule in PostgreSQL, and tried it as somebody who isn’t the owner of the table.'] },
'B2-6': { title: 'Your database, part 1: pages', task: 'You’re building a database. First: tables as pages full of bytes. Read a page, find out which places are taken, and go through a whole table, row by row.</p><p>Write the first 12 bytes of a page by hand, with pages of 256 bytes, and rows of two numbers: (5, −1) in place 0 and (7, 2) in place 2. When those are right, the rest is a loop.', teach: `
<p>The disk is only pretended, in memory, and it counts every page that’s read or written. That’s how the checker sees whether you read a page only when it’s needed. The comments at the top of the starter give the format of a page in full.</p>
<p>Do them in this order: <code>tuplesPerPage</code> and <code>headerBytes</code>. Then <code>HeapPage</code>: the constructor, <code>isSlotUsed</code>, <code>getNumEmptySlots</code>, <code>iterator</code>, <code>getPageData</code>. Then <code>HeapFile.readPage</code> and its <code>iterator</code>. Then <code>BufferPool.getPage</code>, which for now throws a <code>DbError</code> if it’s full. And at last <code>SeqScan</code>.</p>
<p>The checker makes new pages and tables each time. It prints its seed, so with <code>--seed</code> you can get the same ones again.</p>`,
  hints: ['Byte <code>i &gt;&gt; 3</code>, bit <code>i &amp; 7</code>, the lowest bit first.', 'A <code>DataView</code> reads and writes the big end first if its last argument is <code>false</code>.', 'Write the iterator of the file as a generator that asks for page p only when it gets there.'],
  done: ['8 of 8 for part 1, three times with different seeds.', 'My 12 bytes from paper are the same as <code>getPageData</code>’s.', 'I can say why <code>HeapFile.readPage</code> mustn’t go through the buffer pool.'] },
'B2-7': { title: 'Your database, part 2: workers', task: 'Now it learns to answer. Pick out rows, join two tables, count and add up, insert and delete. And since memory’s small, it has to decide which page goes when there’s no room.</p><p>Start with <code>Filter</code>. Take a row from below, test it, pass it on or fetch the next. All the others have the same shape.', teach: `
<p>Write <code>Filter</code>, <code>Join</code>, <code>Aggregate</code> (count, sum, min, max, and avg, which divides and rounds toward zero), then inserting and deleting on a page and in a file, the workers <code>Insert</code> and <code>Delete</code>, and the rest of the buffer pool. For the join, going through both is enough to pass. A dictionary’s better, and if you write that, say so in your report.</p>
<p><code>flushPage</code> writes a changed page and leaves it where it is. Only <code>evictPage</code> throws pages out. Choose who has to go. And before you measure it, predict how often a page is still there, when you join two tables and the inner one is just one page larger than the pool. You may be in for a surprise.</p>`,
  hints: ['The join gives the values from the left and then those from the right. When the left one moves on, the right one has to start over.', 'Inserting looks for a page with a free place, and adds an empty page if there’s none.'],
  done: ['8 of 8 for part 2, and part 1 still passes.', 'I described in a paragraph who has to go, with the share of hits that I predicted and the one that I measured.', 'If I wrote a hash join: I compared the pages for tables with 100 and 1,000 pages.'] },
'B2-8': { title: 'Your database, part 4: the best order', task: 'Three tables can be joined in different orders, and one may be a thousand times as fast as another. Your database now guesses the costs, and finds the best order by itself.</p><p>Take three tables with 10, 1,000 and 100,000 rows, and work out two orders by hand. Then you know what your program has to find.', teach: `
<p>Write <code>IntHistogram</code>, <code>TableStats</code>, <code>estimateJoinCost</code>, <code>estimateJoinCardinality</code> and <code>orderJoins</code>. (Part 3 is about locks. It comes in the next module, and you don’t need it here.)</p>
<p><code>joinStep</code> is given to you. It adds one join to a plan. Your <code>orderJoins</code> has to keep the cheapest plan for every set of joins, and nothing else, and build up the sets by size. Before you write it, count how many sets there are for 12 joins, and how many orders you’d have to try without this trick.</p>
<p>For joins on equal values, take card₁ · card₂ / max(distinct₁, distinct₂). The README in the lab’s folder says why it’s this rule and not the one from MIT’s lab.</p>`,
  hints: ['Write a set of joins as bits in a number, and go through the numbers by how many bits are set.', 'For “more than v”: find the bar that v is in, take the part of it above v, and then all the bars after it.'],
  done: ['7 of 7 for part 4.', 'I have the number of sets and the number of orders for 12 joins, and how long mine takes.', 'I took a query of my own with four tables, made up numbers that could be true, and looked at which order it chose and why.'] },
'B2-9': { title: 'With a pencil', task: 'Fourteen questions about what things cost. How many rows are on a page, when’s an index worth it, which join is the cheapest?</p><p>They nearly all begin in the same way. Pages of 4,000 bytes and rows of 100: 40 rows on a page. So 10,000 rows are 250 pages. Write the unit beside every number, all the way to the end, and you won’t get lost.',
  hints: ['How many places, and how many pages?'],
  done: ['I checked every answer, and for each miss I found the step where it went wrong.'] },
'B2-10': { title: 'The report', task: 'Write about a page on your database. What did you decide, and what could you have done instead? Then take a query of your own with three tables, give numbers that could be true, and show which order yours picks and what the second-best would cost.</p><p>List five decisions first. “I could also have …, but …”. At MIT, this page counts for up to half of the marks of the lab. Anyone can make tests pass. Explaining why it’s built like this is the part that people get hired for.',
  hints: ['Which page has to go? Why that many bars in the histogram? What did you change in the starter?'],
  done: ['I wrote it before I read any example, and marked it afterwards.'] }
}
});
}

{
const o = OLD('B3');
BOOK('B3', {
why: `A program gets thrown away after a few years. The data stays. There are tables out there that are older than the people who work with them. So in this module you’re building something that has to stay right for a long time: a small bank. Money goes from one account to another, twenty threads at once, and at the end not a cent may be missing. Somebody finds a mistake from March in May, and in June somebody else asks what you believed in April. A column needs a new name, and the shop has to stay open. And for the second half, you go on with your own database from B2 and teach it to deal with many people at the same time. The first half follows the documentation of PostgreSQL, the second MIT’s 6.830.`,
order: '1 2 B3-1 3 4 B3-2 5 6 B3-4 7 8 B3-3 9 10 B3-7 11 12 13 B3-5 14 15 B3-6 B3-8 16 v',
lesson: `
<h3>1. Ben’s two hundred dollars</h3>
<p>Ana sends Ben some money. It’s two steps: take it out here, put it in there. Save this as <code>ledger.py</code> and run it on your own machine.</p>
${c(`import sqlite3
db = sqlite3.connect(':memory:',
                     isolation_level=None)
db.execute('create table account(name '
  'text primary key, cents int not null '
  'check (cents >= 0))')
db.execute("insert into account values "
           "('ana', 500), ('ben', 100)")

def move(a, b, n):
    db.execute('begin')
    try:
        for who, d in ((b, n), (a, -n)):
            db.execute('update account '
              'set cents = cents + ? '
              'where name = ?', (d, who))
        db.execute('commit')
    except sqlite3.IntegrityError as e:
        db.execute('rollback')
        print('refused:', e)

move('ana', 'ben', 200)
move('ana', 'ben', 900)
print(db.execute('select * from account')
      .fetchall())`)}
<p>The second one’s too much. Ana doesn’t have 900. But look at the order. Ben’s money had already been added when Ana’s account said no. So where did it go?</p>
<p>It was taken back. Everything between <code>begin</code> and <code>commit</code> happens completely or not at all, and that’s a <b>transaction</b>. Take out the <code>rollback</code> and put a commit in its place, and Ben is 900 richer. Banks don’t like that.</p>

<h3>2. Put the rule where nobody can get past it</h3>
<p>Who said no? It wasn’t the program. It was the <code>check (cents >= 0)</code> in the table. You could have written an <code>if</code>. But next year there’ll be a second program, and one night somebody will correct a few rows by hand. An <code>if</code> only holds as long as everybody remembers it. The table’s always there.</p>
<p>Such a rule is a <b>constraint</b>, and there are five kinds:</p>
${o.tab[0]}
<p>Two of them have a hole. Here are five rows. Guess for each whether it gets in, and then try it:</p>
${o.pre[0]}
<p>The last two get in, and I don’t think anyone wanted them. In SQL, a missing value is <code>NULL</code>, and it means “I don’t know”. Is “I don’t know” more than zero? I don’t know. And the rule only refuses what’s definitely false. So if there has to be a value, say <code>NOT NULL</code> as well.</p>
<p>And SQLite has a funny habit. It only checks <code>REFERENCES</code> if you ask it to, each time you connect.</p>

<h3>3. June</h3>
<p>In March a lamp cost 12. In May you notice that this was a mistake. It should have been 10, from March 1 on. So you correct it. And in June the phone rings, and somebody wants to know why there’s a 12 on his invoice from April.</p>
<p>If you’ve written the 10 over the 12, you can’t tell him. It looks as if it had always been 10.</p>
<p>There are two different times in this story, and most of the trouble in the world of records comes from mixing them up. There’s when something was <i>true</i>. And there’s when you <i>knew</i> it. So there are two different questions: what do we think today that the price was in April? And what did we think in April?</p>
${box('Somebody moved on March 1 and told the office on March 20. What are the two times?', 'True from March 1, known from March 20. If anyone asks why a letter from March 10 went to the old address, the second one has the answer.')}

<h3>4. Never write over anything</h3>
<p>You can answer both, if you never overwrite. A correction closes the old row and adds a new one.</p>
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

print('as known on 100:', price(91, 100))
print('as known on 150:', price(91, 150))
`)}
<p>Look at the two signs, <code>&lt;=</code> at the front and <code>&lt;</code> at the end. So one stretch can stop exactly where the next one starts. There’s no gap, and no moment belongs to both. It’s the half-open range from S2, and by now you’ve seen it with meetings, pages and bytes.</p>
<p>Draw this once as a picture, with the true time going across and the known time going up. Each row is a rectangle. A correction cuts one of them into pieces. People who can draw this have a much easier time with the exercise.</p>

<h3>5. Write down what happened</h3>
<p>Go one step further. Don’t keep the balance at all. Only write down what happened: opened, 500 in, 200 out. If somebody wants the balance, add it up. That’s how a bank did it in 1600, in a big book, with ink. Nobody ever erased a line.</p>
${o.pre[2]}
<p>The list’s called a <b>log</b>, and each line in it is an <b>event</b>. What you’ve worked out from it is a <b>projection</b>, and you can have as many of those as you like from the same log: the balance, the number of payments, a list for the tax office. If one of them was worked out wrong, throw it away and do it again. The log hasn’t changed.</p>
<p>It gets slower as the log gets longer. So now and then write down where you are, and start from there the next time. That’s the <b>snapshot</b> in the program, and after it there was one single event to read.</p>

<h3>6. Somebody wants to be forgotten</h3>
<p>So nothing is ever deleted. And then a letter comes from a customer, and he wants all of his data deleted, and the law’s on his side.</p>
<p>What now? You can’t cut lines out of the book. But you could have thought of it beforehand. Encrypt what each person’s lines say, with a key that’s only his. When he wants to be forgotten, throw away the key. All the lines are still there, in their places, and nobody on earth can read them.</p>
<p>And when somebody has paid in 500 by mistake? You don’t delete that either. You write a new line: minus 500, because of line 17. The balance is right again, and anyone can see what happened. I think that’s the most honest kind of bookkeeping there is, and it’s also why you’ll like having it at two in the morning.</p>

<h3>7. A new name for a column</h3>
<p>There’s a column called <code>name</code>, and you’d like to call it <code>full_name</code>. That’s one command.</p>
<p>But your program runs on ten servers. They get the new version one after the other, and that takes a few minutes. In those minutes, some of them are looking for <code>name</code> and some for <code>full_name</code>. Whenever you rename it, half of them fall over.</p>
<p>So you do it in five steps, and after each one, both versions have to work. Add the new column. The old program doesn’t even notice. Then bring out a version that writes both, and reads the new one if there’s something in it. Then copy the old rows over, a few at a time. Then bring out a version that only knows the new one. And then, when you’re really sure, take the old one away.</p>
<p>Until that last step, you can always go back. It takes a week and not a second, and your customers never find out that you did anything. People call it <b>expand and contract</b>.</p>
${box('In the second step, why does the new version still write the old column?', 'Because old programs are still running, and they read it. And if you have to go back, it has to be complete.')}

<h3>8. Interrupted</h3>
<p>Copying ten million rows takes a while, and somewhere in the middle somebody’s going to restart the server. How do you know where you were?</p>
${run('It’s stopped in the middle and started again. Is anything written over?', `
rows = [{'name': f'n{i}', 'full': None}
        for i in range(7)]
rows[2]['full'] = 'new!'  # new program

def copy(portion, stop_after):
    done = 0
    while True:
        todo = [r for r in rows
                if r['full'] is None]
        if not todo:
            return 'finished'
        for r in todo[:portion]:
            r['full'] = r['name']
        done += 1
        if done == stop_after:
            left = len(todo) - portion
            return f'stopped, {left} left'

print(copy(2, stop_after=2))
print(copy(2, stop_after=99))
print([r['full'] for r in rows])
`)}
<p>It doesn’t remember where it was. It always asks what’s still empty. So you can stop it whenever you like and start it as often as you like. And the one that the new program had already filled in was left alone. If it weren’t, you’d be writing old data over new.</p>
<p>A last trap, and it’s a mean one. To add a column, the database needs the table for itself, for a moment. Somebody’s been running a report on it for ten minutes, so your command waits. And now everybody who comes <i>after</i> you waits behind you. The whole site stands still, and nobody’s doing anything. So set <code>lock_timeout</code>. Then your command gives up after a few seconds, and you try again at night.</p>

<h3>9. The zoo</h3>
<p>Here’s a table. Something’s wrong with it. Can you see what?</p>
${o.tab[1]}
<p>The size of cage 1 is in there twice. If somebody builds it bigger and changes only one of the rows, the table contradicts itself. And there’s a new cage, empty so far. Where do you write its size down? There’s no place.</p>
<p>Both have the same reason. The size isn’t a fact about the <i>animal</i>. It’s a fact about the cage. If you know the cage, you know the size, and that’s called a <b>dependency</b>. So give the cages a table of their own, and let the animals say which one they’re in. Now each fact is in exactly one place. That work has a name too, <b>normalizing</b>, and there’s a rule of thumb for it: every column should depend on the key, the whole key, and nothing but the key.</p>
${box('An order has a delivery address, and the customer has an address too. Should the one in the order go?', 'No. The order needs the address as it was <i>then</i>. If the customer moves, old orders mustn’t change. It’s a different fact, and on the first day it only happens to look the same.')}

<h3>10. Things, and how they’re related</h3>
<p>In practice nobody starts with a bad table and takes it apart. You start with the things. What is there? Animals, cages, keepers. What do we know about each? And how do they hang together? After that it’s almost mechanical. Each kind of thing gets a table. If a cage has many animals, the animal gets a column with the cage. If many keepers feed many animals, that’s a table of its own, with one row for each pair, and the hour goes in there.</p>
${o.pre[5]}
<p>That program looks for dependencies in the data, and it finds some funny ones. If you know the size, you know the cage. Sure, in four rows. Data can only ever tell you that a rule is <i>wrong</i>. Whether it’s really a rule is something that you have to know about zoos.</p>
<p>And some rules don’t fit into any table. “A student may only use the refrigerator of a professor he works for.” That goes across three tables, and no constraint can say it. You need a small program inside the database, a <b>trigger</b>, or you leave it to your code and accept that one day somebody will find a way around. What matters is that you <i>know</i> which ones those are, and write them down. The hotel in the next exercise has some of them.</p>

<h3>11. Ana got a raise, Ben didn’t</h3>
<p>Two transactions at the same moment. One gives everybody in the shoe department ten percent more. The other moves Ana and Ben into the shoe department. If the first is done before the second, neither of them gets a raise. If it’s the other way round, both do. Either’s fine. But if they get in each other’s way, Ana may get it and Ben may not. And nobody can explain that to Ben.</p>
<p>So here’s what we want. They may run at the same time as much as they like. But the result has to be as if they’d gone one after the other, in <i>some</i> order. That’s called <b>serializable</b>.</p>
<p>How? With locks. If you want to read something, you take a shared lock, and others may do that too. If you want to write it, you take it for yourself alone. And then it matters a lot when you give it back:</p>
${o.pre[6]}
<p>A gave x back as soon as it was done with it. That seems considerate. But B saw x after the change and y before it, and a hundred dollars had gone missing from the world. So the rule is: once you’ve given <i>anything</i> back, you may not take anything new. First you only collect, then you only return. It’s called <b>two-phase locking</b>. In practice everybody keeps all of them until the very end.</p>

<h3>12. In a circle</h3>
<p>You know what comes next. A has x and waits for y. B has y and waits for x. In P2 you avoided that with a fixed order. But a database can’t tell people in which order they should ask their questions. So it lets it happen, and looks for it.</p>
${o.pre[7]}
<p>Draw an arrow from each one who waits to the one he’s waiting for. If there’s a circle, pick somebody in it and throw him out. All that he’s done is taken back, the others go on, and he has to start again. So when you use a database, your program must be ready to hear “sorry, please do that again”. It’s easy to forget that.</p>
<p>You’re going to build this, and it’s less code than you’d think.</p>
<p>There’s one more thing that a lock can’t do. You lock all the animals in cage 1, and count them. Somebody brings a new one. It wasn’t there, so you couldn’t lock it. It’s called a <b>phantom</b>, and it’s a nice name. To be safe from it you have to lock the <i>question</i> and not the rows.</p>

<h3>13. How much do you want to know?</h3>
<p>All that safety costs waiting. So databases offer you less of it, in steps, and the default is nearly always one of the lower ones. It’s worth finding out which one you’re on.</p>
${o.tab[2]}
<p>“Look, and then leap” can go wrong on level 1, and that’s what PostgreSQL gives you if you don’t say anything. That’s why the twelve people with one address needed a rule in the table.</p>
${box('Which one would you take for a product page, for moving money, and for a report about last month?', 'For the page, level 1 is plenty. For money, serializable, or locks in a fixed order, and a CHECK on top. For the report, repeatable read, so that all of its numbers are from the same moment.')}

<h3>14. Let him read the old one</h3>
<p>Why should somebody who only wants to read wait for somebody who’s writing? Let him have the version from before. Each change makes a new version, and everybody sees the world as it was when he began. Then readers never wait for anyone. PostgreSQL works like that, and it’s called <b>MVCC</b>.</p>
<p>It sounds as if that solves everything. Everybody has a clean picture, and if two change the same row, one is refused. But try this. The rule is that one doctor has to stay on duty.</p>
${o.pre[8]}
<p>Ana looked: there are two of us, I can go. Ben looked: there are two of us, I can go. Each changed his <i>own</i> row, so nobody was in anybody’s way. And now there’s nobody in the hospital. It’s called <b>write skew</b>, and it happens in programs that use a transaction in every single place.</p>

<h3>15. Hope, and regret</h3>
<p>There’s a third way: don’t lock anything, and hope for the best. Work on a copy. At the end, look whether anybody’s changed what you read. If so, throw it all away and start over. You’ve built that for web pages, with <code>If-Match</code>. If people rarely get in each other’s way, it’s wonderful. If everybody wants the same row, most of the work ends up in the trash.</p>
<p>And some things take too long for any of this. A trip needs a flight, a hotel and a car, from three companies, and you can’t lock an airline. So do one after the other, and for each step write down how it can be undone. If there’s no car, cancel the hotel, and then the flight. That’s a <b>saga</b>, and it’s the big book again. You don’t erase anything. You add a line that sets it right.</p>
<p>If you’d like to see all this for real, open the same SQLite file in two terminals, and say <code>BEGIN IMMEDIATE</code> in both. And in your bank, write a version that reads a balance, waits ten milliseconds, and writes it back. Let twenty threads loose on it. Then count the money.</p>
${more(`${a('https://www.postgresql.org/docs/current/transaction-iso.html', 'PostgreSQL on its levels')}, with an example for each.`)}

<h3>16. Saying it out loud</h3>
${ask('What do the letters ACID mean, in your own words?', 'Atomic: all of it happens or none of it. Consistent: the rules that I’ve given the database hold afterwards. Isolated: others don’t see my half-finished work, and how strictly that’s meant depends on the level. Durable: once it has said yes, it’s still there after a power cut. For durability it writes a log and waits until that’s on the disk.', 'Which level does your database use if you don’t say anything? What can still go wrong there?')}
${ask('Two requests change the same row. How do you prevent one change from getting lost?', 'If I can, in a single statement: set stock = stock − 1 where stock > 0. If I have to read first, I lock the row with select for update, or I keep a version number and only write if it hasn’t changed, and otherwise start again. For people who edit a page for ten minutes, only the version number makes sense, because nobody can hold a lock that long.', 'And if the rule’s about two rows? (Write skew. Serializable, or lock both.)')}
${ask('How do you rename a column without stopping the service?', 'Not with rename, since old and new versions of the program run side by side for a while. I add the new column, release a version that writes both and reads the new one if it’s there, copy the old rows in small portions that can be restarted, release a version that only uses the new one, and then remove the old one. After each step I could go back. And I set a lock timeout, so that I never make everybody wait.', 'How do you know that nobody reads the old one any more? What about reports that other teams run?')}`,
project: { name: 'ledger', goal: 'A small bank of accounts that stays right when many people use it at once.', stages: [
 ['l2', 'try to rob it', '<p>Take the program from the first page. What happens with a transfer to somebody who doesn’t exist? Ana’s money’s gone, and nobody has it. The table can prevent that, or your code can. Decide which, and do it.</p><p>Then add a second table, with one row for each transfer. And then attack it: a negative amount, an amount of zero, from Ana to Ana, half a cent.</p>', ['I saw what goes wrong without a transaction.', 'A transfer to an unknown name is refused, and so are my other attacks.']],
 ['B3-2', 'what did we know in March?', '<p>From now on, nothing in the table of transfers is ever changed or deleted. A correction is a new row that says which old one it’s about.</p><p>Then write the two questions. What’s the balance today? And what did our books say on a certain day, before somebody corrected them?</p>', ['The balance can be worked out from the transfers alone, and it agrees with the table.', 'Both questions have tests, with a correction that came late.']],
 ['B3-5', 'twenty at once', '<p>Twenty threads, a thousand transfers at random, and a connection for each thread. At the end, all the accounts together must have exactly as much as before.</p><p>Write a wrong version first, one that reads the balance, calculates, and writes it back. Find out how much money it loses. That number goes into the README. Then the right one.</p>', ['The wrong version loses or makes money, in a test that I can repeat.', 'The right one keeps the sum, twenty times in a row.']],
 ['B3-8', 'pull the plug', '<p>And what if the power goes in the middle of it? Start the twenty threads, and stop the whole thing with <code>kill -9</code> at some random moment. Open the file again, and count. Do it ten times.</p><p>Then the README. Explain the lost update with <i>your</i> numbers.</p>', ['After ten kills, not a cent was missing.', 'I explained out loud what a transaction promises, with an example that had gone wrong.']]] },
tasks: {
'B3-1': { title: 'A table that says no', task: 'A good table refuses nonsense by itself. Write one for claims, documents and sources. The checker breaks each of the rules below once, and the database has to say no every time.', teach: `
<p>Write <code>schema.py</code> with a text <code>SCHEMA</code> that creates <code>claims(id, tenant, number)</code>, <code>documents(id, claim_id, name)</code>, <code>document_versions(id, document_id, version, sha256, recorded_at)</code>, <code>sources(id, name)</code>, <code>source_revisions(id, source_id, revision, valid_from, valid_to, recorded_at)</code> and <code>links(claim_id, source_revision_id)</code>.</p>
<p>The rules:</p>
<ul><li>a claim’s number is unique for its tenant</li><li>every reference leads to a row that exists, and a claim with documents can’t be deleted</li><li>versions are unique for a document, and begin at 1</li><li>a hash is exactly 64 characters from 0–9 and a–f</li><li><code>valid_from</code> is before <code>valid_to</code>, and <code>NULL</code> means that there’s no end</li><li>the same link exists only once</li><li>whatever a row can’t do without is required</li></ul>
<p>Take one rule, write its line, and try to break it yourself. Then the next. And note each line that PostgreSQL would want in a different form.</p>`,
  hints: ['A <code>CHECK</code> can use <code>length()</code>, and in SQLite <code>GLOB</code>. PostgreSQL has regular expressions, with <code>~</code>.', 'SQLite only looks at references after <code>PRAGMA foreign_keys = ON</code>.'],
  done: ['12 of 12 from the checker.', 'For each rule, I know what nonsense would get in without it.', 'I looked up how PostgreSQL can refuse two revisions of a source that overlap in time.'] },
'B3-2': { title: 'What was it, and what did we think?', task: 'Two questions, answered from rows that are never overwritten. And a function for the correction.</p><p>On paper first. A price is valid from day 1 to day 10. Later you learn that it was something else from day 5 on. Write down the rows before and after. There are three afterwards, and none of them has been deleted.',
  hints: ['Write one function for “x lies in [from, to)”, where null means that there’s no end.', 'A correction in the middle of an older stretch leaves two pieces of the old one.'],
  done: ['All checks pass.', 'I drew one correction as rectangles, with the true time across and the known time upward.', 'I wrote <code>asOf</code> as one SQL query.'] },
'B3-4': { title: 'Only what happened', task: 'You don’t store the state. You store what happened, and work out the state from that, for any moment. And then you find a way to forget a person, although nothing may be deleted.</p><p>Write three events for one claim, and work out the state by hand after each one. What you’ve just done is the function. It only needs a loop.',
  hints: ['Copy the state that you start from, and sort a copy of the events.', 'If the key’s gone, what can one still read in the event?'],
  done: ['All checks pass.', 'I wrote down as an equation what makes a snapshot safe to use.', 'I compared it with one table that gets overwritten: two things get easier, and two get harder.'] },
'B3-3': { title: 'Ten million rows, and the shop stays open', task: 'A new column has to be filled. You do it in small portions. It may be stopped at any point and started again, and nothing’s done twice and nothing’s forgotten.</p><p>Seven rows, portions of three. Write down what <code>next</code> is after each one. And what happens if it dies just before it can tell you?',
  hints: ['Go on with <code>id &gt; after</code>, as with the pages in B2.', 'The new program may have written something already. Which rows may you touch?', 'What does the last call give back?'],
  done: ['All checks pass.', 'I wrote out the five releases that turn <code>pct</code> into <code>percent</code>: the SQL and the program for each, and how far back one can go.'] },
'B3-7': { title: 'The hotel', task: 'A table for hotel bookings, with everything in one line. Take it apart, so that each fact is stored once. Then say honestly which of the rules your tables can’t guard.</p><p>Here it is: Booking(booking_id, guest_id, guest_name, guest_email, room_no, room_type, nightly_rate, night, hotel_id, hotel_city).</p><p>Go through the columns and ask: if I know the guest, do I know this too? That gives you the table of guests. Then the same with the room.',
  hints: ['First the things, and then how they’re related, and whether it’s one or many on each side.'],
  done: ['I wrote both parts before I looked at the list, and marked them afterwards.'] },
'B3-5': { title: 'Your database, part 3: many at once', task: 'Now several people work with your database at the same time. You add locks, “all or nothing”, and a way out when they wait for each other in a circle.</p><p>Draw this first, and say who has to go, before you run anything. T1 locks A for itself, T2 locks B, T3 locks C. Then T1 wants B, T2 wants C, and T3 wants A.', teach: `
<p>Go on with your <code>simpledb.mjs</code> from B2. JavaScript runs one thing at a time, so a transaction can’t simply stand there and wait. Instead, <code>getPage</code> makes a note of whom it’s waiting for and throws <code>LockWait</code>, and the caller comes back later with the same wish. If that note would close a circle, it throws <code>TransactionAborted</code>, and the one who asked has to go.</p>
<p>Write <code>holdsLock</code>, <code>releasePage</code> and <code>transactionComplete</code>, and change <code>evictPage</code>, so that it never throws out a page with changes that aren’t finished. If all of them are like that, it has to give up. When a transaction commits, its changed pages go to the disk right away, and when it’s aborted, they’re thrown away. So for now you don’t need a log.</p>
<p>The last check does forty transfers in a wild mixture, and then compares every balance with what would have come out one after the other.</p>`,
  hints: ['For each page: what kind of lock, and who has it. For each transaction: its pages, and whom it’s waiting for.', 'If you’re the only one with a shared lock, you may turn it into one for yourself. If two who share it both want that, it’s a circle.', 'When somebody gets his lock or is finished, wipe out his arrows.'],
  done: ['10 of 10 for part 3, and parts 1 and 2 still pass.', 'My drawing had the right one going.', 'Part 3 passed ten times in a row, with new seeds.'] },
'B3-6': { title: 'With a pencil', task: 'Eight questions about tables, locks, and what goes wrong without them.</p><p>To begin with: if you know the person you know the city, and if you know the city you know the country. So the country hangs on the city, and only by way of that on the person. It belongs in a table of its own. The first question is just like that.',
  hints: ['For the height of an index, divide by how many entries fit on a page, until there’s one page left.'],
  done: ['I checked every answer, and for each miss I found the step where it went wrong.'] },
'B3-8': { title: 'The report about the locks', task: 'What do you lock, a page or a row? How do you find a circle, and who has to go? What would have happened with another choice? About a page.</p><p>And write down one sequence with three transactions in which one of them never gets its turn. It’s the hardest part of the page, so start with it.',
  hints: ['MIT’s lab says that inserting may give back the shared lock on a page that turned out to be full. It looks as if that breaks the rule about the two phases. Why is it safe?'],
  done: ['I wrote it first and marked it afterwards.'] }
}
});
}
}
