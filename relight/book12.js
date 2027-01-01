// P1 and P4 as books (CP-0053). See book1.js.
{
const { run, more, a, ask, OLD, box, c, tab } = window.BOOKKIT;
{
const o = OLD('P1');
BOOK('P1', {
why: `You’ve been writing Python since the first project, and it’s done what you wanted. Most of the time. Now and then it does something that makes no sense at all. A list has something in it that nobody put there. A function remembers what it did last time. A loop skips every second one. Each of these looks like black magic, and behind all of them there are three or four rules that nobody ever told you. In this module you walk into every one of those traps on purpose, look around, and climb out again. Along the way you build <code>csvdoctor</code>, a command that reads a broken table and tells you, line by line, what’s wrong with it. People will actually use that one.`,
order: '1 2 3 4 5 6 7 P1-1 P1-2 8 9 P1-3 10 11 P1-4 12 13 14 v',
lesson: `
<h3>1. Two labels, one suitcase</h3>
<p>What does <code>b = a</code> do, if a is a list? Ask ten people and nine will tell you that it copies the list.</p>
${o.pre[0]}
<p>I added a 3 to b, and a has it too. There was only ever one list. It’s as if you’d tied two labels to one suitcase. If you open it by the handle with “b” on it and throw in a pair of socks, whoever takes it by the other label has the socks as well.</p>
<p>So <code>=</code> never copies anything, in all of Python. It ties a name to a thing. And look at the last two lines: <code>b = [9]</code> ties b to another suitcase, and a doesn’t even notice.</p>
<p>That gives you two different questions about two things. Do they have the same in them? That’s <code>==</code>. Are they the <i>same one</i>? That’s <code>is</code>. You nearly always want the first. Keep <code>is</code> for None, since there’s only one None in the world.</p>
<p>In S2 we had <code>b = a</code> with numbers, and it seemed to copy. It didn’t, there either. But nobody can put socks into a 5. When you write <code>y = y + 1</code>, you get a new number and move the label.</p>

<h3>2. Borrowed things</h3>
<p>So a thing can have several names, and that’s harmless until somebody changes it. Here are two functions. Each of them looks perfectly all right.</p>
${o.pre[1]}
<p>The sum is right. And the readings have lost their minus signs, in the program that only wanted to know a sum. The function was lent a list, and gave it back changed. The second one did the opposite. It gave away the very list that it needs for itself, and now there’s an Eve on the red team forever.</p>
<p>What makes this nasty is that you can read each function by itself and find nothing wrong, because there’s nothing wrong with either of them. The trouble is between them, in who owns what. That’s why it takes an afternoon to find.</p>
<p>There are two ways out. Use something that can’t be changed, a tuple for instance. Or copy at the door, when it comes in or when it goes out.</p>
${box('How would you repair the two?', 'The first: <code>return sum(abs(x) for x in xs)</code>, and it doesn’t touch anything. The second: keep a tuple in the cache, or hand out <code>list(_cache[team])</code>.')}

<h3>3. A copy of the outside</h3>
<p>All right, so we copy, with <code>list(a)</code>. Are we safe? What if there are lists <i>in</i> the list?</p>
${o.pre[2]}
<p>You’ve got a new suitcase, and in it are the same smaller suitcases as before. That’s called a <b>shallow copy</b>. <code>deepcopy</code> goes all the way down and copies everything.</p>
<p>Then there’s the grid. <code>[[0] * 3] * 2</code> looks like two rows of three. It’s one row, twice. Write a 5 into the first and it’s in the second as well. Everybody who’s ever built a game board has lost an evening to this.</p>
<p>Should you always use deepcopy, then, to be on the safe side? It’s slow for big things, and it also copies what you’d rather share, like an open connection to a database. Usually it’s better to think for a moment about who owns the inner ones, and copy one level by hand.</p>

<h3>4. Once, and then never again</h3>
<p>This one comes up in a lot of Python interviews. What does the second call give you?</p>
${o.pre[3]}
<p>It gives you the a as well. The empty list after the <code>=</code> is made <i>once</i>, at the moment when Python reads the line with <code>def</code>. It isn’t made again for each call. So all calls share one list, and it gets longer and longer. It’s the same thing as before, two names for one suitcase, only that this time one of the names is hidden in the function.</p>
<p>The way out is to say None, meaning “nothing was given”, and to make the list inside. That’s what you’ll see in good code everywhere.</p>
${box('<code>def log(text, when=time.time()):</code> What’s wrong with it?', 'The clock’s read once, when the program starts. Every entry has the same time. Again: <code>when=None</code>, and look at the clock inside.')}

<h3>5. The key that got away</h3>
<p>In F3 I said that a key must never change, and why. You work out the place from the key, and if the key changes, you look in the wrong place. Python refuses a list for that reason. But with a class of your own, nobody stops you.</p>
${o.pre[4]}
<p>It’s still in there. You could print the dictionary and see it. But if you look for it with the new value, Python goes to a place where it never was. And with the old value it goes to the right place, and finds something that’s no longer equal. You’ve lost it between two chairs.</p>
<p>Two rules, then. Things that are equal must have the same hash. And it mustn’t change as long as they’re a key. If you put <code>@dataclass(frozen=True)</code> above a class, you get both without doing anything, and the class can’t be changed after it’s been made. You’ll use this for the rows of your table.</p>

<h3>6. Three functions, one variable</h3>
<p>Three small functions, made in a loop. The first should give 0, the second 1 and the third 2.</p>
${o.pre[5]}
<p>They all say 2. A function can use variables from around it, and it keeps them alive, even after the code around it is long finished. That’s called a <b>closure</b>. But it keeps the <i>variable</i>. It doesn’t make a note of what was in it at the time. All three look at the same i, and when you finally call them, i is 2.</p>
<p>Look at how the repair works: <code>lambda i=i: i</code>. A default is worked out once, right away. Two pages ago that was the trap, and now it’s the way out.</p>
<p>The counter below it shows what closures are good for. It’s a function with a memory, and you didn’t need a class. Each time you call <code>counter()</code>, you get a new one with its own n.</p>

<h3>7. A function that wraps another</h3>
<p>If a function can keep things alive, it can also keep another <i>function</i>. And that’s the secret of those lines with an @ that you’ve seen above functions.</p>
${run('What gets printed, and in which order?', `
def loud(f):
    def inside(*args):
        print('calling', f.__name__)
        result = f(*args)
        print('got', result)
        return result
    return inside

@loud
def add(a, b):
    return a + b

print(add(2, 3))
print(add.__name__)
`)}
<p><code>@loud</code> above <code>add</code> is short for <code>add = loud(add)</code>. The name add is now tied to the function <code>inside</code>, which still holds on to the real one. So you can add something before and after to any function, a stopwatch, a log entry, a check for a password, without opening it up. It’s called a <b>decorator</b>.</p>
<p>And see the last line: the thing now says that its name is “inside”. In a log with forty decorated functions, that’s forty times “inside”. Python has a helper that passes the name on, <code>functools.wraps</code>. You’ll want that in the next exercise but one.</p>

<h3>8. It only goes forward</h3>
<p>Your doctor should be able to read a table with a hundred million lines, and that doesn’t fit into memory. It doesn’t have to. You only ever need one line.</p>
<p>A function with <code>yield</code> in it hands out one value and stops, right there in the middle. When somebody wants the next one, it goes on from where it was. It’s called a <b>generator</b>.</p>
${o.pre[6]}
<p>The second sum is 0. The generator has a position, and it only moves forward. It had been used up, and nobody tells you. There’s no error, just a zero.</p>
<p>The other half of that program has the same reason behind it. The loop also has a position. You take out the 2, everybody moves up one, the 4 is now where the 2 was, and the loop goes on to the next place. The 4 has slipped through. So don’t change a list while you’re walking through it. Make a new one.</p>
${box('zip, map and an open file are like this too. You put in <code>print(list(z))</code> to see what’s in z, and then the program doesn’t work any more. What happened?', 'Your print used it up. Now z is empty. Write <code>z = list(z)</code> first, if it isn’t too big, and then print.')}

<h3>9. Nothing happens until somebody asks</h3>
<p>There’s one more thing about generators that you should have seen once. When does it run?</p>
${run('In which order do the lines come?', `
def lines():
    print('  opening')
    for n in (1, 2):
        print('  reading', n)
        yield n
    print('  closing')

g = lines()
print('made it')
for n in g:
    print('got', n)
`)}
<p>“made it” comes first. Calling a generator doesn’t run any of it. It starts when somebody wants the first value, and then the two take turns, one line here and one line there. So the reader, whoever checks the line, and whoever prints it can all be separate functions, and there’s still never more than one line in memory. It’s the pipe from the shell, inside Python.</p>
<p>It also means that an error in the first line of a generator doesn’t show up where you called it. It shows up later, somewhere else, when somebody asks. That has confused a good many people.</p>

<h3>10. Who should catch it?</h3>
<p>A line in the middle of the table says “milk”, with no price. Somewhere deep down, <code>split</code> gives one piece and not two, and there’s an IndexError. Who should deal with it?</p>
<p>Whoever can do something about it. The little function that reads a number can’t. It doesn’t know whether one bad line matters. The loop that goes over the whole table knows: make a note and go on. So the small one raises, the one in the middle translates, and the loop catches.</p>
${o.pre[7]}
<p>Look at what the caller gets to see. Not “list index out of range”, which helps nobody, but “row 2 is broken, and here it is”. With <code>from e</code> the original error hangs on behind, for whoever has to repair it.</p>
<p>And there’s one line that I’d like you never to write, and it’s this one:</p>
${c(`except Exception:
    pass`)}
<p>It catches everything, also the mistakes that you’ve made yourself, and says nothing. Somebody’s going to spend a night looking for what’s hidden under it, and it’ll probably be you.</p>

<h3>11. Decoration</h3>
<p>You can write down which types a function wants:</p>
${o.pre[8]}
<p>Python didn’t say a word. It reads those notes, keeps them, and doesn’t look at them again. They’re for people, and for a tool like <code>mypy</code> that goes through your code before it runs, and finds a surprising number of mistakes.</p>
<p>But the tool only ever sees your code. It doesn’t see the file that a customer uploads on a Sunday. Whatever comes in from outside, while the program’s running, has to be looked at by a line of code that you wrote. That’s the whole job of <code>csvdoctor</code>.</p>

<h3>12. What a doctor should say</h3>
<p>Before you finish it, think about who’ll be using it. Somebody has exported a table from some program, and the import fails. He has forty thousand lines and no idea where to look.</p>
<p>So give him the number of the line, and count the way his spreadsheet does, from 1. Show him what’s there, in quotes, so that he can see the space at the end that’s causing all the trouble. Say what you expected. And don’t stop at the first one, because if there are two hundred of the same kind, he’d like to know that before he starts.</p>
${c(`prices.csv
line 14: price: expected a number, got '2,50'
line 31: 2 fields, expected 3: 'milk,'
2 of 40,000 lines have a problem`)}
<p>And if it’s all fine, print one line that says how many lines you’ve read. You know why, from the page about the empty list of tests.</p>

<h3>13. Go through your own</h3>
<p>Before the questions, take some Python that you wrote a while ago, and go hunting in it. Look for a <code>[]</code> or <code>{}</code> after an equals sign in a <code>def</code>. Look for <code>except</code> without a name behind it. Look for loops with a <code>remove</code> in them. I’d be surprised if there wasn’t at least one.</p>
<p>Then write the small programs of this module again, from memory, and say out loud what each will print before you run it. It sounds like a game for children. But these rules are only any use to you if you see the trap while you’re reading, at the speed of reading, and you only get that from doing it a few times.</p>
<p>One for the train: draw boxes and arrows for <code>a = [1]</code>, then <code>b = [a, a]</code>, then <code>c = list(b)</code>, then <code>a.append(2)</code>. What’s in c?</p>
${more(`${a('https://docs.python.org/3/faq/programming.html', 'Python’s own list of questions')} explains most of these traps, and a few more.`)}

<h3>14. Saying it out loud</h3>
${ask('What’s the difference between == and is?', '== asks whether two things have the same contents, and a class can say for itself what that means. is asks whether they’re the same object. Two lists with the same numbers are equal and not the same. I use is only for None. With small numbers is sometimes says True, because Python keeps those around and uses them again, but I’d never rely on it.', 'What else do you have to write if you define when two objects are equal? (The hash.)')}
${ask('What happens with a mutable default argument?', 'The default is made once, when the def is executed, and all calls share it. If a function appends to it, the next call sees that. So I use None and make the list inside. In a dataclass it’s field(default_factory=list).', 'Can you think of a case where you’d want it? (A cache, sometimes. I’d still write it so that one can see it.)')}
${ask('What’s a generator, and when do you use one?', 'A function with yield. It gives out one value at a time and keeps its place in between. I use it when there’s more data than memory, when I might stop early, or to connect steps like in a pipe. The disadvantages: you can only go through it once, it has no length, and errors turn up where it’s used and not where it’s made.', 'How would you process a 50 GB file? What’s the difference between a list comprehension and a generator expression?')}`,
project: { name: 'csvdoctor', goal: 'A command that reads a table with mistakes and tells you, line by line, what is wrong with it.', stages: [
 ['l5', 'read a row, or say why not', `<p>Start with a single function. It gets one line and its number. Either it gives you back a record, or it says what’s wrong and where.</p>${run('Change it so that a missing price gets a message of its own.', `
from dataclasses import dataclass

@dataclass(frozen=True)
class Row:
    name: str
    price: float

def read(line, n):
    name, price = line.split(',')
    return Row(name.strip(), float(price))

print(read('tea, 2.5', 1))
`)}<p>The record is frozen, so whoever gets it can’t spoil it for anyone else. Then make a list of everything that can be wrong with a line. You’ll find more than five.</p>`, ['A good line gives a record that nobody can change.', 'Each kind of bad line has its own message, with the number of the line.']],
 ['P1-3', 'a table that doesn’t fit', '<p>Turn the reader into a generator that never has more than one line in its hands. Then write a small program that makes a table with a million lines, and look at the memory with <code>tracemalloc</code> while your doctor goes through it.</p><p>Then try it with <code>readlines()</code> instead, just once, to see what you’ve saved.</p>', ['The memory is the same for 1,000 lines and for 1,000,000.', 'I measured it and wrote both numbers down.']],
 ['l12', 'a command for other people', '<p>Now make it a real command, <code>python csvdoctor.py prices.csv</code>. It prints every bad line and a summary, and its exit status tells a script whether anything was wrong.</p><p>Then find a real table on the internet, there are thousands of open ones from cities and governments, and let your doctor have a look at it. Real data has problems that you’d never make up.</p>', ['It found a mistake in a table that I didn’t make.', 'There are ten tests, as a list with input and expected output.']],
 ['l13', 'put it on GitHub', '<p>The README needs one example of what it prints, one line to run it, and nothing else at the top. Below that, tell the story of one real table and what was wrong with it. That’s what people will read.</p>', ['A stranger can use it within a minute.', 'I explained out loud why the reader is a generator.']]] },
tasks: {
'P1-1': { title: 'What does it print?', task: 'Ten short programs. Write down exactly what each one prints, with the brackets and the commas, and only then look. The answers come from running them.</p><p>Draw a box for each thing and an arrow from each name. An equals sign moves an arrow. It never copies a box.</p><p>To warm up: <code>a = [1]; b = a; b.append(2); print(a)</code>. One box, two arrows, and it prints [1, 2].',
  hints: ['If you’re stuck, ask when the thing was made, and who else has an arrow to it.'],
  done: ['I wrote all ten down before I looked.', 'For each one I got wrong, I know which thing was shared, or when it was made.', 'I made up three programs of my own with the same traps in them.'] },
'P1-2': { title: 'Three things every program needs', task: 'A record whose list isn’t shared with all the others. A stopwatch that you can put in front of any function. And a <code>with</code> that tidies up, also when something goes wrong in the middle.</p><p>Do the record first. Make two of them, put something into the list of the first, and look at the second.</p><p>The stopwatch has to note the time for a call that fails as well, and then let the error go on its way. So where do you put the note? For the <code>with</code>, write a generator with one <code>yield</code>. What’s before it gets things ready. What you yield is what <code>as</code> receives. And what’s after it, in a <code>finally</code>, cleans up.',
  hints: ['<code>field(default_factory=list)</code> makes a new list for each record.', 'try, return, finally: in which order do they run? Try it in three lines.'],
  done: ['5 of 5 from the checker.', 'I looked at what a log says without <code>wraps</code>.', 'I wrote the same <code>with</code> as a class, and found out what happens if <code>__exit__</code> returns True.'] },
'P1-3': { title: 'A hundred at a time', task: 'A million things come along, and you’d like to have them in batches of a hundred, without ever holding the whole million. From 1, 2, 3, 4, 5 in twos you get [1, 2], [3, 4] and [5].</p><p>Fill a list, and hand it out when it’s full. Then think about the end. What’s still in your hands when nothing more comes? That’s the case that everybody forgets.</p><p>Then measure both, with <code>tracemalloc</code>: batches from a generator of a million numbers, and with <code>list(range(1_000_000))</code> made first.',
  hints: ['If the check <code>n &lt; 1</code> is in the generator, when does the error come? What could you do if you want it right at the call?'],
  done: ['6 of 6 from the checker.', 'I have both numbers, and worked out how many bytes that is for each element.'] },
'P1-4': { title: 'One bad line', task: 'A file with amounts, and some of its lines are broken. Your function reads all the good ones, and for each bad one it says which line it is and why. One broken line mustn’t spoil the rest.</p><p>Write the function for a single line first, and let it raise an error. Then the loop around it, which catches the error, adds the number, and makes a note. Decide exactly where the error stops being an error and turns into data.</p><p>The checker for this one is a table: inputs, and what should come out, and a single loop that goes through them. Have a look at it. A new case costs one line, so you’ll write more of them.',
  hints: ['<code>enumerate(lines, 1)</code> counts from 1.', 'What does <code>int()</code> do with "12.5", with "" and with " 7 "? Try all three.'],
  done: ['4 of 4 from the checker.', 'I added two rows of my own to its table.', 'There’s a comment in my code at the place where an error turns into data.'] }
}
});
}

{
const o = OLD('P4');
BOOK('P4', {
why: `Your program works. Half a year from now somebody has to change it, and it’ll probably be you. Will that take an hour, or a week? It has nothing to do with how clever the code is. It depends on whether you can look at one piece and understand it without having all the others in your head, and on whether you can take a piece out and put in a better one without the rest noticing. This module is about how you get there. You’ll build a program that decides who should be reminded of an unpaid bill, and that has rules you can test in a fraction of a second, with no database in sight. It follows MIT’s 6.005, Software Construction.`,
order: '1 2 3 4 5 6 7 P4-1 8 9 P4-2 10 P4-3 11 12 P4-4 13 v',
lesson: `
<h3>1. A pizza within the hour</h3>
<p>You order a pizza. You promise to pay and to be at home. The shop promises to bring it within an hour. If you’ve gone out, the shop doesn’t owe you anything. And how they make it, with which oven, whether the boss does it or his nephew, is none of your business.</p>
<p>A function has a deal like that with whoever calls it. It’s called its <b>specification</b>. The part that the caller has to take care of is the <b>precondition</b>. What the function then promises is the <b>postcondition</b>: what you get back, which errors can come, and what it changes on the way.</p>
${o.pre[0]}
<p>Two functions with different answers, 0 and 2, and both have kept their word. The deal says “<i>an</i> i”. It doesn’t say “the first one”. And for 99, which isn’t in there, anything goes. They could give you None, or crash, or play a tune. You broke the deal first.</p>
${box('Somebody has written this test: <code>find([7, 3, 7], 7)</code> must be 0. Is it a good test?', 'No. It asks for more than was promised, and one day it’ll fail for a new version that’s perfectly right. Test the promise: <code>a[i] == 7</code>.')}

<h3>2. What you’re not told</h3>
<p>What’s the good of writing that down? It lets both sides forget about each other.</p>
<p>If you’re the one calling, you read two lines and not two hundred. If you’re the one who wrote it, you can throw the whole body away on a rainy Sunday and write a better one, and as long as you keep the deal, nobody will ever know.</p>
<p>So the deal shouldn’t give away anything about the inside. “Returns the members of the team” is fine. “Fills the field _cache and returns it” isn’t, because now somebody will use the field, and you can’t ever change it again.</p>
<p>It’s a good test for your own functions. Try to write the deal in two lines. If it takes ten, and there’s an “and then” in it, and an “unless”, the function’s doing several jobs. That’s not a matter of taste. You can hear it.</p>

<h3>3. May I swap it?</h3>
<p>Here are three deals for the same function.</p>
${o.tab[0]}
<p>You have a program that uses the first one. Could you put in the second without touching anything else? It wants the same from you and promises more. Sure. And the third? It wants <i>less</i> from you, and whenever you kept your side of the old deal, you get the same as before. That’s fine as well.</p>
<p>So you may swap if the new one asks for no more and promises no less. Could you swap the second for the third? It no longer promises the lowest. No.</p>
<p>This is the question behind every new version of every library. A new parameter that you have to fill in asks for more. A field that’s gone from the answer promises less. Either one breaks somebody’s program.</p>
${box('Old: “returns the results, sorted.” New: “returns the results.” Is it safe to swap?', 'No, it promises less, even if they happen to come out sorted today. And think about the other way round. If your old version always sorted them without saying so, you can be sure that somebody out there relies on it by now.')}

<h3>4. Ask for it, or check it?</h3>
<p>Should <code>sqrt(x)</code> say “x must not be negative”, or should it look, and complain?</p>
<p>What does looking cost? Nothing here. So look. Binary search wants a sorted list, and checking that would take longer than the whole search. So there you write it down and trust people.</p>
<p>And who’s calling? If it’s you, from three places in the same file, you can trust yourself a little. If it’s strangers, you can’t. Somebody will pass in a negative number, or a text, or a list with a hole in it, and not because he’s stupid. It came from somewhere else and he never saw it.</p>
<p>When it’s cheap, check. An error that shows up where the mistake was made costs you five minutes. If the same mistake travels through three more functions before anything breaks, it’ll cost you the afternoon.</p>

<h3>5. A thing that can’t be wrong</h3>
<p>A fraction is two numbers. Is 2/4 allowed? 1/−2? 1/0? Somebody has to decide, and then it has to stay that way. Let’s say that the lower number is always above zero and that everything’s been canceled.</p>
${o.pre[1]}
<p>A rule like that, which is always true for every object of the kind, is an <b>invariant</b>, the same word as for loops and for the same reason. How can you be sure that it always holds? Check three things. Every way to make one sets it up. Every operation keeps it. And nobody can get at the insides from outside.</p>
<p>It’s the third one that leaks. In the last two lines somebody has just reached in, and now there’s a fraction with a zero in the basement. In Python, <code>@dataclass(frozen=True)</code> locks that door. Giving out an inner list leaves a window open, as you saw with the red team.</p>
<p>Above the fields of each type of mine you’ll find two lines: what the rule is, and what the fields mean.</p>

<h3>6. The best rule is none</h3>
<p>A shopping cart has its items, and it has a total, so that one doesn’t have to add up all the time. What’s the rule?</p>
<p>The total is the sum of the items. And now every function that touches the cart has to keep that up: adding, removing, changing the number, applying a coupon, undoing the coupon. Somebody’s going to forget one. Then there’s a customer who pays for an item that he’s taken out.</p>
<p>You could write more tests. Or you leave the total away, and work it out when somebody asks. Then there’s no rule, and a rule that isn’t there can’t be broken.</p>
<p>You’ll meet this in databases, in web pages, in your renderer. Two places that say the same thing will sooner or later say different things. When you catch yourself writing “and don’t forget to also update …”, stop, and ask whether one of the two could go. Sometimes it can’t, because working it out each time would be too slow. Then you have a cache, and you should call it that, and treat it with suspicion.</p>

<h3>7. Everybody has his own shape</h3>
<p>Three weather services send you data, and each one in a different shape. One has the temperature in Celsius, one in Fahrenheit, one calls the city “loc”. If every part of your program knows about all three, a fourth one will cost you a week.</p>
${o.pre[2]}
<p>So decide on one shape of your own, and write a small function for each service that turns theirs into yours. They’re called <b>adapters</b>, like the thing you take along for the plug in your hotel room. From there on, nobody in your program knows that there’s more than one. A fourth service is one function and one line in the table.</p>
<p>And you get something for free. Write one more “service” that always gives back the same three lines. Now you can test all the rest without the internet.</p>

<h3>8. Kept only on paper</h3>
<p>So anything that keeps the deal may stand in for anything else. A compiler can help you check that the functions are there, with the right names. It can’t check whether they keep their promise.</p>
<p>Say there’s a list, and you need one that can’t be changed. You take the normal one, and make a new kind out of it that refuses <code>append</code>. All the names are there. Then you hand it to a function that was promised a list, and that wants to append something, as one may with a list. It crashes, in code that nobody has touched.</p>
<p>It’s the same question as with the three deals. The new one promises <i>less</i>, so it can’t stand in. People have been arguing about whether a square is a kind of rectangle for fifty years. Ask what was promised. If the deal for a rectangle says that you can change its width and the height stays as it is, then a square isn’t one, whatever your geometry teacher said.</p>

<h3>9. Deciding and doing</h3>
<p>Now to our bills. There’s a function that reads them from a database, decides who should get a reminder, and sends the mails. How would you test it? With a real database? With a real mailbox, and real customers?</p>
<p>Look at it more closely, and there are two quite different things in it. One is <i>deciding</i>. That’s where the rules are, where it’s easy to get something wrong, and where nothing has to happen. The other is <i>doing</i>. It’s boring, and it touches the world. So pull them apart.</p>
${run('Where does it get the date from, and why like that?', `
from datetime import date, timedelta

def reminders(bills, sent, today):
    """Whom to remind: unpaid, more than
    14 days late, not reminded yet."""
    late = today - timedelta(days=14)
    return [b['who'] for b in bills
            if not b['paid']
            and b['due'] < late
            and b['who'] not in sent]

bills = [
 {'who': 'Ann', 'due': date(2026, 5, 1),
  'paid': False},
 {'who': 'Bob', 'due': date(2026, 5, 1),
  'paid': True},
 {'who': 'Cem', 'due': date(2026, 5, 20),
  'paid': False}]
print(reminders(bills, set(),
                date(2026, 5, 25)))
`)}
<p>There’s no database in there, no mail, and it doesn’t even look at the clock. All of it comes in from outside. So a test is one line, and you can try the odd cases all evening. Exactly 14 days. A bill from February 29. Somebody who paid this morning. What’s left on the outside reads, calls this, and sends. There’s hardly anything in there that could be wrong.</p>
${box('Your function calls <code>random.random()</code>. How do you make it testable?', 'Hand the dice in from outside, as a parameter, for example <code>rng</code>. In the test you pass <code>random.Random(1)</code>, and it always rolls the same.')}

<h3>10. Twenty ifs</h3>
<p>An order is new, then it’s paid, then it’s sent. Or it gets canceled. In most programs, rules like “you can’t cancel once it’s been sent” are spread over twenty ifs in nine files. You met a better way in F1b: draw the states and the arrows. And then write the drawing into your program, as data.</p>
${o.pre[4]}
<p>It found something. There’s a state for orders that come back, and no arrow leads to it. Somebody forgot the one from “sent”. In the version with twenty ifs, a customer would have found that.</p>
<p>Because it’s only data, other programs can read it. One can look for states that nobody reaches, as here, with a search from F4. One can go through every pair of state and event in a test. And one can draw the picture for your README, and when the rules change, the picture changes with them. A diagram that somebody drew by hand is wrong after a month.</p>

<h3>11. Why did we do it like this?</h3>
<p>In two years somebody new will join, look at your project, and ask why on earth you’re using this database. And nobody will know. There was a meeting, there was a reason, and the person who knew it has left.</p>
<p>So write it down, on the day when you decide, on one page. What was the situation? What did we decide? What else did we look at? What’s it going to cost us? It’s called an <b>architecture decision record</b>, and it’s the cheapest thing in this module.</p>
<p>Always put in the simplest alternative, and say why it wasn’t enough, with a number. “A file would do up to about ten bills a second, and we expect two hundred.” If you can’t find the number, take the simplest one. That’s not a joke. Most of what makes programs hard to change was put in for a future that never came.</p>

<h3>12. Reading somebody else’s</h3>
<p>You’ll spend more of your life reading code than writing it, and a good part of that will be a colleague’s change that he wants you to look at. Here’s an order that works.</p>
<p>First, what’s it for? If you can’t tell, ask, before you read a single line. Then, is it right, also at the edges? What if two people do it at the same moment? What if it stops halfway? What could a stranger send? Will somebody understand it a year from now? Is there a test? And can we go back if it turns out to be bad?</p>
<p>When you’ve found something, say where, say what happens, and suggest something. “This is wrong” helps nobody. “If two people redeem the last coupon at once, both get it. Could the database do the check and the counting in one step?” does. And keep the things that must be changed apart from the ones that you’d have done differently, because nobody can do everything on a list of thirty. There’s a human being at the other end who’s probably a little nervous.</p>
<p>In the next exercise there’s a change with some real money in it.</p>
${more(`${a('https://web.mit.edu/6.005/www/sp16/', 'The readings of 6.005')} are free, with exercises. They’re where most of this module comes from.`)}

<h3>13. Saying it out loud</h3>
${ask('How do you recognize good code?', 'I can change it. I can understand one part without reading the others, because each has a clear promise. The rules are separate from files, network and clock, so I can test them quickly. Each fact is in one place only. Names say what’s meant. And it isn’t cleverer than it has to be. I’d judge it by a change that we’ll probably need, and see how many files that touches.', 'Show me something in your own code that you’d do differently today. (Have an example ready. Everybody asks this.)')}
${ask('When may you replace one implementation by another?', 'When the new one asks for no more and promises no less than the old one. Then nobody who relied on the old deal can notice. In practice I also think about what people rely on without being promised: an order, a speed, the text of an error message. I run the old tests against the new one, and for a while maybe both side by side, and compare.', 'Your API gets a new required field. Who breaks? How would you do it without breaking anyone?')}
${ask('What’s an invariant? Give me an example.', 'A rule that’s true for an object at all times, seen from outside. For a bank transfer: the sum of both accounts doesn’t change. For a fraction: the denominator is above zero. Everything that makes one has to set it up, everything that changes one has to keep it, and nothing from outside may get in between. I like to make it so that a wrong object can’t even be written down.', 'And if two threads use it at the same time? (Then it can be false for a moment in the middle, and nobody must look. That’s what a lock is for.)')}`,
project: { name: 'remindme', goal: 'A program that decides whom to remind of an unpaid bill, and whose rules can be tested without a database.', stages: [
 ['l6', 'money that can’t be wrong', '<p>Write a type for money and one for a bill. Money is a whole number of cents and a currency, and never a float, or you’ll be a cent off on the day when the tax office comes. Above the fields of each, write in one line which rule must always hold, and check it when the object is made.</p><p>Then try to break it from outside. What happens with euros plus dollars?</p>', ['Euros plus dollars gives an error and not a number.', 'I tried to get a wrong object from outside, and couldn’t.']],
 ['P4-2', 'the rules, and nothing else', '<p>Now the decision, as one function. Bills go in, and what’s been sent already, and today’s date. Out comes a list of messages. No file, no clock, no network.</p><p>Write the odd cases as a table with inputs and results: exactly 14 days, paid today, reminded twice already, a bill over nothing. You’ll find questions in there that you have to ask somebody, and that’s the point of doing it.</p>', ['All the rules are tested, and the tests take less than a second.', 'The file with the rules doesn’t import anything that touches the world.']],
 ['P4-3', 'the life of a bill', '<p>Open, reminded, reminded twice, paid, given up. Write it as data. Then let a small script turn the table into a picture for your README. There’s a little language called Mermaid that GitHub draws for you, and it takes only a few lines of text.</p>', ['Every pair of state and event is tested.', 'The picture in the README is made from the table.']],
 ['P4-4', 'the thin part outside', '<p>Now let it touch the world. Read the bills from SQLite. “Send” by writing a text file into a folder, so that nobody gets a real mail by accident. Keep this part so thin that there’s nothing in it to get wrong.</p><p>Then write one page: why is the program cut up like this, and what would have been simpler? And if that would have done as well, say so.</p>', ['I swapped the folder for something else and didn’t touch the rules.', 'The page names the simplest alternative.', 'It’s on GitHub, with the picture and the page.']]] },
tasks: {
'P4-1': { title: 'Three companies, one shape', task: 'Three companies tell you whether your message has arrived, each in its own way. Write a small function for each one that turns its report into yours. The rest of your program will never know that there are three.</p><p>Take one report from the first company, and write beside each of your fields where it comes from. <code>ts</code> is in seconds, and you want milliseconds. It’s always something like that, and it’s where the work is.',
  hints: ['For each company, a small table from its states to yours. What isn’t in the table is an error, not a guess.', 'Seconds, a text in ISO form, milliseconds. Which one’s yours?'],
  done: ['All checks pass.', 'I have a drawing with the three on one side, my shape in the middle, and whoever uses it on the other side.', 'I can say which files change for a fourth company, and which don’t.'] },
'P4-2': { title: 'The function that does everything', task: 'Here’s one that reads the bills, decides, and sends the mails, all in one go. Take the deciding out, so that you can test it without a database. Afterwards, everything has to work exactly as it did before. The checks run the old one and yours on the same data and compare.</p><p>Go through the old function with a pencil, and write R, D or W beside each line, for reads, decides and writes. All the lines with a D become your new function. Move them as they are first. Tidy up afterwards, with the checks at your back.',
  hints: ['<code>now</code> is a value, not a function.'],
  done: ['All checks pass.', 'I wrote five tests for the deciding part, and noted what each would have needed before.', 'I thought about the order in which the outside sends and makes its note, and what happens if it crashes between the two.'] },
'P4-3': { title: 'The life of a job', task: 'A job waits, runs, gets done, or fails. Write that down as a table and not as ifs. Then write a small function that can answer a question about it: where can I get to from here?</p><p>Draw the five states as circles, with arrows, before anything else. Then type in the drawing. <code>step(\'pending\', \'start\')</code> gives \'running\', and it’s nothing but a lookup.',
  hints: ['<code>TABLE[state]?.[event]</code>', 'The states are dots, the events are lines. You know how to find out what can be reached.'],
  done: ['All checks pass.', 'A small program prints my table as a picture, in any form.', 'I found two questions that a program can answer from a table and couldn’t from a <code>switch</code>.'] },
'P4-4': { title: 'Would you let this through?', task: 'A colleague wants you to look at his change. It’s about coupons in a shop, and there are some serious faults in it. A few of them cost money. Find them, and tell him in a way that he’s glad you looked.</p><p>Read it once without writing anything. Then go through it again and ask only one question at each line: what if two people do this at the same moment?', teach: `<pre>PR #412: Add coupon redemption

app.post("/coupons/redeem",
  async (req, res) =&gt; {
  const code = req.body.code;
  const rows = await db.query(
    "SELECT * FROM coupons " +
    "WHERE code = '" + code + "'");
  const c = rows[0];
  if (c.uses &lt; c.max_uses) {
    await db.query(
      "UPDATE coupons SET uses = " +
      (c.uses + 1) +
      " WHERE id = " + c.id);
    await applyDiscount(
      req.user, c.percent);
    res.send("ok");
  }
});

-- migration 0042
ALTER TABLE coupons
  DROP COLUMN legacy_amount;
ALTER TABLE coupons
  RENAME COLUMN pct TO percent;</pre>`,
  hints: ['What does the query turn into, if the code is <code>x\' OR \'1\'=\'1</code>?', 'Two people redeem the last coupon in the same millisecond. Write the steps below each other.', 'During a release, the old program and the new one run at the same time. Which column does the old one read?'],
  done: ['I wrote my review before I opened the list.', 'For each thing I missed, I know which question would have led me to it.'] }
}
});
}
}
