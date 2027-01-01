// E1 and E2 as books (CP-0055). See book1.js.
{
const { run, runjs, more, a, ask, OLD, box, c, tab } = window.BOOKKIT;
{
const o = OLD('E1');
BOOK('E1', {
why: `You’re going to write a program that can’t lose anything. You can kill it in the middle of a sentence, you can pull the plug on it, and afterwards everything that it has confirmed is still there. Under each of the big databases there’s a part that does just that, and nothing else. It keeps keys and values, finds them again, and survives. It’s called a <b>storage engine</b>. The one that you’re building here is of the kind that’s in LevelDB, RocksDB and Cassandra, and it has one strange habit: it never changes a file. You’ll see how far one gets with that. The file format follows LevelDB’s own description.`,
order: '1 2 3 4 5 E1-1 6 7 E1-2 8 9 E1-3 10 11 E1-4 12 13 E1-5 E1-6 14 v',
lesson: `
<h3>1. Twenty lines that remember</h3>
<p>A dictionary in Python is a wonderful store, until you close the program. So write down every change, at the end of a file. And when the program starts, read the file from the top and do it all again.</p>
${run('The last line is cut off, as if the power had gone. What’s lost?', `
import json
log = []
def put(k, v):
    log.append(json.dumps([k, v]))

def load(lines):
    d = {}
    for line in lines:
        try:
            k, v = json.loads(line)
        except ValueError:
            break
        d[k] = v
    return d

put('a', 1)
put('b', 2)
put('a', 3)
print(load(log))
log[-1] = log[-1][:4]     # power cut
print(load(log))
`)}
<p>Only the last change, and that one hadn’t been finished. The rest is fine. And writing at the end of a file is about the quickest thing that a disk can do. There are real products that are hardly more than this.</p>
<p>So what’s wrong with it? All the keys have to fit into memory. And try asking it for all the orders from March. A dictionary has no idea what comes after what, so you’d have to look at every one.</p>

<h3>2. What if it were sorted?</h3>
<p>If the file were sorted, March would be in one piece. And you wouldn’t need every key in memory any more. Cut the file into blocks of 4 KB, and only remember the last key of each. For a file of 2 MB, that’s 512 keys. When you look for something, those tell you which block it has to be in, and you read that one.</p>
${o.pre[0]}
<p>One block, each time, even for the word that isn’t there. But now try to <i>add</i> a word in the middle. Everything after it would have to move. Databases with pages leave gaps for that.</p>
<p>And here somebody had a wild idea. What if we just never changed a file? Write new things to the log, to be safe, and into memory. When the memory’s full, sort it, and write it out as a new file, all at once. Now the log can go. And from time to time, take a few of those files and merge them into one.</p>
<p>It’s called an <b>LSM tree</b>. All the writing is in long straight lines, and disks love that. The bill comes later: the same key can be in several of those files. Everything from here on is about paying that bill without going broke.</p>
${box('You’re looking for a key. In which order do you go through the memory and the files?', 'The newest first. Memory, then the last file, then the one before. The first hit is the right one.')}

<h3>3. How do you delete something if you can’t change anything?</h3>
<p>You write it down. “Lamp, deleted.” It’s called a <b>tombstone</b>. Whoever’s looking for the lamp finds the tombstone first, and knows that he can stop.</p>
<p>And so that there’s never any doubt about what’s newer, each write gets a number, one more than the last. Within a file it’s sorted by key, and for the same key the newest comes first.</p>
${o.pre[1]}
<p>Look at the second line. Somebody remembered the number 4, ignored everything above it, and saw the store exactly as it was back then, while others went on writing. Nobody had to wait and nobody had to copy anything. That’s called a <b>snapshot</b>, and you got it for nothing. It’s how you make a backup of a shop that’s open.</p>
${box('To the user, “deleted” and “never heard of it” look the same. Why must the store tell them apart?', 'At “deleted” the search has to stop. At “never heard of it” it has to go on in the older files, where the lamp may still be.')}

<h3>4. Why the most important part is at the end</h3>
<p>Here’s what’s in one of those files, which we’ll call a table:</p>
${o.tab[0]}
<p>You’d expect the index at the front, as in a book. But you’re writing from front to back, and you only know where everything is when you’re done. So the reader begins at the back: the footer, which always has the same length, then the index, then the filter. Three reads, and then he keeps those in memory.</p>
<p>A table may lie on a disk for years, and sometimes a bit falls over. Nobody tells you. So each block gets a small number that’s computed from its contents, a <b>checksum</b>, and it’s checked every time the block’s read. An error’s unpleasant. A wrong balance is worse.</p>

<h3>5. user:1001, user:1002, user:1003</h3>
<p>In a sorted file, neighbors look alike. So don’t write what they have in common. Write how many letters are the same as before, and then only the rest.</p>
${o.pre[2]}
<p>But now you can’t jump into the middle. To read the fourth you need the third, and for that the second. So every 16th key is written out in full, and at the end of the block it says where those are. Look among them by halving, as always, and from there it’s 16 steps at most.</p>
<p>Lengths and other small numbers are written with seven bits to a byte, and the top bit says whether there’s more to come. 300 becomes <code>ac 02</code>. It’s a small trick and you’ll meet it all over the place.</p>

<h3>6. A friend who says “certainly not”</h3>
<p>Which question is the most expensive? The one about a key that <i>isn’t there</i>. “Is this name still free?” It could be in any of the tables, so you have to look into all of them, and all for nothing.</p>
<p>There’s a lovely little thing for that, and it’s called a <b>Bloom filter</b>. Take a row of bits, all 0. For each key that you put in, work out a few places from its hash, and set those to 1. Now somebody asks for a key. Look at its places. If one of them is 0, that key was never here. If all of them are 1, it may have been, or some others happened to set them.</p>
${o.pre[3]}
<p>So with ten bits for each key, no matter how long the keys are, one stranger in a hundred gets past. The others are turned away without touching the disk. There’s a formula for it, (1 − e<sup>−kn/m</sup>)<sup>k</sup>, and it comes to 0.84% here, with n keys, m bits and k places. The best k is about 0.69 times the bits per key.</p>
${box('Can you take a key out again, by setting its bits back to 0?', 'No. Other keys may be using the same bits, and then it would say “certainly not” about something that’s there. In a table that never changes, luckily nobody needs to.')}

<h3>7. What may be thrown away?</h3>
<p>You’ve merged sorted lists before. Take the smallest of the first ones, and go on. You only need one entry of each in memory, so the tables can be as big as they like.</p>
<p>The thinking is in what you leave out. Look at all the versions of one key, newest first. The newest stays. An older one stays if there’s a snapshot that can still see it. The rest can go. If there are versions 9, 6 and 2, and somebody’s holding a snapshot with the number 7, then 9 stays, 6 stays because he sees it, and 2 goes.</p>
<p>And the tombstones? They’re only in the way, aren’t they? The lamp’s gone, so why keep a note about it?</p>
${o.pre[4]}
<p>The lamp’s back. Somebody deleted his data, and three weeks later it’s there again. There was an older table that hadn’t been part of this merge, and the lamp was still in it, and the only thing that had kept it quiet was the note that you’ve just thrown away.</p>
<p>So a tombstone may only go if no older table outside of the merge can have that key. It’s the most dangerous mistake in this module, because it only shows after certain merges, and then it looks like a ghost.</p>

<h3>8. A list, and a very careful order</h3>
<p>The store has to know which tables count right now. That’s a list, in a small file. A merge takes three old ones out and puts two new ones in. If the power goes in the middle of that, the list has to be the old one or the new one. You know how to do that, from your Git: write the new list into another file, and rename it.</p>
<p>And everything around it has to happen in the right order. Write the new tables and call <code>fsync</code>, which waits until they’re really on the disk. Do the same for the folder, because a file whose name got lost is hard to find. Then the new list. And only when that’s safe, delete the old tables.</p>
${o.pre[5]}
<p>Go through it with your finger, and pull the plug after each step. In the right order, the worst that can happen is that a few files are lying around that nobody needs. In the wrong one, you’ve deleted the only copy.</p>

<h3>9. It was there, until it wasn’t</h3>
<p>Why not leave out <code>fsync</code>? It’s terribly slow. Try it: a thousand small writes with it, and a thousand without. And everything works perfectly without it.</p>
<p>Yes, until the first power cut. When you write to a file, the operating system says “done” and keeps it in memory for a while, and then it writes things out in whatever order it likes. So you may find the list on the disk, and the tables that it mentions not. That’s what you’re paying for with <code>fsync</code>. You’re not buying speed, you’re buying an order.</p>
<p>And one more thing. Somebody began a long search before the merge, and he’s still going through the old tables when you delete them. So he holds on to the list that he started with, and a table’s only deleted when nobody has a list with its name on it any more.</p>
<p>In the next exercise the checker has a disk in memory that can fail after any step. What was synced stays. Of the rest it keeps some of it, sometimes with a bit turned over. It’s a disaster as a function, and you can call it a thousand times in a second. That’s a better test than any plug.</p>

<h3>10. You can’t have all three</h3>
<p>Up to now there was one right way. Here you get to choose. When do you merge, and which tables?</p>
<p>One way is to keep things tidy. The tables are in levels, and within a level none of them overlap. So a reader has one place to look on each level. But when a table moves down it meets about ten others there, and all of those have to be written again. That’s called <b>leveled</b>.</p>
<p>The other way is to let it pile up. Wait until there are four groups, and then merge those into one. What’s already down there isn’t touched. Each byte is written about once per level. But there are more places to look, and the old versions stay around for longer. That’s <b>tiered</b>. We measured both with our own solution, in the same test:</p>
${o.tab[2]}
<p>You write less, or you take less space and look in fewer places. There’s a paper from Facebook, from 2016, that says you can’t bring down all three at once. They chose space, because disks were what they were paying for.</p>
${box('Sensors that write all day and that hardly anybody reads. And the articles of a shop. Which policy for which?', 'Tiered for the sensors, because writing’s what costs there. Leveled for the articles: they’re read all the time and they rarely change.')}

<h3>11. Was it worth it?</h3>
<p>And the filters? We counted how many blocks are read for one question:</p>
${o.tab[1]}
<p>For a key that isn’t there, five blocks without the filter, and with it, one block in twenty questions. For a few bits per key. If you ask for a <i>range</i>, though, all from March, the filter can’t help you at all. It only knows single keys.</p>
<p>And there’s a case where you’re just lucky. If your keys come in order, like times, the new tables don’t overlap with anything. Then they can move down a level as they are, and nobody has to write them again.</p>

<h3>12. Three surprises</h3>
<p>The disk’s full, so you delete half of your data. And the disk gets fuller. Of course it does. Each deletion <i>writes</i> something. The space only comes back when the tombstone meets the lamp.</p>
<p>The second one surprised us. We took eight snapshots of a small store, let go of them, and wrote 12,000 more entries to the same 800 keys. The tables still had 7.7 times the size of what was valid. The new entries had been merged with each other, on the upper levels, and those never got full. So nothing was ever pushed down to where the old stuff was lying. Once new keys came in from all over, it went away.</p>
<p>And the third. Most writes take no time at all. But every now and then one of them sets off a merge, and has to wait for it. On average your store is fast. One write in a thousand takes 200 ms. If a page does fifty writes, one page in twenty is slow. So never look only at the average. Print the slowest one in a thousand, too.</p>

<h3>13. Which one’s better?</h3>
<p>Nearly every database has one of the two under it, the tree with pages or the one that you’ve just built:</p>
${o.tab[3]}
<p>“Lots of writing, take the LSM tree. Lots of reading, take the B-tree.” You’ll hear that, and it’s true often enough to be useful. But it’s a tendency. Measure it with your own data. You can now. All the numbers on these pages came from a small store with tables of 4 KB, and yours will be different.</p>
<p>If you want to break things in the meantime: drop all the tombstones in your solution and see how long it takes until the checker finds a ghost. Give the filter two bits per key and not ten. And work out how big a filter for ten million keys has to be. Would it fit on your phone?</p>
${more(`${a('https://github.com/google/leveldb/blob/main/doc/impl.md', 'How LevelDB is built')}, by the people who built it. It’s four pages, and you’ll understand all of them.`)}

<h3>14. Saying it out loud</h3>
${ask('How does an LSM tree work?', 'A write goes to a log on disk and into a sorted table in memory. When that’s full it’s written out as a new sorted file, and the log can go. Files are never changed. In the background, several are merged into new ones, and old versions and tombstones drop out. A read looks in memory first and then from the newest file to the oldest, and a Bloom filter in each file lets it skip nearly all of them. Writing is cheap, and the price is paid later, in merges and in extra space.', 'When may a tombstone be dropped? What happens if it’s dropped too early?')}
${ask('What is a Bloom filter, and what is it not good for?', 'A row of bits that answers “certainly not” or “maybe”. Each key sets a few bits at places taken from its hash. If one of the places is 0, the key was never added. With ten bits per key, about one in a hundred strangers gets through. It can’t list what’s in it, it can’t delete, and it’s no help with ranges.', 'You’ve got twice as many keys as you planned for. What happens to it?')}
${ask('How do you make sure that data survives a power failure?', 'I write the change to a log and call fsync before I say that it’s done. For files that I replace, I write a new one, sync it, rename it over the old one, and sync the folder. I only delete the old data when the new is safely there. And I test it with a simulated disk that can fail after every step, since kill -9 leaves the operating system alive and so doesn’t show what fsync is for.', 'fsync on every write is slow. What can you do? (Several writers share one.) What do you give up if you only sync once a second?')}`,
project: { name: 'keepdb', goal: 'A key-value store that keeps your data, even if you pull the plug.', stages: [
 ['l1', 'with a real file', '<p>Turn those twenty lines into a program that uses a real file. After each change, <code>flush</code> and <code>os.fsync</code>.</p><p>Then count. How many changes a second with <code>fsync</code>, and how many without? Guess first, and write the guess down.</p>', ['I closed it and started it again, and everything was there.', 'I have both speeds.']],
 ['E1-3', 'two hundred murders', '<p>Give your store from the lab a command line: <code>put</code>, <code>get</code>, <code>delete</code>, <code>scan</code>. Then write a second program that torments it. It starts the store, lets it write, kills it at a random moment with <code>kill -9</code>, starts it again, and looks. Whatever was confirmed has to be there. Two hundred times.</p><p>And when it passes, build in a mistake on purpose. If your tormentor doesn’t find it, he’s no good.</p>', ['200 kills, and nothing that was confirmed is lost.', 'The tormentor found the mistake that I’d put in.']],
 ['E1-4', 'a million', '<p>Write a million small entries in random order, and then read ten thousand of them. Do it with both of your policies. How long did it take, how big are the files, and how many bytes went to the disk for each byte of yours?</p><p>Then do the same with SQLite. Don’t be sad.</p>', ['I have a table with both policies and SQLite.', 'I can say what each of them is good for.']],
 ['E1-6', 'on GitHub', '<p>The README has a drawing of what happens to one <code>put</code>, from the keyboard to the disk, and your table, and the two hundred murders. And be honest about one thing: in your test the operating system stayed alive. So what could a real power cut still destroy that <code>kill -9</code> can’t show?</p>', ['README and tests are on GitHub, with one commit for each stage.', 'I explained out loud why databases write to a log first.']]] },
tasks: {
'E1-1': { title: 'The store, part 1: a table', task: 'First the file. Sorted, in blocks, with a small list at the end that says where to look.</p><p>On paper: six pairs, in blocks of two. Which key do you note down for each block, so that you can find the right one later? Draw it. Then write it, and work upward from the small things. The numbers with seven bits, then one entry, then a block. The checker shows an example that you can compare with.',
  hints: ['<code>find</code> halves the list at the end of the block. What do you know about the entries at those places that you don’t know about the others?', 'For a damaged file: before you use any length that you’ve read, what could you compare it with?'],
  done: ['6 of 6 for part 1.', 'I wrote out the bytes of a block with three entries by hand, before I ran anything.'] },
'E1-2': { title: 'The store, part 2: merging', task: 'Several sorted files become one. If a key’s in more than one of them, the newest counts. And if it’s been deleted, it may disappear, but not always.</p><p>Make up two small files on paper, and put “lamp: deleted” into one of them. May you leave it out? Find the example in which it goes wrong. When you have that, you have the exercise.',
  hints: ['The standard library can merge sorted things lazily. What do you have to tell it about the order?', 'Take one key at a time. How do you know that you’ve got all of its versions?', 'For a version, the next newer one and a list of snapshots: write down when somebody can see it.'],
  done: ['5 of 5 for part 2.', 'I did the merge from the example on paper, with the snapshot 40 instead of 30.'] },
'E1-3': { title: 'The store, part 3: pull the plug', task: 'Now it becomes a real store, and the checker pulls the plug at every step.</p><p>Before you write anything, put down the steps of a single <code>put</code> on paper. After each one ask yourself: power’s gone, what’s left? If that list is right the code’s short. If it isn’t, the code will be long, and wrong.',
  hints: ['First get it to agree with a dictionary, without any crash. Then one rule about crashes after the other.', 'What makes the <i>name</i> of a new file safe? Where do you need that?', 'A scan has to remember everything that it’ll read from: the memory, the tables and a number.', 'How does the store find out that nobody’s using an old list any more? You could count, or look at <code>weakref</code>.'],
  done: ['7 of 7 for part 3.', 'I have a list of what happens when the memory’s full, and for each step what’s on the disk if the power goes there.'] },
'E1-4': { title: 'The store, part 4: two ways to tidy up', task: 'Merge often, and reading’s quick and writing’s expensive. Merge rarely, and it’s the other way round. You build both and measure what they cost.</p><p>Try it with pencil strokes first. Eight small files. Once, always merge two of the same size. Once, always merge the new one into the big one. Count how often each entry gets written.',
  hints: ['Print <code>levels()</code> after every hundred writes, and watch.', 'Which tables overlap with a range from a to b? One comparison at each end will do.', 'When can a table move down just as it is?', 'If a tombstone never goes away: what does your function <code>below</code> say on the last level?'],
  done: ['7 of 7 for part 4, and part 3 still passes.', 'I have a table with my own numbers for what’s written and how much space it takes, for both ways.'] },
'E1-5': { title: 'With a pencil', task: 'Eight questions about sizes and costs.</p><p>To warm up: with seven bits to a byte, 100 needs seven bits, so one byte. And 200 needs eight, so two.',
  hints: ['For the space that’s needed during a merge: when are the old tables deleted?'],
  done: ['8 of 8, and a line of explanation for each one that I’d missed.'] },
'E1-6': { title: 'Sensors, jobs and a shop', task: 'Three systems. Five thousand sensors, each of them sending one value a second, kept for a year. A queue of jobs, each written once, read once and deleted. And the stock of a shop, which is read far more often than it changes. Choose the keys and the merge policy for each, and say what would change your mind. One page for all three.</p><p>Start with the sensors, and work out how many values that is in a year. It’s a good number to have said out loud once.',
  hints: ['What does each of them do most: write, read one key, or read a range?', 'Which keys end up next to each other? Is that what the questions need?'],
  done: ['I wrote it before I looked at the list, and marked it afterwards.'] }
}
});
}

{
const o = OLD('E2');
BOOK('E2', {
why: `A program writes a file. Next year a newer version of it has to read that file. And tonight, while you’re updating ten servers one after the other, old ones and new ones will be sending each other messages for an hour. How do you write things down so that nobody falls over? You’ll learn two answers from people who had to get it right, Protocol Buffers from Google, and Avro. And then you’ll take a table and lay it on its side. It sounds silly, and it makes some questions a hundred times cheaper. In the end you’ve got a tool of your own that packs a table and answers questions about it. The lab builds all three formats from their specifications.`,
order: '1 2 3 4 5 E2-1 6 7 E2-2 8 9 E2-3 10 11 E2-4 12 E2-5 E2-6 13 v',
lesson: `
<h3>1. A message from the future</h3>
<p>Your app sends orders to a server: <code>{"id": 7, "city": "Rome"}</code>. Now you add the price. You have ten servers, and you update them one by one. In that hour, two things happen.</p>
<p>A new server gets an old order, and there’s no price in it. All right, it’s a new program, and you can write it so that it copes. But then an old server gets a new order, with something in it that it’s never heard of. It’s a message from the future. And you can’t change that program any more, because it’s already running.</p>
<p>The first kind’s called <b>backward compatible</b>, and the second, the hard one, <b>forward compatible</b>. The old program has to be ready for things that nobody had thought of when it was written.</p>
<p>JSON does that quite well. Every field has its name beside it, and if you don’t know a name you ignore it. But look at the price. We wrote 100,000 orders with an id, a city, a short note and a price:</p>
${o.tab[0]}
<p>The word “city” is in there a hundred thousand times. Don’t look down on the last line, by the way. You’ll see what it can do.</p>

<h3>2. Numbers instead of names</h3>
<p>So don’t write the name. Agree on a number. With Protocol Buffers you write a description first, and both sides have it:</p>
${o.pre[0]}
<p>Those aren’t values. 2 is the short name of the city. In the data there’s only the 2. Here’s what that saves:</p>
${run('How many bytes does each way need?', `
import json
def varint(n):
    out = b''
    while n > 127:
        out += bytes([n % 128 + 128])
        n //= 128
    return out + bytes([n])

row = {'id': 1500, 'age': 41, 'n': 7}
print(len(json.dumps(row)), 'as JSON')
small = b''
for number, v in enumerate(
        row.values(), 1):
    small += varint(number * 8)
    small += varint(v)
print(len(small), small.hex(' '))
`)}
<p>Seven bytes. But why did I multiply the number by 8?</p>

<h3>3. Knowing where it ends</h3>
<p>Imagine you’re the old program. You’re reading along, and there’s a field with the number 3. You’ve never heard of it. What do you need to know, to get on with your life?</p>
<p>Only where it ends. So in front of every value there’s one small number, the <b>tag</b>, with two things in it: which field this is, and how to find the end of it. There are four ways to find the end:</p>
${o.tab[1]}
<p>The field number times 8, plus that. Field 2, a text: 2 · 8 + 2 = 18. And now look at the old program when it meets field 3:</p>
${o.pre[1]}
<p>It steps over it and goes on. That’s all. Three bits in front of each value, and a program from ten years ago can read a message from tomorrow.</p>
<p>There’s a trap with negative numbers. −1 has all of its 64 bits set, and in groups of seven that’s ten bytes. So there’s another type for those, and it counts in a zigzag: 0, −1, 1, −2, 2 become 0, 1, 2, 3, 4.</p>
${box('What does the byte <code>1d</code> say, where a tag should be?', '1d is 29. Divide by 8: 3, and 5 left over. So it’s field 3, and four bytes follow.')}

<h3>4. Why are some orders free?</h3>
<p>An old server gets a new order. It corrects the city and saves it. What about the price, which it doesn’t know?</p>
<p>If it writes what it knows, the price is gone. Nobody’s deleted it. There was no error. A few days later somebody wonders why some of the orders are free, and it’ll take him a week to find out.</p>
<p>So a careful program keeps the bytes that it didn’t understand, and writes them out again. Protocol Buffers does that for you. You can still lose them, if you turn the message into JSON and back, or copy it field by field into a new one.</p>
<p>It’s a good rule for everything that you’ll ever write. If your program reads a settings file, changes one thing and saves it, then leave alone what you don’t know. Otherwise last year’s version will delete the settings of this year’s.</p>

<h3>5. It doesn’t crash, and that’s the trouble</h3>
<p>Which changes are allowed, then? You can work it out each time. What’s in the bytes, and what will each side make of it?</p>
${o.tab[2]}
<p>Look at what happens if somebody cleans up, and uses an old number again:</p>
${o.pre[2]}
<p>Twenty percent off turned into a price of twenty cents. And there was no error. That’s what all the dangerous changes have in common: nothing breaks. It just goes on, with wrong numbers. So when you remove a field, write <code>reserved 3;</code> in its place, and nobody can ever use the 3 again.</p>
${box('“Status” was yes or no. Now you need three values. What’s the safest way?', 'A new field with a new number. For a while, write both, and let new programs read the new one if it’s there. It’s the five steps for renaming a column, in another place.')}

<h3>6. Or no names at all</h3>
<p>The people who made Avro asked a cheeky question. Why write numbers? If I know exactly how it was written, I only need the values, one after the other.</p>
<p>That’s why it was the smallest in the table. And it’s also why, without the description, you can’t read a single byte. So there are always two descriptions. The writer’s, which says how it was written, and the reader’s, which says what your program would like to have. And they’re compared by name:</p>
${o.pre[3]}
<p>The note was only in the writer’s, so it’s read and thrown away. You have to read it, or you wouldn’t know where it ends. The price was only in the reader’s, so he gets the default. And in the second line there was no city, and no default for it, so that’s an error.</p>
<p>That’s the one thing to remember when you use this: always give a new field a default. If you don’t, every old file you have becomes unreadable on that day.</p>
<p>Where does the reader get the writer’s description from? In a file, it’s at the top, once, for a million records. That costs nothing. For single messages flying around between programs, the numbers are simpler.</p>

<h3>7. Tuesday morning</h3>
<p>If you’ve got both descriptions in front of you, you can find out <i>beforehand</i> whether everything that one could ever write can be read by the other. You don’t need any data. You’ll write that function in the lab. Put it among your tests, and the mistake is found on Tuesday morning by you, and not on Friday evening by your customers.</p>
<p>It has to think of everything that’s possible. If the writer says “a number, or nothing”, and the reader wants a number, then the answer’s no. Even if there’s a number in 99 out of 100.</p>
<p>And here’s a story from the specification. A field may have several types, and it says: take the first one in the reader’s list that fits. Say the list is “double or int”, and a 5 was written as an int. An int fits into a double, and double comes first. So the 5 comes back as 5.0, although both sides had exactly the same description. Avro’s own program for Java does it differently, and there’s a comment in it which admits that this is against the specification, but that by now people rely on it. That’s how it goes. Once somebody’s relying on your mistake, it’s a feature.</p>

<h3>8. The table on its side</h3>
<p>Up to now, what belongs together was kept together. Id, city, note, price, and then the next one. That’s right, if you want one order. But the boss wants to know the average price. You need one column, and you’re reading all four.</p>
<p>So turn it on its side. All the ids first, then all the cities, then all the notes, then all the prices.</p>
${o.pre[4]}
<p>In our table with 100,000 orders it looked like this. In Avro, each of the first two questions would have read all 4.4 MB.</p>
${o.tab[3]}
<p>The cities are less than one percent! I’ll get to that. But look at the last line too. If you want <i>one</i> order, you have to read a piece of every column. Fifty thousand bytes, for forty-five. So the website wants its rows and the boss wants his columns, and that’s why a lot of companies keep the same data twice, and copy it across at night.</p>

<h3>9. Two thousand times Rome</h3>
<p>In a column, everything’s alike, and things that are alike can be written down in a shorter way. There are three tricks and they go on top of each other.</p>
<p>First, write each different value once, and then for each row only its number. With four cities, that’s the numbers 0 to 3. Second, 0 to 3 needs two bits, so four of them go into one byte. And third, if the same number comes five hundred times in a row, write “five hundred times 2”.</p>
${o.pre[5]}
<p>Look at the last line. The whole column, ten thousand cities, is four pairs. All I did was <i>sort</i> it. So before you reach for any clever compression, think about the order of your rows.</p>
<p>Missing values get a list of their own, a 0 or a 1 for each row, written in the same way. So a column that’s nearly always empty costs nearly nothing. And for notes, where no two are the same, the first trick makes it longer. Then don’t use it, and say so at the beginning.</p>
${box('A column has 300 different values. How many bits for each row?', 'Nine. Eight bits give you 256, and that’s not enough.')}

<h3>10. Not even looking</h3>
<p>If really all the ids came first, you couldn’t write anything until you’d seen the last row. So the rows are cut into groups of, say, ten thousand, and within each group it’s by column. At the end of the file there’s a description: where each piece begins, and what its smallest and its largest value are.</p>
<p>Those two numbers are worth gold. You’re asking for prices over 500. The largest price in this group is 400. So you don’t even look.</p>
${o.pre[6]}
<p>It’s the same question and the same rows, and it read one group, or all hundred of them. In our file that was 16,014 bytes or 1,601,400. That’s a factor of a hundred, and all it took was sorting, again.</p>

<h3>11. Lamps</h3>
<p>The largest value in a group might be a very long text. You don’t want to keep all of it. Can you keep only the first four letters?</p>
<p>For the smallest value, yes. The beginning of a word is never larger than the word. But for the largest? Say it’s “lamps”, and you write down “lamp”. Somebody asks for “lamps”. That’s larger than “lamp”, so you skip the group, and it was in there.</p>
<p>So make the last letter one larger: “lamq”. That’s more than anything that starts with “lamp”. It’s not exact, and it doesn’t have to be. A bound may be loose. It mustn’t ever be wrong. (If the last byte’s already 255 you can’t make it larger. Drop it and take the one before.)</p>
<p>And read the columns from the condition first. If nothing in the group fits, you don’t need the others. That’s one <code>if</code>, and it saves more than any clever code.</p>

<h3>12. Rows or columns?</h3>
${o.tab[4]}
<p>Many systems do both. New things are written down by rows, quickly, in a log. Later, in the background, they’re turned into columns, group by group. Write now, tidy up later. You’ve built that already, one module ago, and you’ll keep meeting it.</p>
<p>How do we know that the lab is right? Part 1 is tested with the examples from Google’s documentation. We also sent 1,500 random messages through our own solution and through Google’s library for Python, and got the same bytes. For some 54,000 pairs of Avro descriptions it agreed with a library called fastavro, with one known exception, and you’ve just read about that one.</p>
<p>Your file with columns isn’t a real Parquet file. It has the same ideas in it, but no compression, and no tables inside of tables.</p>
${more(`${a('https://protobuf.dev/programming-guides/encoding/', 'Protocol Buffers: encoding')}, ${a('https://avro.apache.org/docs/', 'Avro')} and ${a('https://parquet.apache.org/docs/', 'Parquet')}. They’re all readable now.`)}

<h3>13. Saying it out loud</h3>
${ask('How do you change a message format while old and new services are running?', 'I only add fields, with new numbers and with defaults, and I never use an old number again. Old programs step over what they don’t know, and new ones cope when it’s missing. If a meaning has to change, I add a new field, write both for a while, move the readers over, and then stop writing the old one. And a test compares the new description with all those still in use, in both directions.', 'How do you know that nobody’s reading the old field any more? What about phones with an app from last year?')}
${ask('JSON or Protocol Buffers?', 'JSON at the edges, where people read it and browsers talk to me. It carries its names with it and any tool can open it. Protocol Buffers between my own services, when there’s a lot of traffic: about half the size in our test, quicker to read, and there’s a description that both sides have to agree on. What it costs is that I can’t read it with my eyes, and everybody needs the description.', 'And for a file with a hundred million records that you only want statistics from?')}
${ask('Why are analytical databases organized by column?', 'They ask about a few columns of a great many rows. Stored by column, only those have to be read. The values in a column are alike, so a dictionary, packing and runs make them much smaller. And with the smallest and largest value for each group, whole groups can be skipped. Reading or changing a single row is expensive, though, so that’s not what you’d put behind a website.', 'How would you choose the order of the rows?')}`,
project: { name: 'packrow', goal: 'A tool that turns a CSV table into a small file, and answers questions from it.', stages: [
 ['l2', 'a table that you care about', '<p>Find a CSV file with at least ten thousand rows that you’re actually curious about. Most cities have a page with open data. Trees, parking tickets, noise complaints.</p><p>How large is it as CSV? As JSON? As JSON, squeezed with gzip? And decode those seven bytes from the page before by hand, for practice.</p>', ['I can decode the seven bytes by hand.', 'I have the three sizes for my table.']],
 ['E2-3', 'each column its own way', '<p>Write a short program that looks at each column and decides. Few different values? Long runs? Small numbers? Store each one in the way that suits it, and print a table: the column, the way, the size before and after.</p>', ['Every column can be read back exactly.', 'I can explain the best one and the worst one.']],
 ['E2-4', 'ask it something', '<p>Now make it a command:</p><pre>packrow pack data.csv data.pr\npackrow ask data.pr "age &gt; 60" --count</pre><p>It prints the answer, and how many bytes it had to read for it. Ask the CSV the same, and compare the times. Then sort the rows by something else, and ask again.</p>', ['Three questions have the same answers as on the CSV.', 'For one of them, less than a fifth of the file was read.']],
 ['E2-6', 'version two', '<p>Put it on GitHub, with your table of sizes and a link to the data, so that others can check it. And then do what the whole module was about: change your format. Add something to it, in a second version. All the old files must still open, and there’s a test that proves it.</p>', ['A file from version one opens in version two, and there’s a test.', 'I explained out loud when columns are better than rows, and when they aren’t.']]] },
tasks: {
'E2-1': { title: 'Formats, part 1: numbers for names', task: 'Write a message as bytes, so that an old program can still read a newer one.</p><p>Here’s field 1 with the value 150: <code>08 96 01</code>. Take it apart with a pencil. Where’s the field, where’s the way to find its end, and how does 96 01 turn into 150? Then write the function for one field.',
  hints: ['First write a function that finds the end of a field when it only knows its type. Everything unknown needs just that.', 'A list of numbers can come in two forms. How do you recognize the packed one?', 'To merge two messages, go through the second one, and ask for each field what kind it is.'],
  done: ['5 of 5 for part 1.', 'I wrote out the bytes of a message with a number, a text and another message inside, by hand.'] },
'E2-2': { title: 'Formats, part 2: two descriptions', task: 'The writer has the old form and the reader has the new one. You translate. Fill in what’s missing, and throw away what nobody wants.</p><p>On paper: the old one is {name}, and the new one is {name, city = “unknown”}. What comes out for {name: “Ana”}? And what happens in the other direction?',
  hints: ['One recursive function takes both descriptions and a place in the bytes. What does it give back?', 'For a field that nobody wants, the same function can read it and throw it away. What do you pass in as the reader’s description?', '<code>can_read</code> has the same cases as <code>read</code>. Where the one looks at the value, the other has to look at all the possible ones.'],
  done: ['4 of 4 for part 2.', 'I wrote down five changes, and my verdict for each direction, before the program gave its own.'] },
'E2-3': { title: 'Formats, part 3: one column', task: 'Pack a column. “37 times red”, and not 37 words. And note where there’s nothing.</p><p>By hand first: red red red blue. That’s a list with two words, then 0 0 0 1, and then “three times 0, once 1”.',
  hints: ['Put eight numbers into one big one by shifting, and turn that into bytes.', 'Go through in stretches of equal numbers. How many of a stretch does the group that’s still open need?', 'How many bits do you need for a list with one single word in it?'],
  done: ['4 of 4 for part 3.', 'I worked out the bytes for <code>5 5 5 5 5 5 5 5 5 5 1 2</code>, at 3 bits each, by hand, and then compared.'] },
'E2-4': { title: 'Formats, part 4: questions', task: 'A whole table in one file, column by column. And when somebody asks only about 2026, your reader skips everything that can’t have any 2026 in it.</p><p>Write down three groups with their smallest and largest year. Which ones do you have to read for “= 2026”? For “&gt; 2025”? For “not 2026”? Careful with that last one.',
  hints: ['You have to find the description at the end without knowing how long it is. What could be in the very last bytes?', 'For each operator, write down when a group may be left out.', 'What’s the upper bound if a text begins with 16 bytes of 255?', 'Once you’ve read a column for a group, keep it until you’re done with that group.'],
  done: ['4 of 4 for part 4.', 'I asked the same question of sorted and of shuffled rows, and have both numbers of bytes.'] },
'E2-5': { title: 'With a pencil', task: 'Eight questions about field numbers, bits and groups.</p><p>To warm up: the tag is number · 8 + type. Field 2 with type 0 is 16, and that’s one byte. From which field number on does it need two?',
  hints: ['Whenever a number’s written with seven bits to a byte, ask first whether it goes through the zigzag.'],
  done: ['8 of 8, and a line of explanation for each one that I’d missed.'] },
'E2-6': { title: 'Dollars and cents', task: 'A shop keeps its orders with a field <code>price</code>, an int32, in whole dollars. Now it needs cents. There are ten servers, updated one after the other. There are phones with old versions of the app. And there are two years of old orders. Write the plan, on one page. Nothing may stand still for even a minute, and after each step you can go back.</p><p>Draw a table first. Old and new writers on the left, old and new readers across the top. What happens in each of the four boxes? Your plan has to keep out of the bad ones.',
  hints: ['What happens if one server already writes cents into the old field, and another one reads it?', 'Who’s updated last? How would you know?'],
  done: ['I wrote it before I looked anything up, and marked it afterwards.'] }
}
});
}
}
