// R3, R5, R9 and R4 as books (CP-0058). See book1.js.
{
const { run, runjs, more, a, ask, OLD, box, c, tab, rust } = window.BOOKKIT;
{
const o = OLD('R3');
BOOK('R3', {
why: `A friend sends you a saved game. “Look, 9,000 points!” Hm. How do you know that he didn’t open the file and type it in? And somewhere there’s a server with a million receipts, and it says that yours is among them. Can it prove that, without sending you all of them? There are two ideas that answer this, signatures and trees of hashes. Git stands on them, and the lock in your browser, and every blockchain. You’ll build both, and out of them comes a little notary: a book that anybody can write into, and nobody can change anything that’s in it. And then you’ll ask a friend to try and cheat.`,
order: '1 2 R3-1 3 4 R3-2 5 6 R3-3 7 R3-4 8 9 v',
lesson: `
<h3>1. Ab, c and a, bc</h3>
<p>You want to seal a message. But a seal goes on <i>bytes</i>. It doesn’t know what they mean. So before you can seal anything, there’s something dull that has to be settled:</p>
${o.pre[0]}
<p>The first two mean exactly the same, and they’ve got two different hashes, because somebody wrote the fields in another order. So a genuine message looks forged. And the next two mean different things, and they’ve got the <i>same</i> hash. That’s worse. Somebody signs the one, and you show it around as the other.</p>
<p>You met that second one in the module about security, with Eve and the <code>&amp;</code>. The remedy’s the same. There has to be exactly one way to write each message down.</p>

<h3>2. One way, and no other</h3>
<p>So decide. The fields in a fixed order. Each number in a fixed size. And before anything that can be longer or shorter, its length. And at the very front, a few words that say what this is, <code>hall-note-v1</code>. Otherwise somebody takes your signature from a harmless note, and there’s some other kind of message, in some other program, that happens to have the same bytes.</p>
<p>And whoever <i>reads</i> has to be just as strict. If he shrugs at three extra bytes at the end, then there are two ways again. You’ve been told all your life to be generous with what you accept. Not here.</p>
<p>And then write down five examples, with their exact bytes, and test against those. In a year somebody will tidy up that code, and the format will change a little, by accident. Then that test turns red. And not the saved games of ten thousand people.</p>

<h3>3. Two keys</h3>
<p>There are two keys that belong together. With the one you sign, and that’s yours, and nobody else ever sees it. With the other one anybody can check. You’ve seen how that works, with small numbers.</p>
<p>So what does a signature prove? Somebody who has that first key signed exactly these bytes. That’s all. It doesn’t say <i>when</i>. And it doesn’t say that it’s the first time. “Pay Bo 5 coins”, signed by Ana. Bo takes it to the bank. And then he takes it to the bank again.</p>
<p>So there’s a counter in there. And from each person you only take a number that’s higher than the last one.</p>

<h3>4. Always yes</h3>
<p>Don’t write the cryptography yourself. There are people who do nothing else, and even they get it wrong. In Rust you take <code>ed25519-dalek</code>. But what do you <i>test</i>, then?</p>
<p>Most people test that a good signature’s accepted. Here’s a function that passes: <code>return true</code>. So test what it has to turn away. The wrong key. One single bit that’s been flipped, and do that for every byte. The same message twice. The same bytes with a different purpose.</p>
<p>And the order matters. Say that you look at the counter first, and remember it, and then look at the signature. Somebody sends you a forged one with a counter of a billion. You say no to it, of course. But you’ve remembered the billion. And from now on everything that really comes from her is “too old”. So look at the signature first, and don’t touch anything before that.</p>

<h3>5. Two by two</h3>
<p>And now the million receipts. The server makes a hash of each of them. Then it takes them in pairs, and makes a hash of each pair. And of those in pairs. And at the end there’s one left, and it’s called the root. They print that in the newspaper.</p>
<p>And to prove that yours is in there, it only has to send you your neighbors on the way up:</p>
${o.pre[1]}
<p>Three hashes for eight receipts. And for a million it’s twenty. That’s 640 bytes, to prove something about a million receipts, and you don’t have to trust anybody. I find that astonishing each time. It’s called a <b>Merkle tree</b>.</p>

<h3>6. Could somebody cheat?</h3>
<p>Say that a false receipt got through. Its way up starts with a hash that’s different from the real one. And at the top it’s the same root. So somewhere on the way up, two different things went in and the same thing came out. That’s a collision. And with SHA-256 nobody’s ever found one.</p>
<p>So you can’t cheat with the hashes. But could you cheat with the <i>tree</i>? Look at the <code>\\0</code> and the <code>\\1</code> in the code. What are they for? A node in the middle is a hash of 64 bytes. So somebody comes with those 64 bytes and says: “That’s my receipt!” And it checks out. If a leaf begins with a 0 and a node with a 1, it doesn’t.</p>
<p>And then there’s the odd one out. With five, it’s four on the left and one on the right. There was a simpler way, you take the last one twice. And then (a, b, c) and (a, b, c, c) have the same root. Two different lists and one fingerprint! Bitcoin had that.</p>
${more(`${a('https://www.rfc-editor.org/rfc/rfc9162#name-merkle-trees', 'RFC 9162, section 2')}, which describes the tree down to the last byte.`)}

<h3>7. Let somebody throw rubbish at it</h3>
<p>Your reader gets bytes from people who’d love to annoy you. So write down each place where it believes a length. If it says four billion, do you go and get four gigabytes? If you add two of those, does it go around, and now it’s small?</p>
<p>And when you’ve repaired that, let a machine have a go. It’s called <b>fuzzing</b>. It throws in something random, and watches which lines of your code it gets to. If it’s reached a new one, it takes that input and changes it a bit more. So it works its way in, like somebody trying all the doors. Give it ten minutes and it’ll find things that you’d never have thought of.</p>
<p>And give it a sentence that has to be true: whatever the reader takes, the writer writes it back as <i>the same bytes</i>. That one sentence tests the whole first page of this module.</p>
${more(`${a('https://rust-fuzz.github.io/book/', 'The book about fuzzing in Rust')}.`)}

<h3>8. It’s in your pocket already</h3>
<p>Go into any Git repository and type <code>git cat-file -p HEAD</code>. Then take the tree that it names, and look into that, and then into one of those. You’ve built that. And now look at it again. It’s a Merkle tree! So whoever knows the one number at the top knows every file, and every version that came before. If somebody changed a comma, three years ago, the number would be another one.</p>
<p>And try to cheat with your own, before you let a friend do it. Take out the 0 and the 1, and build yourself a receipt out of a node. Swap left and right in the proof and see what it says.</p>

<h3>9. Saying it out loud</h3>
${ask('How does a Merkle proof work?', 'All entries are hashed, then hashed in pairs, up to a single root. To show that one entry’s in there, I send the hash of its neighbor on each level, and the other side computes its way up and compares with the root it already trusts. So for a million entries that’s twenty hashes. A false entry would need a collision. And leaves and inner nodes are marked differently, so that nobody can pass off one as the other.', 'How would you show that an entry is <i>not</i> in there?')}
${ask('Why not simply sign JSON?', 'Because the same meaning can be written in many ways, with other spaces, another order, 1.0 for 1, and the signature is over bytes. Either I sign exactly the bytes that I send, and check those before I parse them, or I have a canonical form with a strict reader. And I put a label in front that says what kind of message it is, so that it can’t be used as another kind.', 'What can happen if the reader’s too generous?')}
${ask('What do you test in code that uses cryptography?', 'Above all what it must refuse: another key, every byte changed in turn, a shortened message, the same one twice, a signature for another purpose. Then that nothing’s changed when it refuses. Known examples with fixed bytes, so that the format can’t drift. And random input, for which it mustn’t crash and must write back what it accepted.', 'Where’s the private key kept?')}`,
project: { name: 'notary', goal: 'A log of signed notes, in which anyone can check that a note is included and nothing was changed.', stages: [
 ['R3-1', 'the bytes of a note', '<p>What’s in a note? The label at the front, a counter, the time, who wrote it, and what it says. Write down where each of those is, and how long.</p><p>And put five examples into the repository, with their bytes. Do one of them by hand.</p>', ['The reader turns away everything that the writer wouldn’t have written.']],
 ['R3-2', 'who wrote that?', '<p>Everybody who writes into the book has two keys. It takes only notes with a good signature, and with a counter that’s higher than his last one.</p><p>The secret key never gets into the repository. It’s the sort of thing that happens at two in the morning, so let <code>.gitignore</code> look after it, and then look in the history anyway.</p>', ['The wrong key, a flipped bit and the same note twice are all turned away, and each has a test.', 'There’s no secret key in the history of the repository.']],
 ['R3-3', 'a second program', '<p>After each note, print the new root. And then write a second program, a small one, that knows nothing about the first. It gets a note, a proof and the root, and it says yes or no.</p>', ['It’s less than 100 lines, and it doesn’t need the log.', 'If any note’s changed, it notices.']],
 ['R3-4', 'try to cheat', '<p>Put it all up, and write a page with the title “Try to cheat”. What could somebody change? And what happens then? And then really ask a friend to try, and give him an evening.</p>', ['A friend tried to cheat, and I wrote down how it was noticed.', 'I explained the proof out loud, with four notes.']]] },
tasks: {
'R3-1': { title: 'Down to the last byte', task: 'Two computers have to turn the same message into exactly the same bytes, or no signature will ever fit. Decide how, and nail it down with examples.</p><p>Take two tables with the same things in them, but filled in another order. Do you get the same bytes? Only if you sort. Write that test first.', teach: `
<p>The message has a byte for the version, a text that says what it’s for, a number with 64 bits, a table whose keys are sorted byte by byte, and a row of bytes. Write both directions, in Rust.</p>`,
  hints: ['A <code>BTreeMap</code> goes through its keys in order.', 'If the reader takes two ways of writing the same message, what can somebody do with a signature?'],
  done: ['There are five examples as hex in the repository, and both directions give the same bytes.', 'Two tables that were filled in a different order give the same bytes.', 'It turns away bytes after the end, keys that aren’t in order, and keys that come twice.'] },
'R3-2': { title: 'What it has to turn away', task: 'Sign a message, so that everybody can see that it’s from you. And turn away a genuine one that comes for the second time.</p><p>Sign, check, green. And now the real work starts. Change one bit in each part, one after the other, and each time it has to fail. Then send the same one twice. Take <code>ed25519-dalek</code>, and for each person remember the highest counter that you’ve taken.',
  hints: ['Check exactly the bytes that came in, <i>before</i> you take them apart.'],
  done: ['There are tests for a good one, for another key, for each byte changed in turn, for the same one again, and for the same bytes with another purpose.', 'I know where the secret key is, and what somebody could do who had it.'] },
'R3-3': { title: 'Twenty for a million', task: 'One single fingerprint for a million entries. And with twenty more you can prove to anybody that one of them’s in it.</p><p>Draw the tree for three entries. Which fingerprints does somebody need, so that you can prove the second one to him? Two of them. Keep that drawing beside you, and begin with the root.', teach: `
<p>In a crate called <code>ledger</code>, with <code>sha2 = "0.10"</code>, write the five functions that are in the first lines of the checker. It compares your roots with published ones, for one to eight entries. It checks a proof for each entry of each tree with up to 21. And then it forges every one of them, and you have to notice.</p>`,
  hints: ['If the entry’s on the left, its proof is the proof inside of the left part, and then the root of the right one.', 'Section 2.1.3.2 of the RFC goes through the checking step by step.', 'Entries and nodes get a different first byte. What could somebody do otherwise?'],
  done: ['4 of 4 from the checker.', 'I drew a tree with five entries, marked the proof for number 3, and know why it’s that long.'] },
'R3-4': { title: 'Ten minutes of rubbish', task: 'For ten minutes a machine throws rubbish at your reader. It may say no. It may not fall over, whatever comes.</p><p>Before you let it loose, go through the code with a pencil, and mark each place where you believe a length that somebody else has sent. Four billion? Repair those first, with a limit, and with sums that can’t go around. And then run <code>cargo fuzz</code>.',
  hints: ['<code>cargo +nightly fuzz run decode</code>', 'The message has 20 bytes, and it says that the next part is 2<sup>32</sup> − 1 long. What do you do?'],
  done: ['I have the summary of the run, with how many inputs it was.', 'Everything that it found is repaired, and each of those inputs is a test.', 'Whatever it takes is written back as the same bytes.'] }
}
});
}

{
const o = OLD('R5');
BOOK('R5', {
why: `Pull the plug while it’s writing. What’s in the file? If you’re building a database, you have to be able to answer that exactly, for every single byte. So you’re going to build one that keeps its promises, in a few hundred lines of Rust, in the way of Bitcask from 2010. And then you’ll pull the plug on it ten thousand times. You’ve met the parts of this before, with the store in Python and with the bank. This time you go down to the last byte. And in the second half you’ll look at how the large ones do it, those that change things in place and have to be able to take back what was half done, with MIT’s 6.830, lectures 7, 12 and 13.`,
order: '1 2 R5-1 3 4 R5-2 5 R5-3 6 R5-4 7 8 9 R5-5 10 R5-6 R5-7 11 12 v',
lesson: `
<h3>1. Only ever at the end</h3>
<p>The safest way to keep something is never to change anything. Just write at the end. Then a crash can only hurt the last thing that you wrote. But how do you find anything in there? You remember in memory where the newest one is, for each key:</p>
${o.pre[0]}
<p>When it starts up, it reads the whole file once, from the top, and whatever comes later wins. To delete something you write “that’s gone”. And look at the last line. 899 bytes for two things, because the score was written down a hundred times.</p>
<p>You know all of that. But there were two things that we didn’t talk about last time. What does half an entry look like? And when’s something <i>really</i> on the disk?</p>

<h3>2. Half a word</h3>
<p>The power goes, and there’s half an entry at the end of the file. How do you notice that? It looks like bytes. Everything looks like bytes. So in front of each one you write how long it is, and a number that’s computed from all of it:</p>
${o.pre[1]}
<p>The fourth was cut off, and it noticed. And in the second one I flipped a single bit in the middle, and it stopped right before that.</p>
<p>That number’s called a CRC. You divide, and you take the remainder, only with bits. It’ll catch any accident that you’re ever going to meet. It’s only for accidents, though. Somebody who <i>wants</i> to fool you just computes a new one.</p>

<h3>3. Behind the rubble</h3>
<p>And here’s the part that people forget, and I’d like you to see it before you run into it. There’s rubble at the end of the file. Your reader noticed it, and stopped. Good. And then the program goes on, and writes the next entry. At the end of the file. Behind the rubble.</p>
<p>It’s a perfectly good entry. The next one’s fine too. A week goes by. And then the program starts again, and it reads from the top, and it gets to the rubble. And stops.</p>
<p>A whole week. So cut the rubble <i>off</i>, before you write anything. It’s one line, <code>set_len</code>. And write the test that fails if that line isn’t there.</p>

<h3>4. Is it on the disk?</h3>
<p>You call <code>write</code>, and it comes back. Is it safe now? No. The system’s put it in its own memory, and it’ll write it out when it has a minute. If the power goes before that, it’s as if you’d never said anything. Only <code>fsync</code> waits until it’s really there. In Rust it’s called <code>sync_all</code>.</p>
<p>It takes a while. Say five milliseconds, and then you can only do 200 a second. That’s not a lot! But look: while you’re waiting for those five milliseconds, fifty others have come in. Do them all together. One <code>fsync</code>, fifty entries, and that’s 10,000 a second. Each of them waits a little longer, and nobody minds.</p>
<p>So you’ve got a choice. After each one. Or once a second. Or never. All three are all right, as long as you say <i>which</i>, because that decides what somebody’s going to lose.</p>
${box('Your store says “saved” after <code>write</code>, and does the fsync once a second. What can happen?', 'After a power cut, a second’s worth of things that you’d confirmed is missing. If only your program crashes, nothing is, because the system’s still alive and has it in memory.')}

<h3>5. Ninety-nine dead ones</h3>
<p>Of those hundred scores, one’s alive. So now and then you write everything that’s alive into a new file, and then you give it the name of the old one. Renaming happens completely or not at all. So after a crash there’s either the old one or the new one.</p>
<p>And there are three steps, in this order and no other. Write the new one, and <code>fsync</code> it, or else there’s a name that leads to an empty file. Rename it. And then <code>fsync</code> the <i>folder</i>, because that’s where the name is.</p>
<p>And while you’re at it, write a second little file that only says where everything is. Then when it starts up it doesn’t have to read all the values, and it doesn’t need them anyway. With a million of them you’ll feel that.</p>
${more(`${a('https://riak.com/assets/bitcask-intro.pdf', 'The paper about Bitcask')}. It’s six pages and a pleasure to read.`)}

<h3>6. A safe and a drawer</h3>
<p>“Ten times as fast as SQLite!” It’s so tempting. But did it promise the same? If SQLite does an <code>fsync</code> after each one, and you don’t, then you’ve compared a safe with a drawer, and the drawer opens more quickly.</p>
<p>So set both to the same. And guess first. If you write all over the place, yours should win, since it only ever goes to the end. If somebody wants everything from a to c, it’ll be SQLite, because in a tree those are neighbors, and in yours they’re scattered. And if there’s a lot of data, and it has to start up, SQLite again.</p>
<p>And if it comes out the other way, don’t celebrate yet. Find out why.</p>

<h3>7. In place</h3>
<p>The large ones don’t do it like that. They change a page where it is, and keep the ones that are used most in memory. So when does a changed page go back to the disk? There are two decisions, and each has its price:</p>
${o.tab[0]}
<p>Say that memory’s full, and there’s a page in it that somebody’s in the middle of changing. May you write it out? If you do, there’s something half done on the disk. So you have to be able to take it back. And when somebody says “done”, do you have to write out all of his pages right then? If you don’t, and it crashes, there’s something finished that isn’t on the disk. So you have to be able to do it again.</p>
<p>Practically everybody does both, because it’s by far the fastest. You’ve seen that with the diary, backward and then forward. And it only works with one rule: first the log, and then the page.</p>

<h3>8. Not a single hit</h3>
<p>And when memory’s full, who has to go? The one that nobody’s used for the longest time. It sounds so sensible that nobody asks any further. Now go through four pages, again and again, and there’s room for three:</p>
${o.pre[2]}
<p>Not one. It always throws out exactly the one that comes next. And the silly way, throwing out the one that you’ve just used, finds something most of the time. You may remember that from your own database, with the table that was one page too large.</p>
<p>A database has an advantage over you, though. It knows what it’s going to read next, because it’s made the plan itself.</p>

<h3>9. Three times over the log</h3>
<p>There’s a method from 1992 that most of them follow, and it’s called ARIES. After a crash it goes over the log three times. Who was finished, and who wasn’t? Then it does everything again, and really everything, also what belongs to those who weren’t finished. And then it takes those back.</p>
${o.pre[3]}
<p>Why do something again that you’re going to take back a moment later? It looks stupid. But after the second time, you know <i>exactly</i> where you are. It’s the moment of the crash, to the byte. And the third time is then only an ordinary “sorry, forget it”.</p>
<p>And if it crashes during the third? It writes down each step that it’s taken back. So the next one who tries knows how far it got.</p>

<h3>10. Add five, or make it fifteen</h3>
<p>What do you write into such a log? “Add 5 to the counter.” That’s short. Or: “The counter was 10 and it’s 15.” That’s longer.</p>
<p>It’s crashed, and you don’t know whether this one had got to the disk or not. Do you dare to do it again? “Make it 15”: yes, as often as you like. “Add 5”: no, not if it’s already been done. So for going forward, people write down the bytes. You don’t have to know anything then. You just do it.</p>
<p>That’s the exam question at the end of this module, by the way. And you’ve known the answer since the module with the lamps.</p>
${more(`${a('https://www.sqlite.org/atomiccommit.html', 'How SQLite survives a crash')}, with pictures.`)}

<h3>11. Two ways to keep a promise</h3>
<p>Put them side by side. Yours only ever writes at the end. There’s nothing to take back. If the end’s broken you cut it off, and the log <i>is</i> the data. The large ones change things in place, and so they can read a whole stretch quickly, and for that they need a second file and two kinds of repair.</p>
<p>And both of them stand on the same two sentences. Only what’s been through an <code>fsync</code> is there. And it’s up to you in which order that happens.</p>
<p>Measure it once on your own machine. A thousand small entries, each with its own <code>fsync</code>, and then a thousand with one at the end. Everybody says five milliseconds. What’s yours?</p>

<h3>12. Saying it out loud</h3>
${ask('How would you build a key-value store that survives a crash?', 'The simplest way is to append. Each record has its lengths and a checksum, and a table in memory says where the newest one for each key is. On start I read the file, stop at the first bad record and cut it off there, so that nothing’s written behind rubble. What’s confirmed has been through an fsync, grouped for speed. Now and then the living ones are written to a new file, synced and renamed. All keys have to fit into memory, and there are no ranges.', 'And if the keys don’t fit into memory?')}
${ask('Why does a database need undo and redo?', 'Because it writes changed pages when it suits it. If a page of an unfinished transaction gets to the disk early, that has to be undone after a crash. If a finished one’s pages weren’t there yet, they have to be redone. Both come out of the log, and that has to be on the disk before the page is. If it always wrote everything at the commit and nothing before, it’d need neither, and it’d be slow.', 'Which of the two does your own store need?')}
${ask('What does fsync do, and what does it cost?', 'It waits until the data’s on the disk and not only in the memory of the system. Without it a write can be lost in a power cut, although the program was told that it worked, and things can arrive in another order. It costs somewhere between a fraction of a millisecond and a few of them, so I group: many writes, one fsync. For a new or renamed file I have to do it for the folder as well.', 'A disk says that it’s done, and it isn’t. What then?')}`,
project: { name: 'pocketdb', goal: 'A small store that keeps its promises, even if you pull the plug.', stages: [
 ['R5-1', 'a table of everything that can break', '<p>You’ve got the format. Make a neat table of it, each field and how long it is. And beside it another one: if <i>this</i> is damaged, that’s what happens. If a length’s damaged, for instance. That one’s interesting.</p>', ['A friend could write a reader from it.']],
 ['R5-2', 'ten thousand times', '<p>A test that writes something at random, and stops at some random byte, and opens it again. Everything that was confirmed has to be there. Ten thousand times, and it takes less time than a coffee.</p><p>And then take out the line that cuts off the rubble. If the test’s still green, it’s no good.</p>', ['10,000 crashes, and nothing was lost.', 'Without the cutting off, the test fails.']],
 ['R5-3', 'quick in the morning', '<p>Make a command out of it: <code>pocketdb get</code>, <code>set</code>, <code>delete</code>, <code>compact</code>. Then put a million things in, and look at how long it takes to open. With the little second file, and without.</p>', ['Both times are in the README.']],
 ['R5-4', 'where it loses', '<p>Put the comparison with SQLite into the README, with the same promise on both sides. And there has to be a row in it where yours <i>loses</i>. Then people believe the others.</p>', ['There’s at least one case in the table that SQLite wins.', 'I explained out loud why the rubble has to go.']]] },
tasks: {
'R5-1': { title: 'On paper first', task: 'Before you write any code: where exactly is each byte in your file, and what do you do if one of them’s wrong? Write it down. The fields, how long each of them is, which end comes first, the checksum, the limits. And for each kind of damage, what happens then.</p><p>Write one entry by hand. The key’s “a” and the value’s “b”. Which bytes are that? And now cross out the last one. How does your reader notice?',
  hints: ['First comes a part that’s always equally long, and then what varies.', 'Are the lengths under the checksum too? What if it’s a length that’s damaged?'],
  done: ['I wrote two entries by hand, as hex.'] },
'R5-2': { title: 'Cut at every byte', task: 'Your store only ever writes at the end. After a power cut it finds everything again, and cuts off what’s half written. The checker cuts at every single byte.</p><p>First <code>put</code> and <code>get</code>, and nobody crashes. Then close it, open it, and it’s all there. And only then the broken end.', teach: `
<p>In a crate called <code>logkv</code>, write <code>crc32</code>, <code>OpenReport</code> and <code>Store</code>, as the first lines of the checker say, in the format that you’ve just written down.</p>
<p>It’ll cut the last entry at each byte, and change each byte of it. It leaves a temporary file lying around, as if somebody had been tidying up when it crashed. And then it writes over ten keys two thousand times, and expects the file to have a fiftieth of its size afterwards.</p>`,
  hints: ['CRC-32: start with all ones. For each byte, XOR it into the low end. Then eight times: shift to the right, and if a 1 fell out, XOR with <code>0xEDB88320</code>. At the end turn all the bits over.', '<code>OpenOptions::new().read(true).append(true).create(true)</code>, and <code>set_len</code> to cut.', 'When you’re tidying up: in which order do you write, sync and rename?'],
  done: ['5 of 5 from the checker.', 'I know when I call sync, and what a power cut can cost with that.', 'I measured how long it takes to open a file with a million entries.'] },
'R5-3': { title: 'Where everything is', task: 'With a large file it takes long to start, because you’re reading all of it. So write a second, small one that only says where everything is.</p><p>Measure first. How long does it take to open with 100,000 entries? And how much of that is reading values that you don’t even need? Then, when you’re tidying up, write a second file with the key, the place and the length, and read that one at the start.',
  hints: ['Check the checksum when a value’s read. You’re not doing it at the start any more.', 'What if the small file’s older than the store?'],
  done: ['I have the time and the memory for a million keys with 1 KB each, before and after.', 'I worked out both on paper, and compared that with what I’d measured.', 'The checker from before still passes.'] },
'R5-4': { title: 'Fair', task: 'Your store against SQLite, and there’s hardly a database in the world that’s used more. Be fair. Both have to promise the same for when the power goes.</p><p>So first find out when each of them really calls <code>fsync</code>. If one does it after each write and the other one doesn’t, you’re comparing a promise with a hope. Then: 100,000 random writes, 100,000 random reads, and nine reads for each write.',
  hints: ['Put as many of SQLite’s writes into one transaction as you have in one sync. Otherwise you’re only counting syncs.'],
  done: ['I have operations per second, the size of the file, and how long it takes to come back, for both.', 'For each of the three I can say why one of them wins, from how they store things.'] },
'R5-5': { title: 'Your database, part 5: after the crash', task: 'The last part of the database that you’ve been building. Take back what was stopped. And after a crash, bring back exactly what was promised. The checker lets it crash wherever it likes.</p><p>Write only the taking back at first. Go through the log backward, and put the old pages back. And then the restart, and that needs both directions.', teach: `
<p>Go on with your <code>simpledb.mjs</code>, and parts 1 to 3 have to pass. The format of the log is there already, and what writes it, and the <code>Transaction</code>. <code>db.crash()</code> throws away everything in memory, and every line of the log that wasn’t on the disk yet, and gives you back a database that’s just been started. Write <code>LogFile.rollback(tid)</code>. It puts the old pages back into the files, the newest first, and throws those pages out of memory. And write <code>LogFile.recover()</code>, the way its comment says.</p>
<p>Before you write <code>recover</code>, take the log from question 6 in the next exercise, and write down each page that you’re going to write, in order.</p>`,
  hints: ['Somebody’s unfinished if there’s neither a COMMIT nor an ABORT for him.', 'When you’re taking back, you may have to go further back than the checkpoint. Why?', 'Write the pages straight to the disk. There’s nothing in memory yet.'],
  done: ['8 of 8 for part 5, and <code>node check_simpledb.mjs all</code> passes ten times in a row with new seeds.', 'I compared the pages that I’d written down with what my code does.'] },
'R5-6': { title: 'With a pencil', task: 'Eleven questions. What’s written when? And what do you have to do after a crash?</p><p>To warm up. The log says: 1 writes A, 1 is done, 2 writes B, crash. A has to be there, and B mustn’t be. Which do you do again, and which do you take back?',
  hints: ['First: who was in the middle of something, and which pages were changed, at the moment of the crash?'],
  done: ['I checked every answer, and for each miss I found the step where it went wrong.'] },
'R5-7': { title: 'Add five', task: 'The report about the last part, in under a page. How do you take back, and how do you bring back? What was harder than you’d thought? And then a real exam question. When ARIES goes forward, it writes down bytes, and not instructions like “add 5”. Why? And when you take something back in your database you write whole old pages, and ARIES isn’t allowed to. Why not?</p><p>Do “add 5” twice, and then do “make it 15” twice. If you don’t know whether it’s been done already, which of them doesn’t hurt?',
  hints: ['In your database, how many people can be changing the same page at the same time? And in a large one?'],
  done: ['I wrote it before I looked at the list, and marked it afterwards.'] }
}
});
}

{
const o = OLD('R9');
BOOK('R9', {
why: `“I’ve made it twenty percent faster!” Have you? Or was the computer just less busy the second time? It’s surprisingly hard to measure speed honestly, and a good half of what people write about it on the internet isn’t worth anything, because nobody checked. You’re going to take one of your own programs, your renderer maybe, and make it faster. And then you’ll write a report that somebody who doesn’t believe you will have to believe. First measure. Then find out where the time goes. Change <i>one</i> thing. Measure again. That’s the whole method, and it’s astonishing how few people do it. There are a few tricks at the end, too. It goes with MIT’s 6.172, lectures 2, 3, 10 and 11.`,
order: '1 2 3 R9-1 4 5 R9-2 6 7 8 9 R9-5 10 11 R9-3 R9-4 R9-6 R9-7 12 13 v',
lesson: `
<h3>1. Seven times the same</h3>
${rust('Up at the top you can choose between Debug and Release. Try both. How far apart are they?', o.pre[0])}
<p>It’s easily ten times. If somebody tells you that Rust’s slow, that’s the first thing to ask him.</p>
<p>And now look at the seven numbers. It’s the same program and the same work, and they aren’t the same. So if you’d measured once, which of those would you have got? One measurement is none.</p>

<h3>2. It’s seen through you</h3>
<p>There’s a funny function in there, <code>black_box</code>. Take both of them out, and run it again. Zero! It’s infinitely fast!</p>
<p>The compiler looked at it and noticed that nobody’s using the result. So it didn’t do it. It’s <i>right</i>, you know. You’d asked for something and then thrown it away. And <code>black_box</code> hides that from it.</p>
<p>So if something’s suddenly a thousand times faster, don’t be happy yet. You’ve probably measured nothing at all.</p>

<h3>3. How much does it wobble?</h3>
<p>Before you measure an improvement, measure <i>nothing</i>. Run the same program against itself, as if the one were the old version and the other the new. Is one of them faster? By how much?</p>
<p>That’s your noise. If it’s four percent, then don’t come and tell me about three.</p>
<p>And where’s that from? The processor gets warm and slows down. Something else is running. Even where your code happens to lie in memory makes a difference. There are people who’ve shown that a program got faster when they gave it a longer <i>name</i>. So plug in the laptop and close the browser. And don’t measure the old one ten times and then the new one ten times. Take turns.</p>

<h3>4. It was never in there</h3>
<p>So where’s the time going? You know your program. You’ve got a feeling about it. Write that down, with a percentage, and then look. A <b>profiler</b> looks up many times a second and notes where the program is at that moment. If it’s in <code>format_cell</code> forty times out of a hundred, then that’s about forty percent.</p>
<p>And I’ll bet that it isn’t where you thought. It hardly ever is, and that isn’t because you’re not clever. Nobody can feel a millionth of a second.</p>
<p>And in Rust it’s often somebody going off to get memory. A <code>clone</code> that nobody needed, or a new <code>String</code> each time around. Make one before the loop, and empty it each time. It keeps its room.</p>

<h3>5. The most that you can win</h3>
<p>And before you change anything, work out what there is to win:</p>
${o.pre[1]}
<p>Something that takes five percent, and you make it ten times as fast. That’s a fantastic piece of work, you’ve spent your whole weekend on it, and the program’s five percent faster. You’d have needed to ask first. It’s called Amdahl’s law, and it’s nothing but a sum.</p>

<h3>6. Was it luck?</h3>
<p>You’ve changed it, and it looks faster. How do you decide? You know a way. Take turns, old and new, old and new, and each time see who won. And then ask the coin.</p>
${o.pre[3]}
<p>It’s really two percent faster. I know that, I’ve put it in there. And with five pairs you can’t see it at all. With twenty you still can’t be sure. It takes about a hundred.</p>
<p>And which number do you report? If it’s about how fast the program <i>is</i>, take the fastest run. Nothing that disturbs it ever makes it faster. If it’s about people who are waiting for a server, take the slow ones. Those are the ones that they’ll remember.</p>

<h3>7. Each is faster than the other</h3>
<p>There are two programs and two tests. On the first, A’s twice as fast. On the second, B’s twice as fast. So on average?</p>
<p>A is 2 times as fast, and then 0.5 times. The average of that is 1.25. So A’s twenty-five percent faster! And now do it from B’s side. 0.5 and 2, and that’s 1.25. So B’s twenty-five percent faster, too.</p>
<p>That can’t be. And still you’ll find it in brochures. If it’s “so many times”, don’t add them, multiply, and then take the root. √(2 · 0.5) is 1. They’re equal. There.</p>

<h3>8. Don’t do it at all</h3>
<p>The fastest work’s the work that you don’t do. So before you try anything fancy, go through these. Is there something in the loop that’s the same each time around? Put it in front of it. Are you being asked the same thing over and over? Write down the answer. Could you stop sooner? Ask first what’s cheap and likely. Could you have it ready in a little table?</p>
<p>The compiler does some of that by itself. So measure.</p>
<p>And sometimes, with bits, a whole loop turns into one step:</p>
${o.pre[4]}
<p>Take 44 and do the first one on paper. −44 is all the bits turned over, plus one. Put them under each other, and look at where both have a 1. There’s only one place. And the third one counts ones, by adding neighbors, and then neighbors of neighbors. All three are there in Rust already, and each of them becomes a single instruction. But you’ll want to have done it once.</p>

<h3>9. Somebody has to hand it out</h3>
<p>You say <code>Vec::new</code> and push something, and there’s memory. Where’s that from? Somewhere there’s a list of free pieces. If they were all the same size, it’d be easy. Take the first one off the list. If somebody brings one back, put it at the front. Two or three instructions.</p>
<p>They aren’t, though. So there’s one list for 16, and one for 32, and one for 64. You want 20, and you get 32. You’ve wasted twelve. And the free ones in the list for 64 can’t help somebody who’d like a hundred. Waste inside, and waste in between.</p>
${box('A game makes 10,000 little things for each picture, and afterwards it doesn’t need a single one of them. What’s the fastest way?', 'One big block, and a number that says how far it’s used. Each new one just moves the number along. And after the picture, you set it back to zero. So throwing away ten thousand things is one instruction. It’s called an arena.')}

<h3>10. “I’ve checked this myself”</h3>
<p>There are things that the compiler can’t check, and for those there’s a word, <code>unsafe</code>. Many people think that anything goes in there. It doesn’t. It only allows a handful of things, like following a raw address. Everything else is checked as always. What the word means is: I’ve looked at this myself, and it’s on me.</p>
${rust('Who makes sure that i isn’t too large? And what if somebody deletes the line with the second <code>if</code>?', o.pre[2])}
<p>Above each one there’s a comment with the reason. If there isn’t one, don’t trust it. And the reason’s often <i>outside</i> of the block, as it is here. So when you’re reading somebody else’s, you have to read the whole file.</p>
<p>And did it need that here? Hardly. The check costs next to nothing. First measure, and then, if you must.</p>

<h3>11. It works</h3>
<p>Write something really wrong. Twenty lines. Make a box, take its address, throw the box away, and read what’s there. Run it. And out comes the right number! It works!</p>
<p>That’s what’s so nasty about it. The memory’s been given back, and nobody’s moved in yet, so the old furniture’s still standing there. It’ll work tomorrow too. It’ll work until the day when it doesn’t, and that day’s a Friday. There’s a tool called Miri. It runs your program slowly and suspiciously, and it notices.</p>
${more(`${a('https://nnethercote.github.io/perf-book/', 'The Rust Performance Book')}, short and practical, and ${a('https://ocw.mit.edu/courses/6-172-performance-engineering-of-software-systems-fall-2018/', '6.172')}, with all the videos.`)}

<h3>12. Two that didn’t work</h3>
<p>When you write your report, put in the ones that failed. You had an idea, it was a good one, and it brought nothing. Write it down, with its number. It saves the next person a day. And it shows that you’d have told us about the other one too, if it had gone wrong.</p>
<p>And before you show it to anyone, think of the three best objections yourself. Was the laptop warm? Did you only try one size? Is it still the same program? If you’ve got an answer to each of those, you’re done.</p>

<h3>13. Saying it out loud</h3>
${ask('How do you make a slow program faster?', 'First I need a measurement that I can repeat, and I need to know how much it wobbles. Then a profile, to see where the time’s spent, and from the share I work out what I could win at most. Then usually the order’s: do less, a better algorithm, fewer trips for memory, a better layout, and only at the end tricks. I change one thing, measure again in turns, and throw it out if it doesn’t bring anything.', 'The profile’s flat. Nothing stands out. What now?')}
${ask('How do you know that a change made it faster?', 'I run old and new in turns on a quiet machine, many times, and count how often the new one wins, and ask how likely a coin would do that. I report the fastest or the middle one, and how much they scatter, for more than one input, and ratios with the geometric mean. And I look for a reason: if I can’t explain why it’s faster, I don’t believe it yet.', 'On your machine it’s faster, and on the server it isn’t. What could that be?')}
${ask('When is unsafe acceptable?', 'If I need something that the compiler can’t check, a call into C, or a data structure that can’t be built otherwise, or if I’ve measured that a check really costs something. Then it’s as small as possible, inside a safe function that guarantees the conditions, with a comment that says why it’s right, and tests that run under Miri. If it’s only to make the borrow checker be quiet, no.', 'How do you review somebody else’s?')}`,
project: { name: 'faster', goal: 'One program of yours, made measurably faster, with a report that a doubter would accept.', stages: [
 ['R9-1', 'a number that holds still', '<p>Choose one that you really use. Your renderer would be a good one, since you can <i>see</i> it. Build a measurement that you can repeat with one command. And then run it ten times without changing anything.</p>', ['Ten runs differ by less than what I’d like to win.', 'I wrote down the machine, the compiler and the settings.']],
 ['R9-2', 'one thing', '<p>Write down your guess. Look at the profile. Work out the most that you could win. And then change one single thing.</p><p>And now old and new, in turns, and ask the coin.</p>', ['I’d written down my guess before I looked.', 'A coin would do that in fewer than 1 of 100 cases.']],
 ['R9-5', 'two that didn’t', '<p>You’ve got more ideas by now. Try two of them. If they don’t bring anything, take them out again. And then write them down all the same, with their numbers.</p>', ['There’s a failure in my report.']],
 ['R9-7', 'for somebody who doesn’t believe you', '<p>One page. What you wanted to know, how you measured it, the profile as a picture, what you changed, what came out and how much it scattered, and what didn’t work. There isn’t a single adjective in it.</p>', ['Somebody else could do it again.', 'I presented it out loud in five minutes.']]] },
tasks: {
'R9-1': { title: 'Against itself', task: 'Measure speed properly. Let it warm up, do it many times, and show how much it scatters. Take two functions and three sizes each, and read what the numbers say, and what they don’t.</p><p>And begin by measuring one of them against <i>itself</i>. Does the tool say that there’s a difference? That’s how large your noise is. The library’s called Criterion, and good candidates are your <code>top_k</code> and the root of your Merkle tree.',
  hints: ['They go into <code>benches/</code>, and in Cargo.toml it says <code>harness = false</code>.', 'The two ranges overlap, before and after. What does that mean?'],
  done: ['I have Criterion’s report, and the machine and the compiler are written beside it.', 'I compared how it grows over the three sizes with what the algorithm says.', 'I changed one thing, and know what Criterion thinks of it.'] },
'R9-2': { title: 'Guess, and then look', task: 'Your program’s too slow, or it takes too much memory. Where? You guess first. Then a tool shows you. And then you repair only the largest thing.</p><p>Write your guess down with a percentage, and then make the flame graph. Most people are wrong here, and that’s the whole lesson. Take your store under load, or your server with the lamps.',
  hints: ['<code>[profile.release] debug = true</code> keeps the names of the functions in there.', 'How wide a box is, that’s the time. And what does the height say?'],
  done: ['I have both pictures, before and after.', 'I wrote down what I’d changed and what it brought, and beside that the most it could have brought.'] },
'R9-5': { title: 'perflab, parts 1 and 2', task: 'Part 1: when’s “twenty percent faster” true, and when’s it just luck? Part 2: tricks with single bits, and somebody who hands out memory.</p><p>Copy the starter, and keep it, because you’ll need it again later. One program’s twice as fast on test A and half as fast on test B. The normal average says 1.25, and the honest one says 1. Write that one first.', teach: `
<p><b>Part 1</b> also has a model that explains running times with two numbers: what an instruction costs, and what it costs when something isn’t in the cache. Fit it to the table from the lecture, before you run the checker. On the slide it says 18 nanoseconds, and you’ll get about 17.1 from the very same table. Write one sentence about that. Check everything twice, also when it’s MIT.</p>
<p><b>Part 2:</b> the tricks with the bits are tried on every power of two and its neighbors, and you may only use operations on bits. And the one who hands out memory may never need more than the lecture says he does.</p>`,
  hints: ['For the coin, stay with whole numbers. Add them all up, and divide by 2 to the n once, at the end.', 'To get to the next power of two: take one away, smear the highest 1 over everything below it, and add one.'],
  done: ['2 of 2 for part 1 and 2 of 2 for part 2, and both pass ten times in a row with new seeds.', 'I have my numbers for the table, and a sentence about why they aren’t the ones on the slide.', 'I used it on my own measurements from before.'] },
'R9-3': { title: 'Trust me', task: '<code>unsafe</code> means “trust me”. Find such a place in a well-known library, and write down everything that it relies on. What does it do? What has to be true, and which line takes care of that?</p><p>Look in <code>bytes</code>, <code>smallvec</code> or <code>memchr</code>, and take the shortest that you can find. At each line ask what would have to be true so that it doesn’t blow up.',
  hints: ['Read the safe function around it first. Often its checks are what the block’s relying on.'],
  done: ['I have a link to the block, in an exact version.'] },
'R9-4': { title: 'The furniture’s still there', task: 'Write a program with a memory bug in it that seems to work. And then let a tool find it.</p><p>Make a <code>Box</code>, take its raw address, drop the box, and read. Maybe the right number comes out! And then <code>cargo miri run</code>. Twenty lines are plenty.',
  hints: ['<code>rustup +nightly component add miri</code>, and then <code>cargo +nightly miri run</code>.'],
  done: ['I went through what Miri said, line by line.', 'After I’d repaired it, it was silent.', 'I wrote down what the broken one did when I simply ran it.'] },
'R9-6': { title: 'With a pencil', task: 'Eleven questions about measuring, bits and memory.</p><p>To warm up. 12 is 1100. And −12 ends with …0100. If you take what both of them have, there’s only 0100 left. So that’s the lowest 1 in it.',
  hints: ['For the one with the coin, add up everything from 15 to 20.'],
  done: ['I checked every answer, and for each miss I found the step where it went wrong.'] },
'R9-7': { title: 'The report', task: 'Write about one thing that you’ve made faster, in under a page, so that an expert who doesn’t want to believe it does. Which machine, and how did you keep it quiet? Which clock, how many runs, and which number did you take? How much faster is it, over all the inputs? Who won how often, and what would a coin say? Why’s it faster? What did you do so as not to fool yourself? And what would have made you throw it out again?</p><p>Begin with the one sentence that you’d like to prove, with one number in it. Then the three best objections. The report’s the answer to those.',
  hints: ['Link the same program once more, with the files in another order. If your gain’s gone, it was only where the code happened to lie.'],
  done: ['I wrote it before I looked at the list, and marked it afterwards.'] }
}
});
}

{
const o = OLD('R4');
BOOK('R4', {
why: `There are three computers, and they keep the same list. Any of them may die, at any moment. The cable between them may be cut. And still all of them should agree on what’s in the list, and whatever was confirmed must never be lost. And nobody’s in charge, at least not for ever. It’s one of the hard problems, and a surprising amount of the world is standing on the answer, etcd and Kubernetes and lots of databases. This is the masterpiece of the Rust part, and it’s called Diaspora. You’ve built everything that you need for it: the messages, the signatures, the store, the clock that jumps. We’ll start with two computers and a referee, and see where that breaks. And at the end you’ll kill the leader while somebody’s talking to him, and nothing’s lost.`,
order: '1 2 R4-1 3 4 R4-6 5 R4-9 6 7 R4-7 8 R4-2 9 10 R4-3 11 12 R4-4 13 R4-8 R4-5 14 v',
lesson: `
<h3>1. What may go wrong?</h3>
<p>Before you build anything, write down what it has to survive. There are two kinds of trouble, and they’re very different.</p>
<p>A computer can <i>die</i>. It does the right thing, or it does nothing. Maybe it comes back later and doesn’t know what’s happened since. Or a computer can <i>lie</i>. It tells the one “yes” and the other “no”, and it’s very friendly about it. They call that Byzantine, after some generals.</p>
<p>So make two lists. “This may happen”: messages get lost, they come twice, they overtake each other, somebody restarts. “This must never happen”: two of them have something different in the same place. The second list’s your test. And if you assume that nobody lies, say so, in plain words, on the first page.</p>

<h3>2. Why three?</h3>
<p>How many do you need, if one of them may die? You can’t wait for everybody, or a single dead one stops you all. So you wait for <i>most</i>. And here’s the thing that everything else hangs on. Any two majorities have somebody in common. So whoever decides something later, there’s at least one in the room who knows about what was decided before.</p>
${o.pre[0]}
<p>Three for one dead one, five for two. And look at the last line. Four of them don’t survive any more than three do! You’ve bought another machine, and it’s only one more that can break. So it’s always an odd number.</p>
<p>And for liars you need more, because the one that they have in common could be the liar.</p>

<h3>3. Two and a referee</h3>
<p>Let’s begin with something simpler. Two computers. One’s the boss, and he answers everybody. The other one’s the deputy, and the boss tells him everything, and says “done” only when the deputy’s got it, too. If the boss dies, the deputy takes over.</p>
<p>And who says that he’s dead? If everybody decides that for himself, then one customer talks to the old boss and another to the new one, and now there are two lists. So there’s a referee. Only he says who’s the boss, and each time that he changes his mind he gives it a new number.</p>

<h3>4. He isn’t dead at all</h3>
<p>And now the nasty one. The cable between the boss and the referee is cut. Only that one. The referee doesn’t hear from him any more, so he says: number 2, you’re the boss now.</p>
<p>But number 1’s alive, and he feels fine, and nobody’s told him. A customer asks him something. Does he answer?</p>
<p>Play it with three coffee cups before you read on. He <i>can’t</i>. He needs the deputy’s “got it” for everything that he says, even if somebody only wants to read. So he asks number 2. And number 2 says: “Sorry, I’m the boss.” And that’s it. He’s safe, because the old one needs the new one. Nobody had to find the cable.</p>

<h3>5. And the referee?</h3>
<p>What if <i>he</i> dies? As long as the two are well, nobody notices. They don’t need him. And then the boss dies, and there’s nobody who can name a new one. That’s it. It’s over.</p>
<p>You could have a referee for the referee. And one for him. You see where that leads.</p>
<p>So the referee has to be several computers himself, and they have to agree. And there’s nobody who tells <i>them</i> who’s in charge. So that’s what’s left, and that’s the real problem, and we’ll get to it in a few pages.</p>

<h3>6. Somebody’s on the line</h3>
<p>First there’s something else. Your computers talk to each other over cables that don’t belong to you, and there’s somebody sitting on one. What does it take to keep him out? Go down this list, and at each step think about what he can <i>still</i> do:</p>
${o.tab[0]}
<p>It’s like a game of chess. You encrypt it, so he can’t read it, but he can flip bits. You put a seal on it, so he can’t change anything, but he can send yesterday’s once more. You put a counter in. So he sends your own message back to <i>you</i>, and you think that it’s from the other one.</p>
<p>Every one of those was a real attack once, against somebody who’d thought that he was done.</p>

<h3>7. In front of everybody</h3>
<p>And how do two of them agree on a secret key, while he’s listening to every word? It sounds as if it can’t be done. It can, and it’s three lines:</p>
${o.pre[2]}
<p>Ana thinks of a number, and so does Bo. Neither of them says it. They only send what comes out when they use it as an exponent. And then each of them uses his own number on what the other one sent, and both have the same. And the one who’s listening has heard everything, p and g and A and B. He’d have to find out what Ana’s exponent was, and with really large numbers nobody in the world knows a quick way to do that.</p>
<p>It doesn’t tell Ana that it’s <i>Bo</i>, though. He could be sitting in the middle and doing it with both of them. For that you need the signatures underneath.</p>

<h3>8. A computer is its key</h3>
<p>So in Diaspora a computer doesn’t have a name, it <i>is</i> its public key. Each message is signed. Why not just a seal, with a key that both of them share? Between two, that’d do. But now Ana shows Cy a message and says, “look what Bo wrote”. And Cy can’t know. Ana has the same key, so she could have written it herself. With a signature, only Bo could.</p>
<p>And everything from the notary holds here. One way to write each message, and a label in front, and a counter. And then the order in which you look at it: first how large it is, then the signature, then the counter, and then whether it makes any sense right now. And only after all of that may you <i>change</i> anything.</p>

<h3>9. Nobody’s in charge</h3>
<p>And now the real thing. It’s called <b>Raft</b>, and it was made so that people could understand it. If everybody carries out the same commands in the same order, they all end up with the same thing. So all they need is to agree on one list.</p>
<p>One of them leads, for a while. The others hear from him regularly. If somebody doesn’t hear anything for too long, he raises the number of the term and says, “I’d like to lead. Who’s for me?” Everybody has one vote in each term. Whoever has more than half, leads.</p>
<p>The leader writes the command at the end of his list, and sends it to the others. When more than half have it, it’s decided. Only then’s it carried out, and only then does the customer hear “done”.</p>

<h3>10. Everybody wants to lead</h3>
${o.pre[1]}
<p>Two leaders in the same term, never. Not in two thousand, and not in two million. Each has one vote, and two majorities have somebody in common, and he’d have had to vote twice.</p>
<p>And <i>nobody</i>, that happens. Two of them lose patience at nearly the same moment, and the votes are split. Then they just try again, in the next term. And that’s why each of them waits a different time, by chance. Give all of them the same patience, and see how that goes.</p>

<h3>11. Ten thousand bad nights</h3>
<p>How do you <i>test</i> something like this? A real network breaks once a month, and never when you’re looking, and never twice in the same way.</p>
<p>So put all of the computers into one single program. And between them there’s a pile of messages that are on their way, and a random number decides what happens to each. It’s late. It’s lost. It comes twice. Somebody dies. All of it from one seed. And after each step you look at your second list: two leaders? Two different things in the same place?</p>
<p>If something’s wrong, you have the seed. And then you can watch the same accident a hundred times, in slow motion, until you understand it. It’s the best tool that there is for this. And it’s the same idea as the disk that crashes, and the clock that jumps. Take whatever makes your life hard, and make a function out of it.</p>
<p>It doesn’t prove that there’s nothing left. The people who made Raft wrote a proof, too.</p>

<h3>12. Why isn’t anything lost?</h3>
<p>Something’s decided, and the customer’s heard “done”. And then the leader dies. Could the new one not know about it?</p>
<p>It’s on more than half of them. And a new leader needs the votes of more than half. So there’s somebody who’s in both, and he knows about it. And there’s a rule: nobody votes for someone who knows less than he does himself. So whoever gets elected has it.</p>
<p>It’s so simple. And then there’s one trap, and even good people have walked into it. The new leader finds an old entry from an earlier term, and sees that more than half have it by now. May he say that it’s decided? No! Not by counting. He first has to get one of his <i>own</i> through, and then the older ones are decided along with it. Figure 8 in the paper shows how something that was confirmed disappears otherwise. Take an hour for it. Take a pencil.</p>
${more(`${a('https://raft.github.io/', 'The page about Raft')}, with an animation that you should play with, and the paper. Its figure 2 has the whole method on one page.`)}

<h3>13. And if anybody may join?</h3>
<p>You can’t vote then. Somebody would just turn up with a thousand names. Bitcoin’s answer is odd. Whoever wants to add a page to the book has to do work that burns electricity. So it doesn’t count how many names you’ve got, only how much computing power. And each page has the hash of the one before it, so if you want to change an old one you have to do the work for everything since then again.</p>
<p>It works. It’s slow, and it’s hungry. For three computers that know each other, you’ve got something much better.</p>
<p>And play it once, with three people and three sheets of paper, and one of them loses messages. Put one of them in another room. What can the one do who’s alone? And the other two?</p>

<h3>14. Saying it out loud</h3>
${ask('Explain Raft in three minutes.', 'Several servers keep the same log. Time’s divided into terms, and in each there’s at most one leader, because each server votes once and a majority’s needed. Commands go to the leader. He appends them and sends them to the others, and when a majority has one it’s committed and applied. If nobody hears from him for a while, there’s an election with random waiting times. Nobody votes for someone whose log is behind, so a new leader has everything that was committed. In a split, only the side with the majority goes on.', 'Why may a leader only commit entries of his own term by counting?')}
${ask('Why three or five servers, and not four?', 'A majority of four’s three, so four survive one failure, just like three. The fourth costs money and adds something that can break, and each command needs one more answer. Five have a majority of three and survive two. More than five hardly pays, since every command has to reach more of them.', 'Two data centers, and you’ve got five servers. How do you divide them up?')}
${ask('How do you test a distributed system?', 'In a simulator. All nodes run in one process, and the network, the clock and the crashes are driven by a random generator with a seed. After each step I check what must always hold. If it fails, the seed repeats it exactly. Then I break the code on purpose, to see that the test notices, and how soon. And later with real processes that I kill, because the simulator doesn’t know about real disks.', 'What have you found that way?')}`,
project: { name: 'Diaspora', goal: 'Several programs that agree on one list, although some of them crash and the network is cut: the masterpiece of the Rust part.', stages: [
 ['R4-1', 'two lists', '<p>Make your specification from those two lists. Who takes part, what it survives, what it doesn’t, and what it promises. Two pages at most.</p><p>And on the second page, write down what somebody could do who’s broken into <i>one</i> of them.</p>', ['It says clearly what an attacker can still do.']],
 ['R4-2', 'hello', '<p>Three processes on your machine, and each has its own key. They shake hands, they exchange signed messages, and after a restart they remember where they’d been. You’ve got all of that: the server with the lamps, the notary, and the store that survives.</p>', ['If a key’s unknown, he’s turned away.', 'After a restart no old message is taken a second time.']],
 ['R4-4', 'ten thousand seeds', '<p>Now Raft, and only in the simulator. Ten thousand seeds. Each one that ever failed stays, for ever, as a test.</p><p>Somewhere in there it’ll find a mistake that you’d never have thought of. Write that one down.</p>', ['In 10,000 runs there were never two leaders in the same term.', 'My README tells about a mistake that the simulator found.']],
 ['R4-5', 'shoot the leader', '<p>And now bring the two together. The three real processes run Raft. Somebody’s talking to the leader, and in the middle of that you kill him. Record it.</p><p>And then ten minutes in front of somebody who knows something about it, and then his questions.</p>', ['In the video the leader’s killed, and nothing’s lost.', 'I answered five questions from somebody who’d listened.']]] },
tasks: {
'R4-1': { title: 'What may happen, and what mustn’t', task: 'Several computers keep a list together, and nobody’s in charge for ever. Before you write any code, write down what may fail, and what’s guaranteed all the same. What does each of them know? What messages are there, and by what rules? And what could an attacker do?</p><p>Two lists on one sheet. “May happen.” “Must never happen.”',
  hints: ['If you assume that they may die but never lie, then say in plain words that a liar breaks your promises.'],
  done: ['It’s two to four pages, and there’s a table with the threats.'] },
'R4-6': { title: 'pbkv, parts 1 and 2', task: 'Two servers. One works, and the other one copies. If the first one dies, the second takes over. And the dangerous case is the one where both think that they’re the boss.</p><p>Copy the starter, and keep it for the next one. And then get out three coffee cups: the referee, the boss, and the deputy. The boss loses only his line to the referee. Who may still answer a customer?', teach: `
<p><b>Part 1</b> is the referee. <code>ViewServer</code> knows who’s the boss right now, and when it last heard from each of them. It makes one change per call at most. And it makes none at all until the present boss has said that he knows about the present view.</p>
<p><b>Part 2</b> is the other two. <code>PBServer</code> asks the referee regularly. It answers customers only if it’s the boss. It sends everything to the deputy first, reading too, and only then does it do it. And if there’s a new deputy it copies <i>everything</i> over, before it says that it knows about the new view. Before you write it, draw the case with the broken cable, with a line for each of the three, and mark who says no to what.</p>`,
  hints: ['The referee answers each time that somebody asks. So that’s how a server finds out.', 'Look after one customer at a time, and let the others stand in line.', 'For each request, remember what you answered. That’s what makes it safe when somebody asks twice, also after the boss has changed.'],
  done: ['6 of 6 for part 1 and 12 of 12 for part 2.', 'I have my drawing of the broken cable, and know which check failed first when I’d got it wrong.', 'I wrote down a chain of bad luck after which it never answers again, although two are alive, and why that’s the safe thing.'] },
'R4-9': { title: 'A bad night', task: 'Your design has a referee. What if he dies? Describe honestly what it can’t do, in under a page. Why does he have to wait until the boss has said that he knows, before he changes anything? What goes wrong without that? And what happens when <i>he’s</i> gone? What would one need in his place?</p><p>Tell it as the story of one bad night. 3:00. 3:01. 3:02. Who dies, and who believes what? The explanation comes out of that all by itself.',
  hints: ['Look at the check in the lab where everything has to be copied before he says that he knows.'],
  done: ['I wrote it before I looked at the list, and marked it afterwards.'] },
'R4-7': { title: 'pbkv, part 3', task: 'A line that nobody can read and nobody can change. And a public book in which nobody can spend the same money twice.</p><p>He can’t read your message. But he can send it a second time. What has to be in it, so that you notice? That’s your first field.', teach: `
<p>The exact format’s in the comments, so that the checker can compare your bytes with its own. It encrypts with AES-256-CTR, and the start value’s made from the counter. And then there’s an HMAC over the counter and what was encrypted. <code>open</code> looks at the seal before anything else.</p>
<p>In the book, each entry’s signed, with Node’s own Ed25519. Before you write <code>appendIfValid</code>, make a list: what’s each of its checks for? Forgery, sending it again, a coin that isn’t his, and spending it twice.</p>`,
  hints: ['The seal first, and then the counter. Otherwise a forged one could push your counter up.', 'A coin belongs to whoever got it last in the book. Or to whoever had it in the beginning.'],
  done: ['5 of 5 for part 3, and <code>node check_pbkv.mjs all</code> passes ten times in a row with new seeds.', 'I have my list of what each check is for.', 'I wrote down what this book still can’t prevent, if there’s nobody that everybody trusts.'] },
'R4-2': { title: 'Who are you?', task: 'One computer. It can show who it is, it exchanges signed messages, and after a restart it knows where it had been.</p><p>Two of them on your machine, and all they do is say hello and check each other’s signature. Then stop one, start it again, and see what it still knows.',
  hints: ['Each of them signs a random number that the <i>other one</i> has just made up. What could somebody do if he were allowed to choose it himself?', 'What he knows goes into your store. When does it have to be on the disk, before you answer or afterwards?'],
  done: ['There are tests that turn away a wrong signature, the same message again, one that’s too large and one that’s nonsense.', 'Two of them on one machine went on after one had been restarted.'] },
'R4-3': { title: 'The bad network', task: 'Real networks hardly ever fail, and never when you’re looking. So build one. All the computers are in a single program, and the trouble comes out of a random number that you can have again.</p><p>A list of messages that are on their way, and a random generator that picks the next one. Run it twice with the same seed. Is everything the same, down to the very last line? Don’t go on until it is.',
  hints: ['The network’s a heap: when it’ll arrive, and what. The seed decides about the times, what’s lost, and what comes twice.', 'Nobody in there may look at the real clock, or ask for a real random number.'],
  done: ['10,000 runs, and every promise was checked in each. Any seed that failed is a test now.', 'I watched one interesting run step by step.', 'I built in a mistake on purpose, and know how many runs it took.'] },
'R4-4': { title: 'Raft', task: 'The computers elect a leader, and he hands out the list. If he dies, they elect another one. Build it from that famous one page in the paper.</p><p>Only the election at first. Three of them, and no list at all. And the test: in each term there’s at most one leader, in a thousand runs. And only when that holds, the entries.', teach: `
<p>You may also take a library, if you can explain what it promises. But you’ll have missed the best part.</p>`,
  hints: ['What has to be on the disk before he answers somebody who wants his vote?', 'If you’re stuck for an hour, run that seed once more, and print each message.'],
  done: ['All the promises from figure 3 hold in 10,000 runs, with leaders who die and networks that are cut.', 'I tried the simple rule “the longest list wins”, and have a run in which that loses something that was confirmed.'] },
'R4-8': { title: 'With a pencil', task: 'Eleven questions about taking over, secret lines and public books.</p><p>To warm up. Of three, two are a majority. If the cable’s cut and it’s two here and one there, only one side can go on. And with four? Then a majority is three. Two here and two there, and nobody can do anything at all.',
  hints: ['In the first question it’s strictly <i>more</i> than 500 ms.'],
  done: ['I checked every answer, and for each miss I found the step where it went wrong.'] },
'R4-5': { title: 'Ten minutes', task: 'Ten minutes in front of somebody who knows something about it. What may fail, and what do you promise? How does it work? How did you test it? And what can’t it do? Afterwards, judge it yourself.</p><p>Write the last part first, what it can’t do. If you can say that without making excuses, people will believe the rest.',
  hints: ['Begin with what may fail. Everything else follows from that.'],
  done: ['I recorded it, and answered three questions from somebody else.'] }
}
});
}
}
