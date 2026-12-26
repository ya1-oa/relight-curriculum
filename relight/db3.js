// Part 6, rewritten from the first line to the last (CP-0044): E3 copies that disagree, E4 time and order.
{
const { more, a, run, ask, tryit, talk, work, tb } = GROW, sh = t => `<pre>\n${t}\n</pre>`, eq = t => `<div class="scroll eq"><span>${t}</span></div>`;

/* ---------- E3 ---------- */
Object.assign(window.RES.E3, {
why: `Important data is stored on several machines, so that nothing is lost when one breaks. But then a new question arises. A cable between two cities is cut, and people on both sides go on working. Each side now has another truth. What do you do when the cable is repaired? In this module you build a store in which every copy may be changed at any time, and in which nothing gets lost when they meet again. The model is Dynamo, which Amazon built for its shopping carts, after its paper from 2007.`,
lesson: `
<h3>1. Two ways to have copies</h3>
<p>A shopping cart is stored on three servers. The line to one of them breaks. A customer can still reach this one, and puts a book into her cart. What should the lonely server do? There are two honest answers:</p>
<ul><li><b>“No.</b> I can’t ask the others, so I can’t be sure.” All copies stay equal, but the customer has to wait. (R4 builds this way, with a leader.)</li><li><b>“Yes.</b> I’ll write it down, and we sort it out later.” The customer goes on, but for a while the copies are different.</li></ul>
<p>Neither is better in itself. It depends on the data. A shop would rather take a book too many into the cart than send a customer away. But the same seat in a theatre must not be sold twice.</p>
<p>This module is about the second answer. It is often called <b>eventual consistency</b>: if nobody writes any more and all messages have arrived, all copies are equal. Notice what this sentence doesn’t say: <b>when</b>. All the difficulties are in the time until then.</p>
${tryit('Yes or no: likes on a photo; the last ticket; a note in your own diary app; the balance at a cash machine?', 'Likes: yes, nobody is harmed. The last ticket: no. The diary: yes, or it would be useless in the underground. The cash machine: many banks say yes for small amounts, and accept the small risk. So the answer is a business decision.')}

<h3>2. W, R and N</h3>
<p>Each key is stored on N servers, for example 3. They are called its <b>homes</b>. A write is “done” when W of them have confirmed it. A read asks all, and waits for the answers of R.</p>
<p>Take N = 3, W = 2, R = 2. Two of three have the new value. You ask two of three. Can you ask only servers without it? No, there is only one of those. At least one of your two has it. In general: <b>if W + R is larger than N, the two groups share at least one server.</b></p>
${run('How often does a read miss the last write, if W + R isn’t larger than N?', `
from itertools import combinations
def misses(N, W, R):
    servers = range(N)
    all_, bad = 0, 0
    for w in combinations(servers, W):
        for r in combinations(servers, R):
            all_ += 1
            bad += not set(w) & set(r)
    return f'{100 * bad / all_:.0f}%'

for n in ((3, 1, 1), (3, 2, 1),
          (5, 2, 2), (3, 2, 2)):
    print(n, misses(*n))
`)}
<p>In reality it is better than this, because the write is sent to <b>all</b> homes, and the others usually get it a moment later. So the chance becomes smaller with time. How quickly? Scientists computed it in 2012 from the measured times of real systems, for W = R = 1 (Bailis and others):</p>
${tb(['System', 'Right after the write, a read misses it in', '99.9% of the reads see it after'], ['a store at LinkedIn, on SSDs', '3%', '2 ms'], ['the same, on spinning disks', '56%', '46 ms'], ['a store at Yammer', '11%', '1.4 seconds']) }
<p>Look at the last line. It begins well and needs the longest, because a few of its writes are very slow. So it is the slowest ones that matter, and not the average.</p>
${tryit('N = 5. Which W and R would you choose if reads are 100 times as frequent as writes, and a read should always see the last finished write?', 'R = 1 and W = 5 makes reads as cheap as possible. But then no server may be down when you write. R = 2 and W = 4 allows one to fail.')}

<h3>3. Which servers are the homes?</h3>
<p>With a hundred servers, each key lives on only three of them. Which ones? The simplest rule: <code>hash(key) % 10</code> for ten servers. It works until you buy an eleventh. Then nearly every key has another home, and everything has to be copied.</p>
<p><b>Consistent hashing</b> avoids this. Think of a clock face. Every server gets a place on it, by its hash. Every key too. A key belongs to the first server that comes after it, clockwise. Its other homes are the next servers. If a new server comes, it takes over only the piece in front of it. All other keys stay where they are.</p>
${run('An eleventh server comes. How many keys have to move with each rule?', `
import hashlib
from bisect import bisect
def h(x):
    d = hashlib.md5(x.encode()).digest()
    return int.from_bytes(d[:8], 'big')

def ring(servers, places=200):
    return sorted((h(f'{s}/{i}'), s)
                  for s in range(servers)
                  for i in range(places))
def home(r, key):
    i = bisect(r, (h(key),)) % len(r)
    return r[i][1]

keys = [f'key{i}' for i in range(5000)]
moved = sum(h(k) % 10 != h(k) % 11
            for k in keys)
print(f'simple: {moved / 50:.0f}%')
old, new = ring(10), ring(11)
moved = [k for k in keys
         if home(old, k) != home(new, k)]
print(f'ring:   {len(moved) / 50:.0f}%')
print('all to the new one:',
      all(home(new, k) == 10
          for k in moved))
`)}
<p>With one place for each server, the pieces would be of very different sizes. So each gets many places, called <b>virtual nodes</b>, here 200. If two neighbouring places belong to the same machine, one of them is skipped, or two copies would lie on one disk.</p>
<p>Amazon changed the rule later: the circle is cut into many equal pieces, and only the <b>assignment</b> of the pieces changes. Then a piece can be one file, and move as a whole. Before that, a server had to search all its data for the keys that a new one should get, and in busy weeks that took nearly a day.</p>
<p>In the lab this part is given: a function <code>order(key)</code> names the servers.</p>
${tryit('Why should the share that moves be about 1/11, and not less?', 'The new server should carry as much as the others in the end, and that is one eleventh of all keys. They have to come from somewhere. Less would mean that it does less work than the others.')}

<h3>4. What the overlap doesn’t promise</h3>
<p>W + R &gt; N sounds like “I always read the newest”. Three cases show that this isn’t true.</p>
<p><b>A write that isn’t finished yet.</b> It has reached one of three servers. Ana asks this one and another, and sees the new value. A second later Ben asks the other two, and sees the <b>old</b> one. For the two, time runs backwards. (E4 has a name for the promise that is broken here.)</p>
<p><b>A write that failed.</b> Only one server answered, so the client was told “that didn’t work”. But this one server has the value, and it will spread. So “failed” doesn’t mean “it didn’t happen”. It means “I don’t know”.</p>
<p><b>Two writes at the same time.</b> Each has reached two of three. Both are done. Neither has seen the other. Which is the newer one? This question has no answer. The rest of the module is about what to do then.</p>
${tryit('A program shows “saving failed, please try again”. In a store like this, what may the user find later?', 'His change, perhaps even twice if it was “add one”. So a retry must be harmless: send the same request with the same number (N5, B1).')}

<h3>5. Why not take the clock?</h3>
<p>The obvious solution: write the time beside each value, and keep the later one. It is called <b>last write wins</b>. All copies end up with the same value. In the first stage of the project you see what it costs: one of the two changes is thrown away, although its customer was told “saved”.</p>
<p>And whose clock counts? If the clock of one server is a minute fast, then for a minute its writes win against everything, even against later ones.</p>
${run('Two servers with the same cart. How much gets lost with each rule?', `
import random
def test(rule, writes=400):
    random.seed(3)
    cart = [(0, frozenset())] * 2
    lost = set(range(writes))
    for i in range(writes):
        s = random.randrange(2)
        cart[s] = (i, cart[s][1] | {i})
        if random.random() < .5:   # meet
            a, b = cart
            if rule == 'clock':
                m = max(a, b, key=
                        lambda c: c[0])
            else:
                m = (i, a[1] | b[1])
            cart = [m, m]
    return writes - len(cart[0][1]
                        | cart[1][1])
print('last write wins:', test('clock'),
      'of 400 lost')
print('put together   :', test('merge'))
`)}
<p>In our own larger test with the lab’s store, 21% were lost with the clock, and none with the method that follows. Your number depends on how often two people change the same thing.</p>
<p>For some data the clock is good enough: the last known position of a delivery, for example. The older one is worthless anyway. You just have to decide it, and not let it happen.</p>
${tryit('A phone has no connection, and its clock is a day ahead. The user changes his address, and later changes it again on his computer. What wins, by the clock?', 'The older change from the phone, for a whole day. So never take the clock of a device that belongs to somebody else.')}

<h3>6. Who had seen what</h3>
<p>Let us ask a better question. Not “which was <b>later</b>?”, but <b>“had the writer of B seen A?”</b>. If he had, then he replaced it on purpose, and B counts. If he hadn’t, both are equally right. Then we call them <b>concurrent</b>, and only the application can decide.</p>
<p>How do you find out what somebody had seen? Number the writes of each server: a1, a2, a3 … and b1, b2 …. What somebody knows can then be written very shortly: “from a everything up to 3, from b everything up to 1”, or <code>{a: 3, b: 1}</code>. This is called a <b>version vector</b>.</p>
<p>Compare two of them entry by entry:</p>
${run('Which pairs are concurrent? Decide before you run it.', `
def compare(x, y):
    names = set(x) | set(y)
    x_all = all(x.get(n, 0) >= y.get(n, 0)
                for n in names)
    y_all = all(y.get(n, 0) >= x.get(n, 0)
                for n in names)
    if x_all and y_all: return 'equal'
    if x_all: return 'first is newer'
    if y_all: return 'second is newer'
    return 'CONCURRENT'

print(compare({'a': 3, 'b': 1},
              {'a': 2, 'b': 1}))
print(compare({'a': 3}, {'a': 2, 'b': 1}))
print(compare({'a': 1}, {'a': 1, 'b': 4}))
`)}
<p>In the second pair, the first knows a3, which the other doesn’t, and the second knows b1. Each has something that the other lacks.</p>
<p>When you read, you get such a vector along with the value. It is called the <b>context</b>. When you write, you send it back. It says: “this is what I had seen when I decided”. You did the same with the ETag in N5.</p>
${tryit('Why isn’t one single number enough, counted up by everybody?', 'If two servers both count from 5 to 6, their two different states would have the same number, and nobody would notice the conflict. The number says how many writes, but not which.')}

<h3>7. One event for each value</h3>
<p>There is a trap in it. Two customers write through the <b>same</b> server a, and neither has read anything before. The first value gets <code>{a: 1}</code>, the second <code>{a: 2}</code>. By the rule from above, the second is newer and replaces the first. But its writer had never seen the first! A value has disappeared, and the vector claims that all is well.</p>
<p>The remedy is small (Preguiça and others, 2010). Keep two things apart: <b>which write was it</b>, a single event such as (a, 2), called a <b>dot</b>, and <b>what had its writer seen</b>, the context.</p>
<p>In the lab each key has a <b>cell</b> with:</p>
<ul><li><b>values:</b> for each visible value its dot;</li><li><b>context:</b> all that this copy has ever heard of.</li></ul>
<p>A write says: remove the values whose dots I had seen, and add mine.</p>
${run('Two customers write without having read. What does the third one see, and what is left after he writes?', `
cell = {'values': {}, 'context': {}}
def write(server, value, seen):
    n = cell['context'].get(server, 0) + 1
    for dot in list(cell['values']):
        if dot[1] <= seen.get(dot[0], 0):
            del cell['values'][dot]
    cell['values'][server, n] = value
    cell['context'][server] = n
def read():
    return (list(cell['values'].values()),
            dict(cell['context']))

write('a', 'book', {})
write('a', 'lamp', {})
print(read())
values, seen = read()
write('a', ' and '.join(values), seen)
print(read())
`)}
<p>Both are still there, side by side. The next one who reads sees both, can combine them, and his write replaces both.</p>
<p>By the way, a context says what was <b>read</b>, and not who is writing. If the same person writes twice without reading in between, the two values also stand side by side. That is correct: the second came from a state that didn’t contain the first.</p>
${tryit('Why not give every customer an entry of his own in the vector, instead of the servers?', 'There are millions of customers and only a few servers. The vectors would grow without end. And a customer can use two devices, which would both count the same number.')}

<h3>8. Why a plain vector is enough</h3>
<p><code>{a: 3}</code> means a1, a2 <b>and</b> a3. It can’t say “a1 and a3, but not a2”. So the vector is correct only if no copy ever has such a gap. This holds for one simple reason: a server always hands over its <b>whole</b> cell, all values together with the context.</p>
<p>It is tempting to save something here. Server a has two values side by side: x with the dot a1, and y with a2. The context is <code>{a: 2}</code>. To save bandwidth it sends only y, together with the context. Now the receiver claims: “I know a1 and a2”. But it doesn’t have x. By the rule of the next section this means “x has been replaced”. And at the next meeting x disappears, <b>also at the server that had it</b>.</p>
<p>So a small saving destroys data, silently, and in a different place. Send the whole cell.</p>
${tryit('How would you find this mistake with a test?', 'Run random writes and meetings on several copies, and keep a separate list of who had seen what. After each step, compute from the list what must be visible, and compare. The checker of the lab does exactly this.')}

<h3>9. Merging two copies</h3>
<p>Two servers meet. Copy 1 has a value with a certain dot, and copy 2 doesn’t. Why not? There are two possible reasons, and they need opposite answers:</p>
${tb(['Is the dot in the context of copy 2?', 'So copy 2 …', 'and the value'], ['no', '… has never heard of it', '<b>stays</b>'], ['yes', '… had it, and it was replaced or deleted', '<b>goes</b>']) }
<p>That is the complete rule.</p>
${run('Server b has deleted the lamp. Server a added a book meanwhile. What is left?', `
def merge(c1, c2):
    v1, x1 = c1; v2, x2 = c2
    def keep(v, other_v, other_x):
        return {d: s for d, s in v.items()
                if d in other_v or
                d[1] > other_x.get(d[0], 0)}
    names = set(x1) | set(x2)
    return ({**keep(v1, v2, x2),
             **keep(v2, v1, x1)},
            {n: max(x1.get(n, 0),
                    x2.get(n, 0))
             for n in sorted(names)})

a = ({('a', 1): 'lamp', ('a', 2): 'book'},
     {'a': 2})
b = ({}, {'a': 1})   # saw it, deleted it
print(merge(a, b))
print(merge(a, b) == merge(b, a),
      merge(a, a) == a)
print('forgot context:',
      merge(a, ({}, {}))[0])
`)}
<p>The last line shows why a deletion must leave something behind. If b had thrown away the context along with the value, the lamp would look like news, and come back.</p>
<p>The merge has three properties, and you should prove them on paper:</p>
<ol><li>The <b>order</b> of the two doesn’t matter.</li><li>With three copies, it doesn’t matter which two you merge first.</li><li>Merging the same thing <b>twice</b> changes nothing.</li></ol>
<p>Think about what that means for the network. Messages may arrive late, in any order, and twice. It makes no difference. The whole difficulty of the network has been moved into one small function that you can test.</p>
${tryit('Which of these have all three properties: maximum, sum, union of sets, average?', 'Maximum and union. The sum fails on the third: adding the same number twice changes it. The average fails on the second: the average of 0, 0 and 9 depends on which two you take first.')}

<h3>10. Data that merges by itself</h3>
<p>Two values side by side are honest, but somebody has to combine them. For some kinds of data this can be settled once and for all. They are called <b>CRDTs</b>, for “conflict-free replicated data types”. The recipe: choose a state and a merge with the three properties.</p>
<p><b>A counter.</b> Two copies stand at 5, and each adds 1. Both say 6. Is the right result 6 or 7? One number can’t tell. So each server counts only its <b>own</b> changes, and the state is the row of all:</p>
${run('What do the two copies say after they have met, once and twice?', `
def merge(x, y):
    return {s: max(x.get(s, 0), y.get(s, 0))
            for s in sorted({*x, *y})}
a = {'a': 3, 'b': 2}      # together 5
b = {'a': 3, 'b': 2}
a['a'] += 1               # a like at a
b['b'] += 1               # and one at b
m = merge(a, b)
print(m, sum(m.values()))
print(sum(merge(m, b).values()))
`)}
<p>For counting down as well, keep two such rows, one for up and one for down.</p>
<p><b>A set.</b> Ana removes the lamp while Ben adds it. Neither has seen the other. What should be the result? There is no “right” answer. Whoever designs it has to choose. In the lab, <b>adding wins</b>. The mechanism is the one that you know: every adding is a dot, and a removal takes away only the dots that it has seen. For a list of people who may enter a building one would choose the other way: removing wins, because keeping somebody out is the safer mistake.</p>
<p>Such a set needs no list of all that was ever removed. If a dot is in the context and not in the set, it was removed. In our test, 3,000 elements were added and removed again, and one single number was left.</p>
<p><b>A limit can’t be merged.</b> Ten lamps are in stock, and two servers sell at the same time. No merge brings back a lamp that was sold twice. So divide the <b>right</b> to sell beforehand: 6 for one, 4 for the other. Each sells from its share without asking. If one share is empty, it asks the other for some. A message is needed only then. The idea is old, and is called <b>escrow</b>.</p>
<p>And some things need everybody to agree. Collecting bids for an auction works without. But naming <b>one</b> winner doesn’t.</p>
${tryit('How would you build “the highest score of all players” so that it merges by itself?', 'As a maximum. The state is one number, and merging takes the larger one. All three properties hold. With the name of the player, take the pair (score, name), and compare first by score and then by name.')}
${more(`${a('https://crdt.tech/', 'crdt.tech')}, a collection of explanations, papers and programs.`)}

<h3>11. Finding the differences</h3>
<p>A server was away for an hour. It has 100,000 keys, and perhaps ten of them are old. Which ones? Sending all of them would be absurd.</p>
<p>So compute hashes in the form of a tree. The keys are divided into many small groups. Each group has a hash of its content. Always 16 hashes together get a common one, and so on, up to a single one at the top. Two servers compare the top. If it is equal, <b>everything</b> is equal, and one message was enough. If not, they compare the 16 below it, and go on only where there is a difference. It is searching by halves, only with sixteen parts. You know the idea from Git’s trees (N4).</p>
${tb(['Keys', 'Different', 'Messages', 'Hashes and versions sent'], ['100', '1', '6', '66'], ['20,000', '1', '6', '66'], ['100,000', '1', '6', '69'], ['100,000', '10', '6', '488'])}
${run('8 groups, one is different. How many pairs of hashes are compared?', `
import hashlib
def h(*x):
    t = '/'.join(map(str, x)).encode()
    return hashlib.md5(t).hexdigest()[:6]
def tree(groups):
    level = [h(g) for g in groups]
    levels = [level]
    while len(level) > 1:
        level = [h(*level[i:i + 2]) for i
                 in range(0, len(level), 2)]
        levels.append(level)
    return levels[::-1]

a = tree(range(8))
b = tree([0, 1, 2, 3, 4, 99, 6, 7])
look, count = [0], 0
for x, y in zip(a, b):
    count += len(look)
    bad = [i for i in look if x[i] != y[i]]
    print('compare', look, '-> differs', bad)
    look = [j for i in bad
            for j in (2 * i, 2 * i + 1)]
print(count, 'of', sum(map(len, a)))
`)}
<p>The cost depends on the number of <b>differences</b>, and hardly on the number of keys.</p>
${tryit('One key changes. Which hashes have to be computed again?', 'That of its group, and those on the way to the top. With 65,536 groups and 16 children each, that is 5 hashes and not 70,000.')}

<h3>12. A store from these parts</h3>
<p>Now put it together. Three helpers bring the copies together again, and each covers what the others leave open:</p>
<ul><li><b>Repair while reading.</b> You ask several homes for a key and see that one is old. Send it the merged cell. So what is read often is repaired often.</li><li><b>A substitute.</b> If a home is down, another server takes the write for it, with a note “this is for server 3”. When server 3 is back, it gets it. So writing goes on. But caution: a substitute isn’t a home. A read that asks only the homes doesn’t see what lies there. So with substitutes, W + R &gt; N no longer guarantees an overlap. Amazon calls this a <b>sloppy</b> quorum.</li><li><b>Comparing in the background,</b> with the trees from section 11. For keys that nobody reads, and for notes that were lost.</li></ul>
<p>None of the three can do harm, because all they ever do is <b>merge</b>. That is what the three properties are good for.</p>
${tryit('Which of the three helps with a key that is written once and then not read for a year?', 'The third, if a home was down during the write and the substitute was lost too. The first never happens, because nobody reads.')}

<h3>13. What the numbers N, W and R buy</h3>
<p>Most services at Amazon used (3, 2, 2). Two others show what you decide with them:</p>
<ul><li><b>W = 1:</b> a write is accepted as long as a single server lives. But until the others have it, one broken disk is enough, and it is lost, although the customer was told “saved”.</li><li><b>R = 1, W = N:</b> for data that is read often and rarely changed, such as a catalogue. Reading is as fast as possible. But one server that is down stops all writing.</li></ul>
<p>Amazon didn’t look at the average time, but at the slowest one in a thousand. A single page asks over 150 services. So every customer meets the slow cases all the time.</p>
<p>And one detail of the real system should worry you by now. To keep the vectors short, Dynamo throws away the oldest entry when there are more than about ten. Then the vector no longer says what was seen. The authors write that this hasn’t caused trouble, and that they haven’t examined it closely.</p>
${tryit('One page asks 150 services, and each is slow in 1 of 1,000 cases. How many pages meet at least one slow answer?', '1 − 0.999¹⁵⁰ = 14%. So about one page in seven.')}

<h3>14. What the application has to do</h3>
<p>The store hands you two carts, and you have to make one of them. Amazon took everything that is in <b>one</b> of the two. So nothing that was added gets lost. But something that was removed may come back, because it is still in the other cart. The paper says so openly. For the shop this was the smaller evil. With the set from section 10 it wouldn’t happen, because it can tell “removed” from “never seen”.</p>
<p>How often does it happen? In 24 hours of the cart service, 99.94% of the requests saw only one version. Most of the conflicts didn’t come from broken lines, but from many writers at once, and those were usually programs.</p>
<p>So the part of your program that combines two versions nearly never runs. It runs for the first time on the day when it matters. Therefore your tests must <b>make</b> conflicts.</p>
${tryit('Two versions of a user’s profile come back: one with a new photo, one with a new phone number. How do you combine them?', 'Field by field: treat the photo and the number as separate things, each with its own dot. Then both changes stay. If the profile is stored as one lump, one can only choose or ask the user.')}

<h3>15. How you know it is right</h3>
<p>For part 1, the checker keeps a separate list of who had seen what, for thousands of random stories, and computes from it what must be visible. Parts 2 and 3 work in the same way, and test the three properties of merging.</p>
<p>Part 4 has a simulated network. It loses messages, delays them, sends them twice, splits, and stops servers. At the end, when all is quiet, the homes must be equal, and no write that was confirmed may be missing.</p>
<p>The test can’t show how <b>quickly</b> the copies agree in a real network. And it assumes that a server doesn’t lose its disk. One that begins again empty under its old name would use its old dots a second time. So give it a new name.</p>
${more(`${a('https://www.allthingsdistributed.com/files/amazon-dynamo-sosp2007.pdf', 'the paper on Dynamo')}. After this module you can read it from beginning to end.`)}

${work([
 '<b>Turn the clocks.</b> In the program from section 5, let one server’s number always be 50 too high. How much more is lost?',
 '<b>Break a property.</b> Write the counter with “sum” in place of “maximum” in the merge, and let two copies meet three times.',
 '<b>Half a cell.</b> In your lab solution, send only the newest value with the whole context, as in section 8. How soon does the checker notice?',
 '<b>Play split.</b> Two people, one shopping list on two sheets of paper, five minutes apart. Then merge. What rule would you need?'], [
 'Prove the three properties for the merge of section 9, on one page.',
 'For five kinds of data in an app that you use: which may be changed while the network is split, and how are two versions merged?',
 'Compute how large a version vector gets with 5 servers and with 5,000 phones, at 12 bytes for each entry.'])}
${talk(
 ask('What is eventual consistency, and when is it good enough?', 'Copies may differ for a while. If nobody writes any more and all messages arrive, they become equal. It is good enough when an old answer does little harm and two changes can be combined: likes, carts, notes. It isn’t for things that exist only once, such as the last ticket. What users do notice is when their own change disappears, so I would at least guarantee that somebody sees his own writes.', 'How long is “a while”? How do you measure it?'),
 ask('Two users change the same record on different servers. How do you notice, and what do you do?', 'With a version vector: each write says what its writer had seen. If neither has seen the other, they are concurrent. A clock can’t tell me this. Then I either merge by a rule that fits the data, for example the union of two sets, or keep both and let the application or the user decide. What I don’t want is that one of them disappears silently.', 'Why isn’t “the last one wins” enough? When is it?'),
 ask('How does consistent hashing work?', 'Servers and keys are put on a circle by their hash. A key belongs to the next server on the circle. If a server comes or goes, only its neighbour’s piece moves, about 1/n of the keys, where hash modulo n would move nearly all. Each server gets many places on the circle, so that the load is even.', 'What about one key that gets half of all requests?'))}
`});

/* ---------- E4 ---------- */
Object.assign(window.RES.E4, {
why: `You post a comment, reload the page, and it is gone. You reload again, and it is there. Nothing is broken: two copies of the data have answered, and one was behind. This module gives such experiences exact names, and tests for them. You build clocks that work without knowing the time, a program that finds out whether a database has told the truth, and locks that stay safe even if a client falls asleep. It follows Lamport’s paper of 1978, Herlihy and Wing (1990), Terry and others (1994), the paper on Google’s Spanner (2012), an article by Martin Kleppmann, and MIT’s course 6.5840.`,
lesson: `
<h3>1. What does “before” mean?</h3>
<p>Two computers write logs. One says: “12:00:03 order received”. The other: “12:00:05 payment received”. Which came first? You would say the order. But the clocks of two computers are never exactly equal. If one is three seconds behind, it was the other way round.</p>
<p>In 1978, Leslie Lamport asked what one can know <b>without</b> clocks. Three things are certain:</p>
<ol><li>Within one program, an earlier step comes before a later one.</li><li>A message is sent before it is received.</li><li>If a comes before b, and b before c, then a comes before c.</li></ol>
<p>That is all. If neither of two events comes before the other by these rules, they are <b>concurrent</b>. This doesn’t mean “at the same moment”. It means: neither can have influenced the other, and nobody inside the system can know which was first.</p>
${run('Which events come certainly before b3? Draw the two lines first.', `
# two programs; a2 sends to b2
steps = [('a1', 'a2'), ('a2', 'a3'),
         ('b1', 'b2'), ('b2', 'b3'),
         ('a2', 'b2')]       # the message
def before(x, y):
    return (x, y) in steps or any(
        s == x and before(t, y)
        for s, t in steps)
events = ['a1', 'a2', 'a3', 'b1', 'b2',
          'b3']
print([e for e in events
       if before(e, 'b3')])
print('a3 and b3:', before('a3', 'b3'),
      before('b3', 'a3'))
`)}
<p>a3 and b3 are concurrent. You met this word in E3, and the vectors there record exactly this relation.</p>
${tryit('Ana writes a mail to Ben, and Ben then buys milk. Carla buys bread at some time. What is certain?', 'Ana’s writing comes before Ben’s reading, and so before his buying milk. Carla’s bread is concurrent with everything, even if a clock says something else.')}

<h3>2. A clock without time</h3>
<p>Now a clock that shows only this order. Each program has a counter. Every step adds 1. A message takes the present number along. Whoever receives it takes the <b>larger</b> of his own number and the one received, and adds 1.</p>
${run('Which number does the last event of b get? And can you conclude from 2 < 6 that c was before b?', `
class Clock:
    def __init__(self): self.n = 0
    def step(self):
        self.n += 1
        return self.n
    def receive(self, stamp):
        self.n = max(self.n, stamp) + 1
        return self.n

a, b, c = Clock(), Clock(), Clock()
for _ in range(4): a.step()
stamp = a.step()
print('a sends with', stamp)
print('b works at', b.step())
print('b receives, now', b.receive(stamp))
print('c works at', c.step(), c.step())
`)}
<p>Along every chain of steps and messages the numbers grow. So: if x came before y, then x has the smaller number. <b>The other direction is wrong.</b> c’s 2 is smaller than b’s 6, and still the two have nothing to do with each other. A vector could tell the difference, but needs one entry for each program.</p>
<p>What are the numbers good for? Add the name of the program, to decide between equal ones: (3, a) comes before (3, b). Now all events in the whole system stand in <b>one</b> order. Everybody can compute it for himself, and it never contradicts what really influenced what.</p>
${tryit('Is this order the true one?', 'It is one of many possible ones. For concurrent events it chooses by the number, which is arbitrary. But everybody chooses the same, and that is often all that is needed.')}

<h3>3. A lock that nobody hands out</h3>
<p>Several programs share a printer. Only one may print at a time. Usually a server gives out the permission. With the order from section 2 it works without one. Everybody keeps a list of all requests:</p>
<ol><li>If you want to print, send everybody your request with its number.</li><li>If you get a request, put it on your list, and confirm it.</li><li>When you have finished, tell everybody. They delete your request.</li></ol>
<p>When is it your turn? When your request is the smallest on your list, <b>and</b> you have heard something with a larger number from <b>everybody</b>. The second condition is the clever one. Messages from Ben arrive in the order in which he sent them. If something later than my request has come from him, then no earlier request of his can still be on the way.</p>
<p>The weakness is just as clear: if one of them is down, nobody ever prints again. R4 solves this with a majority.</p>
<p>And why not simply ask a server, first come, first served? Because that can be unfair. Ana sends her request to the server and then writes to Ben: “I have asked”. Ben reads it, and asks as well. If his request travels faster, he gets the printer first, although hers certainly came before.</p>
<p>The lock is only an example. If all programs carry out the same commands in the same order, all of them get the same state. This is called a <b>state machine</b>, and it is the basis of most systems that keep several equal copies.</p>
${tryit('Three programs. How many messages does one print job need?', 'Two requests, two confirmations, and two messages at the end: six. In general 3 · (n − 1).')}

<h3>4. One copy, one thing at a time</h3>
<p>Now to databases. What would we like best? That the system behaves <b>as if there were only one copy, and as if each operation happened at one single moment</b>, somewhere between its beginning and its end. This is called <b>linearizable</b>.</p>
<p>You can test it from outside. Write down for each operation when it began, when it ended, and what came out. Then look for a moment for each, within its time, so that everything makes sense. For example:</p>
${tb(['What was seen', 'Possible?'], ['a write has ended; a later read gives the old value', '<b>no</b>'], ['a read overlaps with a write, and gives the old value', 'yes'], ['the same, and it gives the new value', 'yes'], ['during a long write, one read gives the new value, and a later one the old value', '<b>no</b>'], ['two writes overlap, and two clients see them in opposite orders', '<b>no</b>'])}
<p>The fourth is the interesting one. While the write is running, both answers are allowed. But as soon as <b>one</b> reader has seen the new value, it has happened. From then on it counts for everybody. It is exactly the case from E3 where time ran backwards, and it is possible there although W + R &gt; N.</p>
${tryit('A write runs from 0 to 10. Reads: 1–2 gives old, 3–4 gives new, 5–6 gives new. Possible? Where is the moment of the write?', 'Yes. It lies between the first read’s moment and the end of the second read, for example at 2.5.')}

<h3>5. What the definition gives you</h3>
<p>The definition works not only for keys and values, but for any kind of object: a queue, a counter, a lock. Its authors proved two things that make it practical:</p>
<ul><li><b>You can test it piece by piece.</b> If each key by itself is linearizable, then the whole store is. Few properties have this.</li><li><b>It never forces anybody to wait.</b> If an operation makes sense in every state, there is always a right answer for it. Your program may use locks, but the definition doesn’t demand them.</li></ul>
<p>It speaks only about <b>single</b> operations. For groups of them, transactions, there is the word from B3, <b>serializable</b>: as if they had run one after the other, in some order. Do you see the difference? A serializable system may choose an order that contradicts the real time. If it must also respect the time, it is called <b>strictly serializable</b>.</p>
${tb(['', 'single operations', 'transactions'], ['some order for all', 'sequentially consistent (section 8)', 'serializable'], ['and it agrees with the real time', '<b>linearizable</b>', '<b>strictly serializable</b>'])}
${tryit('A database is serializable. You transfer money, get “done”, and then ask for the balance. May it show the old one?', 'Yes, by the definition: the question may be placed before the transfer in the order. It must not if the database is strictly serializable. Read carefully what your database promises.')}

<h3>6. No answer is also a result</h3>
<p>You send a write, and the connection breaks. Has it happened? You don’t know. In your notes this operation has a beginning and no end. It may have happened at any later time, or never.</p>
<p>What do you do with it when you test? If you leave it out, a later read shows a value “that nobody has written”, and you accuse a database that did nothing wrong. If you count it as failed, the same. So it has to stay in, as a <b>possibility</b>.</p>
<p>And what if the client sends it again, and the server carries out both? Then a value may come back that had already been replaced. So a linearizable system must recognise repeated requests, for example by a number that the client chooses (B1).</p>
${tryit('Write 1 is done. Write 2 got no answer. Then reads give 1, 1, 2, 2. Is this allowed? And 1, 2, 1?', 'The first is: the unanswered write happened between the second and the third read. The second is not. After 2 has been seen, 1 can’t come back.')}

<h3>7. Deciding it by machine</h3>
<p>Let a program look for the order. Trying everything is hopeless: 10 operations have 3.6 million orders. Two ideas make it possible.</p>
<p><b>Only some can be next.</b> Look at the operations that have no place yet, and find the one that <b>ends</b> first. Whatever began after this end can’t be next.</p>
<p><b>Never try the same thing twice.</b> Two different orders may have placed the same operations and led to the same value. What can follow is the same for both. So remember the pairs of “which are done” and “which value”. It is the idea from F4 and from N8 again.</p>
${run('Four short histories. Which of them are impossible?', `
def ok(ops):    # (begin, end, kind, value)
    seen = set()
    def go(left, now):
        if not left: return True
        if (left, now) in seen:
            return False
        seen.add((left, now))
        first_end = min(ops[i][1]
                        for i in left)
        for i in left:
            b, e, kind, v = ops[i]
            if b > first_end: continue
            if kind == 'r' and v != now:
                continue
            new = v if kind == 'w' else now
            if go(left - {i}, new):
                return True
        return False
    return go(frozenset(range(len(ops))), 0)

w = (0, 10, 'w', 1)
print(ok([(0, 2, 'w', 1), (3, 4, 'r', 0)]))
print(ok([w, (1, 2, 'r', 0),
          (3, 4, 'r', 1)]))
print(ok([w, (1, 2, 'r', 1),
          (3, 4, 'r', 0)]))
print(ok([w, (1, 5, 'r', 1),
          (4, 6, 'r', 0)]))
`)}
<p>Twenty-five lines, and they can convict a database. How much does the memory help? We gave a program stories of five clients in which one read was impossible, so it had to try everything:</p>
${tb(['Operations', 'Steps without memory', 'With memory'], ['20', '27,895', '135'], ['40', 'stopped after 3,000,000', '402'], ['80', 'stopped after 3,000,000', '860'])}
<p>And test each key alone, which section 5 allows. The general problem stays hard, though. With very many overlapping operations your program will get stuck. Many short tests with few clients find more than one long one.</p>
${tryit('Why is the last history of the program possible, although the reads give 1 and then 0?', 'The two reads overlap, from 4 to 5. So the read that gives 0 may have its moment before the one that gives 1.')}

<h3>8. Without the time</h3>
<p>Suppose that the clients can’t compare their clocks, and never talk to each other outside of the system. Then a weaker promise looks just as good to them: there is <b>one order</b> for everything, and each client’s own operations stand in it in their right order. This is called <b>sequentially consistent</b>. The real time isn’t asked.</p>
<p>So an old value that somebody else has replaced is allowed, even an hour later. But you never miss your own write, and you never go backwards.</p>
<p>One thing is lost: now you may <b>not</b> test each key alone. Ana writes x and then reads y as empty. Ben writes y and then reads x as empty. Each key by itself has an order. Together there is none:</p>
${run('All six orders of Ana’s and Ben’s steps. Can both read “empty”?', `
from itertools import permutations
results = set()
for order in set(permutations('AABB')):
    mem = {'x': 0, 'y': 0}
    step, got = {'A': 0, 'B': 0}, {}
    for who in order:
        mine, other = ('x', 'y') \\
            if who == 'A' else ('y', 'x')
        if step[who] == 0: mem[mine] = 1
        else: got[who] = mem[other]
        step[who] += 1
    results.add((got['A'], got['B']))
print(sorted(results))
`)}
<p>(0, 0) doesn’t occur. You saw this in F1b with two processors, which really can both read 0. So a lock that is built from simple reads and writes fails on real machines.</p>
${tryit('Is the timeline of a social network, in which every friend sees all posts in the same order but some see them later, linearizable or sequentially consistent?', 'Sequentially consistent, if also each one’s own posts appear at once for himself. Not linearizable: somebody can be told by phone about a post and not find it.')}

<h3>9. Promises to one user</h3>
<p>All this costs waiting. A write in New York and a read in Tokyo can’t both be fast and linearizable, because the news needs time to travel. So many systems promise less. But which mistakes hurt people most?</p>
<ul><li>I write a comment, reload, and it isn’t there. The promise against it: <b>read your writes</b>.</li><li>I see a comment, reload, and it is gone. The promise: <b>monotonic reads</b>, what I have seen doesn’t disappear again.</li></ul>
<p>In 1994 Terry and others proposed to guarantee just this, for <b>one user at a time</b>. If all writes go through one leader, it is cheap. The leader’s log has positions 1, 2, 3 …. Each copy knows how far it has got. The user remembers the largest position that he has written or seen, and asks only copies that are at least as far:</p>
${run('Without the number the comment disappears. What happens with it?', `
log = ['hello', 'my comment']
copies = {'near': 1, 'far': 2}  # how far

class Session:
    def __init__(self): self.at = 0
    def wrote(self, position):
        self.at = max(self.at, position)
    def read(self, copy):
        have = copies[copy]
        if have < self.at:
            return f'{copy}: too old, ' \\
                   'ask another'
        self.at = have
        return log[:have]

s = Session()
print('careless:', log[:copies['near']])
s.wrote(2)
print(s.read('near'))
print(s.read('far'))
`)}
<p>The number is small, and can go into a cookie. So the promise also holds when the user changes from his phone to his computer, if the number goes along.</p>
<p>Read the promise exactly: my write is <b>contained</b> in what I see. If somebody else has replaced it since then, I see his. And sometimes it can’t be kept: if no copy is far enough, the user has to wait. But only this user, and not all.</p>
${tryit('After saving, an app reads from the leader for one minute, and then from any copy. Which promise does this give, and when does it break?', 'Read your writes, as long as every copy is less than a minute behind. On a bad day one is ten minutes behind, and then it breaks. The number from the log is always right.')}

<h3>10. Sessions with many writers</h3>
<p>What if there is no leader, and every server takes writes, as in E3? Then one number isn’t enough. The user keeps two vectors, with an entry for each server: one of what he has <b>read</b>, and one of what he has <b>written</b>. A server may be used if it is at least as far in every entry. There are four promises in all:</p>
${tb(['Promise', 'Checked before', 'Against'], ['read your writes', 'a read', 'what I have written'], ['monotonic reads', 'a read', 'what I have read'], ['writes follow reads: an answer never appears without the question', 'a write', 'what I have read'], ['monotonic writes: my writes keep their order', 'a write', 'what I have written'])}
<p>We tried it with four servers, 150 times for each case. Without any check, all four promises were broken in every run. With all four checks, none was ever broken. Each check alone protected exactly its own promise.</p>
${tryit('In a chat, Ben sees “No, never!” before the question that it answers. Which promise is missing?', 'Writes follow reads. The one who answered had read the question, so his answer may only be shown where the question is already known.')}

<h3>11. Lending instead of giving</h3>
<p>A server hands out a lock: “you may change this file”. The client crashes. Nobody will ever give the lock back, and everything stands still.</p>
<p>So don’t give it, <b>lend</b> it: “you may, for 30 seconds”. This is called a <b>lease</b>. When the time is over, the lock is free again, without any message. But now two clocks count, the server’s and the client’s. The client can be careful in two ways:</p>
<ul><li>It counts from the moment when it <b>asked</b>, and not from when the answer came. The answer may have been on the way for ten seconds.</li><li>It stops a little earlier, in case its own clock is slow.</li></ul>
<p>So the clocks needn’t show the same time. They only have to run at about the same speed.</p>
<p>Take a clock that only runs <b>forward</b>. The normal time of day can jump, when somebody corrects it. In Python that is the difference between <code>time.time()</code> and <code>time.monotonic()</code>.</p>
${tryit('Lent for 30 s. You asked at 100.0 on your clock, and the answer came at 104.0. Until when do you use the lock?', 'Until 130 at the latest, better 129. Not until 134: the server may have begun to count directly after 100.')}

<h3>12. The client that slept</h3>
<p>Is that enough? The client looks at its clock: two seconds left. Good. <b>Now</b> its program is stopped for a minute, because the system tidies up the memory or the laptop is closed. It wakes up and sends its write. It has checked, correctly. But in the meantime somebody else has the lock.</p>
<p>Can one more check help? No. The program can fall asleep after <b>every</b> check. So the client can’t solve it. It has to be solved where the damage would happen, in the store:</p>
${run('Client 1 falls asleep with the number 33. What does the store do when it wakes up?', `
class Store:
    def __init__(self):
        self.seen, self.value = 0, None
    def write(self, value, number):
        if number < self.seen:
            return f'refused: {number}'
        self.seen = number
        self.value = value
        return 'written'

store, next_number = Store(), 33
one = next_number; next_number += 1
# ... client 1 sleeps, its time is over
two = next_number; next_number += 1
print('client 2:', store.write('B', two))
print('client 1:', store.write('A', one))
print(store.value)
`)}
<p>With every loan the lock server gives out a number that grows. Each write carries it. The store remembers the largest one and refuses smaller ones. This is a <b>fencing token</b>.</p>
<p>It needn’t be the client that sleeps. The write itself can be late. Kleppmann mentions a case at GitHub in which packets arrived 90 seconds late.</p>
<p>His article is about Redlock, a way to lend locks with five Redis servers. He has two objections, and they are good for judging any such design. It gives out no growing number, so the store has nothing to check. And it is safe only as long as all delays are short. A good design may become <b>slow</b> when the timing is bad, but never <b>wrong</b>. (The author of Redis disagreed in an article of his own, which we haven’t read.)</p>
<p>So: a lock with a time limit is good for avoiding double work. If something must be <b>right</b>, the store has to check.</p>
${tryit('A nightly job must run only once, and is protected by a lease. Is that enough?', 'If running twice only wastes time, yes. If it charges customers, no. Then each charge needs a number of its own, for example “customer 7, December”, and the store refuses the second one.')}
${more(`${a('https://martin.kleppmann.com/2016/02/08/how-to-do-distributed-locking.html', 'Martin Kleppmann, How to do distributed locking')}.`)}

<h3>13. Clocks that know how wrong they are</h3>
<p>Lamport’s order has a gap. You change something on one computer, and then <b>call</b> a friend, who changes something on another. The system knows nothing about the call. It may put his change before yours.</p>
<p>One way out: tell him your number on the phone. The other: use real clocks that are good enough. How good can they be? Let every message carry its time, and let everybody who is behind set his clock forward. If a clock goes wrong by at most κ seconds in each second, everybody hears something every τ seconds, the uncertain part of a delay is ξ, and a message needs at most d steps to reach everybody, then two clocks differ by at most about</p>
${eq('d · (2κτ + ξ)')}
<p>We tried it with six programs in a ring (d = 5, κ = 0.0001, τ = 10 s, ξ = 4 ms). The bound is 30 ms. The largest difference in 20 runs was 19 ms.</p>
<p>Google’s database <b>Spanner</b> does something surprising. Its clocks don’t answer with a time, but with an <b>interval</b>: “it is between 12:00:03.001 and 12:00:03.009, for certain”. With this, two rules are enough:</p>
<ol><li>A write takes the <b>latest</b> time of the interval as its time.</li><li>Then it <b>waits</b> until the earliest time of the interval is larger than that. Only then does it say “done”.</li></ol>
${run('The true time is 100, and each clock knows it to ±4. When may the write say “done”?', `
def clock(true, wrong, half=4):
    middle = true + wrong
    return middle - half, middle + half

true = 100
stamp = clock(true, 3)[1]     # latest
print('stamp', stamp)
while clock(true, 3)[0] <= stamp:
    true += 1
print('done at', true)
# somebody begins now, elsewhere,
# with a clock that is far behind
print('next stamp', clock(true, -4)[1])
`)}
<p>When the answer comes, the time of the write is certainly over, everywhere in the world. Whoever begins afterwards gets a larger one, even with a bad clock. So the phone call is safe. The price is a wait of about the width of the interval for each write. In 2012 the half width was about 4 ms on average: between two questions to the time servers it rose from 1 to 7 ms, because a clock may go wrong by 200 microseconds in each second.</p>
<p>Readers get a present: they take one time and ask all servers for the state at that moment. It fits together, without any lock.</p>
${tryit('Your clocks are only good to ±100 ms. Would the method still be right?', 'Yes, and slow: every write waits about 200 ms. The rule stays correct with any width. That is the good thing: bad clocks cost time, but not correctness.')}

<h3>14. How you know it is right</h3>
<p>The checker compares your program with one that really tries all orders, on small random stories. We also gave our own solution 102 histories that were recorded from a real database, etcd, by the test tool Jepsen. In 23 of them there is an order, and in 79 there isn’t. Our program came to the same verdict as the well-known checker Porcupine each time.</p>
<p>One thing no such test can do. If a history has an order, that proves nothing about the next one. It only says: nobody has caught the database yet.</p>

${work([
 '<b>Catch yourself.</b> Open an app on two devices, and change something on one. How long until the other shows it? Reload quickly several times. Does it ever go backwards?',
 '<b>Your clocks.</b> Print <code>time.time()</code> on two computers at the same moment, as well as you can. How far are they apart?',
 '<b>Asleep.</b> Write a program that takes a lease of 5 seconds, checks it, and then writes a file. Stop it with Ctrl-Z between checking and writing, wait, and go on with <code>fg</code>.',
 '<b>The judge’s limits.</b> Give the program of section 7 histories with 10, 20 and 30 writes that all overlap. When does it get stuck?'], [
 'Write the proof for section 13: if the second write begins after the first has said “done”, its time is larger. It takes two lines.',
 'For an app that you use: which of the four promises to one user does it keep? Write down how you tested it.',
 'Explain “linearizable” to somebody with a pencil and three bars, in one minute.'])}
${talk(
 ask('What does linearizable mean?', 'The system behaves as if there were a single copy, and as if each operation happened at one moment between its call and its answer. In practice: as soon as a write is confirmed, or somebody has seen its value, everybody who asks later sees it too. It costs a round trip to a majority, or to a leader. For a lock or a balance I want it. For a list of likes I don’t.', 'What is the difference from serializable? How would you test it?'),
 ask('Why can’t you order events by their timestamps?', 'Because the clocks of two machines differ, and can even jump backwards. For events that influence each other I can use a Lamport clock: every message carries a number, and the receiver goes beyond it. If I have to recognise independent changes, I need a vector. Real clocks work only if I know how wrong they can be, and wait that long, as Spanner does.', 'What do you use for the lines in a log file? (The time, for humans, and a request number to connect them.)'),
 ask('How do you make sure that a job runs only once in a cluster?', 'A lease from a system with a majority lets one machine work and frees the lock if it dies. But the holder can fall asleep and wake up after its time. So the lease alone is only against double work. For correctness the effect itself has to be protected: a growing number that the store checks, or a unique key for each effect, so that the second attempt is refused.', 'What if the effect is an email?'))}
`});
}
