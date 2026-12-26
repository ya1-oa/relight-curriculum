// Part 6, rewritten from the first line to the last (CP-0044): E1 a storage engine, E2 data formats.
{
const { more, a, run, ask, tryit, talk, work, tb } = GROW, sh = t => `<pre>\n${t}\n</pre>`, eq = t => `<div class="scroll eq"><span>${t}</span></div>`;

/* ---------- E1 ---------- */
Object.assign(window.RES.E1, {
why: `Under every database lies a part that does only one thing: it stores keys with values, finds them again, and loses nothing when the power fails. This part is called a <b>storage engine</b>. You build one here, of the kind that is inside LevelDB, RocksDB and Cassandra. Its trick: it never changes a file. It only writes new ones, sorted, and tidies up in the background. This is called a log-structured merge tree, or <b>LSM tree</b>. The lab follows LevelDB’s own description of its files.`,
lesson: `
<h3>1. What R5 couldn’t do</h3>
<p>In the first stage of the project you write each change at the end of a file, and keep a dictionary in memory. (R5 builds this carefully. You don’t need it for what follows.) It is simple and quick. Where does it end?</p>
<ul><li><b>All keys must fit into memory.</b> With a billion keys they don’t.</li><li><b>You can’t ask for neighbours.</b> “All orders from March” means looking up every key, because a dictionary has no order.</li></ul>
<p>What if the file were <b>sorted</b>? Then March stands together. And you no longer need every key in memory. Cut the file into pieces of 4 KB, called <b>blocks</b>, and remember only the last key of each. For a file of 2 MB that is 512 keys. To find something, look there which block it must be in, and read this one block.</p>
${run('How many blocks are read to find “lamp”? And “lamb”, which isn’t there?', `
from bisect import bisect_left
words = sorted('''ant bee cat dog eel fox
gnu hen ibis jay kite lamp mole newt
owl pig'''.split())
blocks = [words[i:i + 4]
          for i in range(0, 16, 4)]
last = [b[-1] for b in blocks]
print('in memory:', last)

def find(key):
    i = bisect_left(last, key)
    if i == len(blocks): return False, 0
    return key in blocks[i], 1

print(find('lamp'), find('lamb'),
      find('zebra'))
`)}
<p>But now writing is hard. A new word in the middle would move everything behind it. A B-tree, as in B2, leaves gaps in its pages for this. The LSM tree does something bolder: <b>a file, once written, is never changed.</b> It works like this:</p>
<ol><li>A write goes to the end of a log, for safety, and into memory.</li><li>When the memory is full, sort it and write it out as a new file, a <b>table</b>. Now the log can be deleted.</li><li>From time to time, merge several tables into new ones, and delete the old ones.</li></ol>
<p>All large writing is now in a row, which disks like. The price: a key may stand in several tables. Everything in this module is about paying this price cleverly.</p>
${tryit('You search for a key. In which order do you look through memory and tables?', 'The newest first: memory, then the latest table, then older ones. The first hit is the right one, because later writes are in newer places.')}

<h3>2. Versions</h3>
<p>If a key can stand in several places, how do you know which one counts? Every write gets a number, always one larger than the last: its <b>sequence number</b>. An entry is then a key, a number and a value. Two entries with the same key are two <b>versions</b>, and the larger number is newer.</p>
<p><b>How do you delete</b>, if no file may be changed? You write one more entry: “lamp, number 7, deleted”. This is called a <b>tombstone</b>. Whoever searches finds it first, and knows that the key is gone, although older tables still contain a value.</p>
<p>Within a table, the entries are sorted by key, and for the same key the <b>newest first</b>. So somebody who reads from left to right meets the right one first and can stop.</p>
${run('What does a reader see now, and what does one see who began at number 4?', `
log = [(1, 'lamp', 'red'), (2, 'map', 'old'),
       (3, 'lamp', 'blue'), (5, 'lamp', None),
       (6, 'map', 'new')]
table = sorted(log,
    key=lambda e: (e[1], -e[0]))
for e in table: print(e)

def get(key, up_to=10**9):
    for number, k, value in table:
        if k == key and number <= up_to:
            return value

print('now :', get('lamp'), get('map'))
print('at 4:', get('lamp', 4),
      get('map', 4))
`)}
<p>The second line is a present that you get for nothing. Whoever remembers a number and ignores everything above it sees the store as it was at that moment, however much is being written. This is a <b>snapshot</b>. Backups use it, and B3’s readers, who never wait.</p>
${tryit('None means “deleted” here. Why must get tell “deleted” from “never heard of it” inside the store?', 'If one table says “deleted”, the search must stop. If it says “never heard of it”, the search goes on in older tables. For the user, both look the same in the end.')}

<h3>3. Inside a table</h3>
<p>A table is one file. This is how it is built, from the beginning to the end:</p>
${tb(['Part', 'Content'], ['data blocks', 'the entries, in order'], ['filter', 'says quickly which keys are certainly <b>not</b> here (section 4)'], ['index', 'the last key of each block, and where the block begins'], ['footer', 'always equally long: where filter and index are'])}
<p>Why does the most important part stand at the <b>end</b>? Because one writes from front to back, and knows only at the end where everything is. A reader begins at the end too: footer, index, filter. After these three reads he keeps them in memory.</p>
<p><b>Shared beginnings.</b> Neighbours in a sorted file look alike: <code>user:1001</code>, <code>user:1002</code>. So for each entry, write only how many letters it has in common with the one before, and the rest:</p>
${run('How many letters are saved? And how do you find the fourth word without the others?', `
words = ['user:1001', 'user:1002',
         'user:1010', 'user:2000']
last, out = '', []
for w in words:
    n = 0
    while n < min(len(w), len(last)) \\
            and w[n] == last[n]:
        n += 1
    out.append((n, w[n:]))
    last = w
print(out)
print(sum(map(len, words)), 'letters, now',
      sum(len(r) for _, r in out))
`)}
<p>You can’t: to read the fourth, you need the third, and for that the second. So every 16th entry is written out completely. Their places are noted at the end of the block. Search among these by halves (F2), and then read at most 16 entries on.</p>
<p><b>Small numbers</b> such as lengths are written with seven bits in each byte, and the top bit says whether another follows. 300 becomes <code>ac 02</code>. (You may know this from N1 or N4.)</p>
<p><b>A checksum for each block.</b> A table may lie on the disk for years. If a bit changes, nobody notices. A small number that was computed from the content shows it when the block is read. It is better to get an error than a wrong value.</p>
${tryit('Why is it better to put a checksum on every block than one on the whole file?', 'To check one for the whole file, you would have to read the whole file for each question. With one for each block, you check exactly what you have just read.')}

<h3>4. Knowing where not to look</h3>
<p>The most expensive question is for a key that <b>doesn’t exist</b>. It could be in any table, so all of them have to be asked. This happens often: “is this name still free?”.</p>
<p>There is a wonderful little structure for that, the <b>Bloom filter</b>. It answers “certainly not here” or “perhaps”. It works like this. Take a row of bits, all 0. For each key, compute some places from its hash, and set these bits to 1. To ask for a key, look at its places. If only one of them is 0, the key was never entered. If all are 1, it <b>may</b> have been, since other keys could have set them.</p>
${run('100 keys are entered. How many of 10,000 strangers are let through by mistake?', `
import hashlib
def places(key, m, k):
    h = hashlib.sha256(key.encode())
    h = h.digest()
    a = int.from_bytes(h[:8], 'big')
    b = int.from_bytes(h[8:16], 'big')
    return [(a + i * b) % m
            for i in range(k)]

for per_key in (4, 10, 16):
    m = 100 * per_key
    k = max(1, int(per_key * .69))
    bits = [0] * m
    for i in range(100):
        for p in places(f'key{i}', m, k):
            bits[p] = 1
    wrong = sum(
        all(bits[p] for p in
            places(f'other{i}', m, k))
        for i in range(10000))
    print(per_key, 'bits,', k, 'places:',
          wrong / 100, '%')
`)}
<p>With 10 bits for each key, whatever its length, about 1 in 100 passes by mistake. The formula: with n keys, m bits and k places, a bit is still 0 with a chance of about e<sup>−kn/m</sup>. So all k places are 1 with</p>
${eq('(1 − e<sup>−kn/m</sup>)<sup>k</sup>')}
<p>For 10 bits and k = 6 that is 0.84%. The best k is 0.69 times the number of bits per key. (0.69 is ln 2, from F2.) Two hash values are enough for all places: a, a + b, a + 2b, and so on.</p>
<p>What does it bring? We measured our solution, in blocks read for each question, with two policies that come in section 6:</p>
${tb(['', 'Leveled', 'Tiered'], ['the key exists, with filter', '1.04', '1.03'], ['the key exists, without', '4.9', '4.8'], ['it doesn’t exist, with filter', '<b>0.05</b>', '<b>0.05</b>'], ['it doesn’t exist, without', '5.4', '5.0'])}
<p>A filter helps only for single keys. For “all from March” it can say nothing.</p>
${tryit('Can you remove a key from a Bloom filter by setting its bits to 0?', 'No. Other keys may use the same bits, and they would then be “certainly not here”, which is false. In a table that never changes, nobody needs to remove anything.')}

<h3>5. What a merge may throw away</h3>
<p>Tables have to be merged, or there will be more and more. Merging itself is easy, because all are sorted: compare the first entry of each, take the smallest, go on (F3). Only one entry of each table has to be in memory, so tables of any size can be merged.</p>
<p>The thinking is in <b>what you leave out</b>. For each key, look at its versions, the newest first:</p>
<ul><li>The newest stays, because everybody without a snapshot sees it.</li><li>An older one stays if some snapshot still sees it. That is so if the number of the snapshot lies between this version and the next newer one.</li><li>All others can go.</li></ul>
<p><b>And the tombstones?</b> They have done their work if nothing is left that they hide. Here lies the most dangerous mistake of the whole module:</p>
${run('The merge drops a tombstone too early. What does the user see afterwards?', `
new  = {'lamp': 'deleted'}
mid  = {'map': 'x'}
old  = {'lamp': 'red'}      # not merged

def get(key, tables):
    for t in tables:
        if key in t:
            v = t[key]
            return None if v == 'deleted' \\
                else v

print('before:', get('lamp',
                     [new, mid, old]))
merged = {**mid, **new}
careless = {k: v for k, v in
            merged.items() if v != 'deleted'}
print('after :', get('lamp',
                     [careless, old]))
`)}
<p>The lamp is back. Somebody has deleted his data, and weeks later it is there again. This mistake is hard to find, because it appears only after certain merges. So a tombstone may go only if <b>no older table outside of this merge can contain the key</b>. To check this, compare with the first and the last key of each older table. That is sometimes too careful, and never wrong.</p>
${tryit('There are versions 9, 6 and 2 of a key, and one snapshot with the number 7. Which stay?', '9, as the newest. 6, because the snapshot 7 sees it. 2 can go: whoever could see it sees 6 instead.')}

<h3>6. Which tables to merge</h3>
<p>Until now there was only one right way. Here there is a choice, and it decides how the store behaves. Three costs are in competition:</p>
<ul><li><b>Writing:</b> how many bytes go to the disk for each byte of the user? Every merge writes again what was there already.</li><li><b>Reading:</b> how many places must be looked at for a question?</li><li><b>Space:</b> how many bytes lie on the disk for each byte that is still valid?</li></ul>
<p>There are two basic ways, called policies.</p>
<p><b>Leveled.</b> The tables are arranged in levels. New ones go to level 0 and may overlap there. In all other levels no two tables overlap, and each level may be ten times as large as the one above. If a level is too full, take one of its tables, and merge it with those of the next level that it overlaps. So a reader asks <b>one</b> table in each level at most. The price: one table meets about ten in the next level, and all of them are written again.</p>
<p><b>Tiered.</b> Wait until there are, for example, four groups of tables in a level, and merge them into one for the next level. What is already there isn’t touched. So each byte is written only about once for each level. The price: there are more places to look, and old versions stay for longer.</p>
<p>Our solution in the same test, with a factor of 4 in place of 10:</p>
${tb(['', 'Leveled', 'Tiered'], ['bytes written for each byte of the user', '7.7', '<b>4.2</b>'], ['space, on average', '<b>1.4</b>', '2.3'], ['space at worst, during a merge', '<b>1.7</b>', '3.9'])}
<p>The last line is important when you buy a disk: a merge first writes the new tables, and only then deletes the old ones.</p>
<p>No choice is best in all three. A paper from Facebook (Dong and others, 2016) says that one can’t reduce all of them together, and explains why the company chose to save space.</p>
<p><b>A lucky case:</b> if keys arrive in rising order, such as times, new tables overlap with nothing. Then they can simply move down a level, without being written again.</p>
${tryit('Which policy for: (a) values from sensors, written all the time and rarely read; (b) a shop’s articles, read all the time and rarely changed?', '(a) tiered, since writing is what counts. (b) leveled, since questions have fewer places to look, and it needs less space.')}
${more(`${a('https://github.com/google/leveldb/blob/main/doc/impl.md', 'how LevelDB is built')}, by its authors: four pages that you will understand after this module.`)}

<h3>7. Changing the list</h3>
<p>The store has to know which tables are valid at the moment. That is a list, in a small file. A merge replaces several tables at once: three old ones go, two new ones come. If the power fails in the middle, the list must be the old one or the new one, and never a mixture.</p>
<p>You know the trick from N4: write the new list to another file, and rename it. The <b>order</b> of all steps matters:</p>
<ol><li>Write the new tables. Call <code>fsync</code>, which waits until the data is really on the disk.</li><li>Do the same for the <b>folder</b>. A file whose name is lost can’t be found.</li><li>Write the new list, fsync, rename, and fsync the folder.</li><li>Only now delete the old tables and the old log.</li></ol>
<p>Go through it with a finger: after each step, imagine that the power fails. After 1 or 2 there are files that no list mentions. They do no harm. At the next start they are found and deleted. After 3 the new list is valid, and the old tables are the ones that are too many.</p>
${run('The four steps in a wrong order. After which step does a power cut destroy data?', `
def check(steps):
    disk, listed = {'old'}, 'old'
    for s in steps:
        if s == 'write new': disk.add('new')
        if s == 'new list': listed = 'new'
        if s == 'delete old':
            disk.discard('old')
        ok = listed in disk
        print('  ', s.ljust(11),
              'fine' if ok else 'DATA LOST')

print('right')
check(['write new', 'new list',
       'delete old'])
print('wrong')
check(['write new', 'delete old',
       'new list'])
`)}
<p><b>Somebody is still reading.</b> A long question began before the merge, and is still going through the old tables. If you delete them, it fails. So it holds on to the list with which it began. A table is deleted only when no list that is still in use mentions it.</p>
${tryit('Why is fsync slow, and why don’t you simply leave it out?', 'It waits for the real disk and not only for the memory of the system. Without it, everything looks right until the first power cut. Then the list may be there and the tables not, because the system wrote them in another order.')}

<h3>8. What stays behind</h3>
<p>Three things surprise everybody who runs such a store for the first time.</p>
<p><b>Deleting needs space.</b> You delete half of your data because the disk is full, and it gets even fuller. Of course: each deletion writes a tombstone. The space comes back only when the tombstone meets the old version in a merge.</p>
<p><b>Old versions can stay for a very long time.</b> We took eight snapshots of a small store and then released them. Then we wrote 12,000 more entries to the same 800 keys. The tables still had 7.7 times the size of the valid data. Why? The new writes were merged with each other in the upper levels. These never became full, so nothing was pushed down to where the old versions lay. New keys all over the range solved it.</p>
<p><b>Writing can come to a stop.</b> If data arrives faster than it can be merged, level 0 grows, and every question gets slower. So the store has to slow down the writer on purpose. In the lab, a merge happens inside the write that causes it. So most writes are fast, and now and then one takes very long. Look at the slowest of a thousand, and not only at the average.</p>
${tryit('Your store is quick on average, but 1 write in 1,000 takes 200 ms. Who notices?', 'Every page that writes many times. With 50 writes for a page, about one page in 20 meets a slow one. That is why one looks at the 99th or 99.9th percentile (C4).')}

<h3>9. LSM tree or B-tree</h3>
<p>Most databases use one of the two. This is how they compare:</p>
${tb(['', 'B-tree (B2)', 'LSM tree'], ['a write', 'changes a page in its place, after a log', 'is only appended, and paid for later in merges'], ['one key', 'one way down from the top', 'several tables, but the filters exclude most'], ['a range', 'along the leaves', 'all levels merged together'], ['space', 'pages with gaps, between half and two thirds full according to Dong and others', 'full blocks, but old versions'], ['deleting', 'makes room in the page', 'writes a tombstone'])}
<p>As a first rule: much writing speaks for the LSM tree, and much reading for the B-tree. But this is a tendency and not a law. Measure with your own data.</p>

<h3>10. How you know it is right</h3>
<p>The checker doesn’t use a real disk. It has one in memory that can cut the power at any step. What was synced is still there afterwards. Of the rest it keeps any part, sometimes with a changed bit. Names may be missing too. That is harsher than many real disks. Afterwards every confirmed write must be there, and an unconfirmed one completely or not at all.</p>
<p>So the test can do in a second what would take you years with a real plug. Remember this idea: <b>build the disaster as a function</b>, and call it a thousand times.</p>
<p>We don’t compare with LevelDB itself, because the file formats differ. All numbers above come from a small store with tables of 4 KB. With real sizes and disks they will be different.</p>

${work([
 '<b>Feel fsync.</b> Write 1,000 small entries, once with <code>os.fsync</code> after each and once without. How large is the factor on your machine?',
 '<b>Bring a key back from the dead.</b> In your lab solution, drop tombstones always. How long does the checker need to find it?',
 '<b>Filters, too small.</b> Give the filter 2 bits for each key. How many blocks does a question for a missing key read now?',
 '<b>Look at the slow ones.</b> Measure 100,000 writes, and print the average, the 99th percentile and the slowest.'], [
 'Draw the tables of a store after these writes, with a memory for three entries: a, b, c, a, d, delete b, e, a, f. Then merge the first two.',
 'Compute the size of a Bloom filter for 10 million keys with 1% mistakes. Does it fit into your phone’s memory?',
 'Choose a policy for the data of an app that you use, and give reasons with the three costs.'])}
${talk(
 ask('How does an LSM tree work?', 'Writes go to a log and into memory. When the memory is full, it is written out as a sorted file that never changes. In the background, files are merged, and old versions disappear. A read looks at memory first and then at the files from new to old, and a Bloom filter for each file excludes most of them. So writing is quick, and the price is paid in merging.', 'What happens to a deleted key? What does the store do if merging is too slow?'),
 ask('What is a Bloom filter, and what is it not good for?', 'A row of bits that says for a key “certainly not in here” or “perhaps”. With ten bits for each key it is wrong about one time in a hundred, always in the harmless direction. It saves disk reads for keys that don’t exist. It can’t list its keys, can’t delete, and doesn’t help with ranges.', 'How do you choose the size? What if more keys come than planned?'),
 ask('How do you make sure that data survives a power failure?', 'I write to a log first and call fsync before I say “stored”. Files that replace others are written under another name, synced, and then renamed, and the folder is synced too. Each record has a checksum, so that a half-written end is recognised. And I test it: a simulated disk that loses everything unsynced at a random step.', 'What does fsync cost, and how can several writes share one?'))}
`});

/* ---------- E2 ---------- */
Object.assign(window.RES.E2, {
why: `A program writes a file. Next year a newer version of the program has to read it. And while you update your servers one after the other, old and new versions send each other messages for hours. How do you write data so that this works? The first half of the module shows two answers: Protocol Buffers from Google, and Avro. The second half turns a table on its side and stores it by column, as Parquet does. Then many questions read only a hundredth of the file. The lab builds all three from their specifications.`,
lesson: `
<h3>1. Two directions</h3>
<p>Your app sends orders to a server: <code>{"id": 7, "city": "Rome"}</code>. Now you add a field, the price. You update ten servers one after the other. During this hour, two things happen:</p>
<ul><li>A <b>new</b> server gets an <b>old</b> order, without a price. It must be able to live with that. This is called <b>backward compatible</b>.</li><li>An <b>old</b> server gets a <b>new</b> order, with a field that it has never heard of. It must not fall over it. This is called <b>forward compatible</b>.</li></ul>
<p>The first is easy, because you are writing the new program anyway. The second is hard: the old program is already running, and you can’t change it any more. So the format must be ready for it from the first day.</p>
<p>JSON can do both. Each field stands there with its name, and a program can ignore names that it doesn’t know. But this costs space: the word “city” stands a million times in a file with a million orders. We wrote 100,000 orders with an id, a city, a note of 30 letters and a price:</p>
${tb(['Format', 'Bytes'], ['JSON, one object in each line', '9,388,832'], ['Protocol Buffers', '4,898,393'], ['Avro', '4,399,209'], ['our file with columns', '5,053,728'])}
<p>The last number looks disappointing. Its strength lies elsewhere, as you will see in section 7.</p>
${tryit('You remove a field that nobody needs any more. In which direction can this hurt?', 'Forward: an old program gets data in which the field is missing. If it relies on the field, it fails. So first bring out a version that can live without it, everywhere, and only then stop sending it.')}

<h3>2. Names become numbers</h3>
<p>Protocol Buffers begins with a description, the <b>schema</b>. Both sides have it:</p>${sh(`message Order {
  int64  id    = 1;
  string city  = 2;
  double price = 3;
}`)}
<p>The numbers aren’t values. They are the short names of the fields. In the data only the number appears, and never the word “city”.</p>
<p>Now the clever part. In front of each value stands one small number, the <b>tag</b>. It contains two things: which field this is, and <b>how one finds its end</b>. The second is called the <b>wire type</b>:</p>
${tb(['Wire type', 'How to find the end', 'Used for'], ['0', 'a number with 7 bits in each byte', 'whole numbers, true and false'], ['1', 'exactly 8 bytes', 'double'], ['2', 'first a length, then that many bytes', 'text, or another message inside'], ['5', 'exactly 4 bytes', 'float'])}
<p>The tag is computed as field number · 8 + wire type. Take field 2, a text: 2 · 8 + 2 = 18, or <code>12</code> in base 16.</p>
${run('The old reader knows only fields 1 and 2. What does it do with field 3?', `
def varint(d, i):
    n = shift = 0
    while True:
        b = d[i]; i += 1
        n |= (b & 127) << shift
        shift += 7
        if b < 128: return n, i

def read(d, known):
    i = 0
    while i < len(d):
        tag, i = varint(d, i)
        field, kind = tag >> 3, tag & 7
        if kind == 0: v, i = varint(d, i)
        elif kind == 2:
            n, i = varint(d, i)
            v, i = d[i:i + n], i + n
        else:
            n = {1: 8, 5: 4}[kind]
            v, i = d[i:i + n], i + n
        print(known.get(field, 'unknown, '
                        'stepped over'), v)

data = bytes.fromhex(
    '08 ac02 12 04 526f6d65 1a 03 616263')
read(data, {1: 'id', 2: 'city'})
`)}
<p>The reader has never heard of field 3. But the tag tells it where the field ends. So it steps over it and goes on. This one small number makes the format ready for the future.</p>
<p><b>Negative numbers</b> have a trap. −1 has all 64 bits set, and in groups of seven that is ten bytes. If you expect negative numbers, use the type <code>sint64</code>. It counts zigzag: 0, −1, 1, −2, 2 become 0, 1, 2, 3, 4. So small numbers stay short in both directions.</p>
<p>The reader is generous on purpose. Fields may come in any order. If one comes twice, the last one counts.</p>
${tryit('What does the byte 1d mean at the place of a tag?', '1d is 29. 29 / 8 = 3, remainder 5. So field 3, with the wire type 5: four bytes follow.')}

<h3>3. Don’t lose what you don’t understand</h3>
<p>An old server gets an order, corrects the city, and stores it again. What about the price, which it doesn’t know? If it writes only the fields that it knows, the price is gone. Nobody has deleted it, and no error was reported. Days later somebody wonders why some orders are free.</p>
<p>So a careful program keeps the bytes of unknown fields, and writes them out again unchanged. Protocol Buffers does this. But you can still lose them in two ways, and the documentation warns of both: if you turn the message into JSON and back, or if you copy it field by field into a new one.</p>
<p>The rule is good for all your programs: <b>change what you know, and pass on what you don’t.</b></p>
${tryit('Your program reads a settings file in JSON, changes one value and writes it back. What should it do with settings that it doesn’t know?', 'Keep them. So don’t read the file into an object with fixed fields, but change the value in the dictionary as it was read. Otherwise an older version of your program deletes the settings of a newer one.')}

<h3>4. Which changes are safe</h3>
<p>Now you can decide yourself which changes are allowed. Always ask: what is on the wire, and what does each side make of it?</p>
${tb(['Change', 'Safe?', 'Why'], ['add a field with a new number', 'yes', 'old programs step over it, new ones notice that it is missing'], ['remove a field', 'yes, <b>if its number is never used again</b>', 'otherwise old data is read as the new field'], ['rename a field', 'yes', 'the name isn’t in the data (only in JSON made from it)'], ['give a field another number', '<b>no</b>', 'that is removing one and adding another'], ['int32 becomes int64', 'with care', 'an old reader cuts off large numbers, without an error'], ['int32 becomes sint32', '<b>no</b>', 'the same bytes now mean other numbers'])}
${run('Field 3 was “discount in percent”, and is now used for “price in cents”. What does an old order cost?', `
old_order = {1: 7, 3: 20}     # 20 percent
new_schema = {1: 'id', 3: 'price_cents'}
print({new_schema[k]: v
       for k, v in old_order.items()})

def zigzag(n):               # sint32
    return n // 2 if n % 2 == 0 \\
        else -(n + 1) // 2
for n in (4, 5, 100):
    print('written as int32:', n,
          ' read as sint32:', zigzag(n))
`)}
<p>The dangerous changes have one thing in common: <b>nothing fails.</b> The program goes on, with wrong values. In Protocol Buffers you can write <code>reserved 3;</code>. Then nobody can use this number again by mistake.</p>
${tryit('“status” was yes or no. You now need three values. What is the safest way?', 'A new field with a new number, for example state. For a while, write both, and let new programs read the new one if it is there. It is the same plan as for a column in B3.')}

<h3>5. No numbers at all</h3>
<p>Avro asks: why write numbers? If I know exactly how the data was written, the values alone are enough, one after the other. So a record in Avro is <b>only</b> its values. That is why it was the smallest in our table.</p>
<p>But without the description nobody can read a single byte. So with Avro there are always <b>two</b> schemas: the <b>writer’s</b>, with which the data was written, and the <b>reader’s</b>, which says what your program wants to have. They are compared by <b>name</b>:</p>
<ul><li>A field that only the writer has: read it and throw it away. (You must read it, or you don’t know where it ends.)</li><li>A field that only the reader has: take its default value. If there is none, that is an error.</li><li>A field with a new name: the reader’s schema can give an <b>alias</b>, “formerly called …”.</li><li>Some types may grow, such as int to long, and long to double.</li></ul>
${run('The writer had id, note and city. The reader wants city, id and price. What does he get?', `
writer = ['id', 'note', 'city']
values = [7, 'fragile', 'Rome']
reader = {'city': None, 'id': None,
          'price': 0}   # name: default
NEEDED = None

def resolve(writer, values, reader):
    got = dict(zip(writer, values))
    out = {}
    for name, default in reader.items():
        if name in got:
            out[name] = got[name]
        elif default is NEEDED:
            return f'error: no {name}'
        else:
            out[name] = default
    return out

print(resolve(writer, values, reader))
print(resolve(writer[:2], values, reader))
`)}
<p>Where does the reader get the writer’s schema from? In a file, it stands once at the beginning, for all the records. A single message can begin with a <b>fingerprint</b> of the schema, eight bytes, and both sides have a list in which they look it up.</p>
<p><b>Which way is better?</b> If many equal records lie together in a file, Avro’s: the schema costs nearly nothing. If single messages go between programs that are updated at different times, the numbers in the data are simpler.</p>
${tryit('You add a field without a default to the reader’s schema. What happens to all old files?', 'They can’t be read any more, since the reader doesn’t know what to put there. So always give a new field a default.')}

<h3>6. Asking before it breaks</h3>
<p>Two schemas lie before you. You can now find out, <b>before</b> you bring out anything, whether everything that the writer could ever write can be read. No data is needed. In the lab this is the function <code>can_read</code>. A project can run it automatically whenever somebody changes a schema. Then the mistake is found on Tuesday morning, and not on Friday evening by the customers.</p>
<p>The check must think of everything that is <b>possible</b>. If the writer’s field is “a number or nothing”, and the reader wants a number, then the answer is no. Even if a value is there in 99 of 100 records.</p>
<p><b>A strange rule, and what it teaches.</b> In Avro a field can have several types, a <b>union</b>. The specification says: take the first type in the reader’s list that fits. Let the list be “double or int”. A 5 was written as an int. An int fits a double, and double stands first. So the reader gets 5.0, although both schemas are equal. Avro’s own program for Java does it differently, and its comment admits that this contradicts the specification and is kept because others rely on it. The lab follows the specification. For your own formats: a rule becomes permanent on the day when somebody relies on it, also if it was a mistake.</p>
${tryit('In which place of a project would you run such a check?', 'With the tests, whenever somebody proposes a change. It compares the new schema with all versions that are still in use, in both directions, and refuses the change if one of them can’t be read.')}

<h3>7. The table on its side</h3>
<p>Until now a record always stood together: id, city, note, price; id, city, note, price. That is right if you want one order. But what about: “what is the average price?”. You need one column, and read all four.</p>
<p>So turn the table on its side. First all ids, then all cities, then all notes, then all prices:</p>
${run('How many of the bytes must be read for the average price?', `
rows = [(i, ['Rome', 'Oslo'][i % 2],
         'please ring twice', i % 90)
        for i in range(1000)]
by_row = [str(v) for r in rows for v in r]
total = sum(map(len, by_row))
prices = [str(r[3]) for r in rows]
only = sum(map(len, prices))
print('by row   :', total)
print('by column:', only,
      f'= {100 * only / total:.0f}%')
print(sum(map(int, prices)) / 1000)
`)}
<p>In our table with 100,000 orders it looked like this:</p>
${tb(['Question', 'Bytes read', 'Share of the file'], ['all prices', '800,700', '16%'], ['all cities', '29,301', '<b>0.6%</b>'], ['the prices of 1,000 orders in a row of ids', '16,014', '0.3%'], ['one whole order', '50,314', '1%'])}
<p>With Avro, each of the first two would read all 4.4 MB. The last line shows the other side. For <b>one</b> order with 45 bytes, one has to read a whole piece of every column. So columns are good for questions about many rows, and bad for a single one.</p>
<p>And why do the cities need so little? There are only four. That is the next section.</p>
${tryit('A shop’s website shows one article. The boss wants the turnover for each month. Which form for which?', 'The website: by row, for example in an ordinary database. The boss: by column. That is why many companies keep the same data twice, and copy it at night.')}

<h3>8. Few values, many times</h3>
<p>In one column all values are alike, and that makes it easy to write them shorter. Three ideas, one on top of the other:</p>
<p><b>A dictionary.</b> Write each different value only once, and then for each row only its number. With four cities the numbers go from 0 to 3.</p>
<p><b>Packing.</b> Numbers from 0 to 3 need only 2 bits. So four of them fit into one byte. Parquet always takes groups of eight, because eight numbers with w bits are exactly w bytes.</p>
<p><b>Runs.</b> If the same number comes 500 times in a row, write “500 times 2”.</p>
${run('How many bytes does the column need: as text, packed, and sorted with runs?', `
from itertools import groupby
names = ['Bern', 'Oslo', 'Rome', 'Wien']
col = [names[i * 7 % 13 % 4]
       for i in range(10000)]
print('text  :', sum(map(len, col)))
numbers = [names.index(c) for c in col]
packed = len(col) * 2 / 8
print('packed:', int(packed) + 16)

def runs(xs):
    return [(k, len(list(g)))
            for k, g in groupby(xs)]
print('runs  :', len(runs(numbers)))
print('sorted:', runs(sorted(numbers)))
`)}
<p>After sorting, the whole column is four pairs. So the order of the rows in a file can be worth more than any compression.</p>
<p>Parquet mixes packing and runs, and the writer decides piece by piece. Each piece begins with a number whose lowest bit says which it is.</p>
<p><b>Missing values</b> get a list of their own, with a 0 or a 1 for each row, written in the same way. So a column that is nearly always empty costs nearly nothing. And if nearly all values are different, such as notes, a dictionary makes it longer. Then the writer doesn’t use one, and says so at the beginning.</p>
${tryit('A column has 300 different values. How many bits does each row need?', '9, since 2⁸ = 256 is too few, and 2⁹ = 512 is enough.')}

<h3>9. Groups, and what may be skipped</h3>
<p>If really all ids came first, one couldn’t write anything before the last row is known. So the rows are cut into <b>groups</b>, for example of 10,000. Within a group, each column stands by itself. At the end of the file is a description: where does each piece begin, and what are its <b>smallest and largest</b> values?</p>
<p>These two numbers are worth gold. The question is <code>price &gt; 500</code>, and the largest price of a group is 400. Then you needn’t read this group at all.</p>
${run('The same question, on sorted and on shuffled rows. How many groups are read?', `
import random
random.seed(1)
ids = list(range(100000))
def groups_read(ids, low, high, n=1000):
    count = 0
    for i in range(0, len(ids), n):
        g = ids[i:i + n]
        if max(g) >= low and min(g) <= high:
            count += 1
    return count
print('sorted  :',
      groups_read(ids, 5000, 5999))
random.shuffle(ids)
print('shuffled:',
      groups_read(ids, 5000, 5999))
`)}
<p>One group or all hundred, for the same question. In our file it was 16,014 bytes in place of 1,601,400. So sort by what people ask for most often.</p>
<p><b>A bound may be loose, but never wrong.</b> The largest value may be a long text, and you don’t want to store it completely. Can you take the first 16 letters? For the smallest value yes, since a beginning is never larger than the whole. For the largest one no: <code>lamp</code> is smaller than <code>lamps</code>, and then the group would be skipped although it contains the word. So make the last letter one larger: <code>lamq</code>. This is larger than everything that begins with <code>lamp</code>. (If the last byte is already 255, it can’t get larger. Then drop it, and take the one before. If nothing is left, there is no bound.)</p>
<p>Two more rules. Read first only the columns that stand in the condition. If no row fits, you don’t need the others. And a comparison with a missing value is never true, not even <code>=</code>, as in SQL.</p>
${tryit('A group has prices from 100 to 900. The question is price = 500. Must it be read?', 'Yes. 500 could be in it, but needn’t be. The two numbers can only exclude, as with the Bloom filter from E1.')}

<h3>10. Rows or columns</h3>
${tb(['', 'By row', 'By column'], ['write one record', 'append it', 'impossible alone: collect a group first'], ['read one record', 'one place', 'one place for each column'], ['read one column of all', 'everything', 'only this column'], ['size', 'names, numbers or nothing', 'equal things together, so much can be saved'])}
<p>Many systems use both. New data goes into a form by rows, or into a log. Later it is turned into columns, group by group, in the background. It is the idea of E1 again: write quickly now, and tidy up later.</p>

<h3>11. How you know it is right</h3>
<p>Part 1 is tested with the examples from Google’s documentation, and part 3 with the one from Parquet. We also compared our own solution with other people’s programs. For 1,500 random messages, it wrote the same bytes as Google’s library for Python. For 9,000 damaged messages, both decided alike, except in two cases that the lab sees more strictly. For about 54,000 pairs of Avro schemas, it agreed with the library fastavro, with one known exception.</p>
<p>Our file with columns is not a Parquet file. It has the same ideas, but no compression and no tables inside of tables.</p>
${more(`${a('https://protobuf.dev/programming-guides/encoding/', 'Protocol Buffers: encoding')}, ${a('https://avro.apache.org/docs/', 'Avro')} and ${a('https://parquet.apache.org/docs/', 'Parquet')}.`)}

${work([
 '<b>Read foreign bytes.</b> If you have Google’s tool <code>protoc</code>: <code>protoc --decode_raw &lt; file</code> shows a message without its schema. What can you find out, and what not?',
 '<b>Break it on purpose.</b> Write 100 records, use the number of a removed field again, and read the old records with the new schema. Is there an error?',
 '<b>Sorting.</b> Take a table of 10,000 rows, and store it sorted by each of its columns in turn. Which order gives the smallest file?',
 '<b>gzip.</b> Compress the JSON file and the file with columns. Which one gains more, and why?'], [
 'Write the schema for the data of an app that you use, for Protocol Buffers. Then plan three changes, and check each with the table in section 4.',
 'Decode by hand: <code>08 96 01 12 02 68 69</code>. (The answer: field 1 is 150, and field 2 is “hi”.)',
 'Explain to somebody who knows only Excel why “by column” can be a hundred times quicker.'])}
${talk(
 ask('How do you change a message format while old and new services are running?', 'Only add fields, always with a new number and a default. Old services step over what they don’t know, and must pass it on. If something has to be removed, first make all readers able to live without it, then stop writing it, and never use the number again. If the meaning changes, it is a new field. And a check compares every new schema with all versions in use.', 'What do you do if it was done wrong already and the data is stored?'),
 ask('JSON or Protocol Buffers?', 'JSON if people read it, if browsers are on the other side, or if the interface is public: everybody can use it at once. Protocol Buffers if there are many messages between my own services: about half the size in my test, faster to read, and the schema is a contract that can be checked. The price is a schema to share and bytes that nobody can read in a log.', 'What does gzip change in that comparison?'),
 ask('Why are analytical databases organised by column?', 'Because such questions touch many rows and few columns. Only these columns are read. Equal values stand together, so dictionaries and runs make them very small. And each block knows its smallest and largest value, so whole blocks can be skipped. For single records they are bad, since each column has to be visited. So they are used beside a database with rows.', 'How does new data get into it?'))}
`});
}
