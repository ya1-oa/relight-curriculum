// N9 and N2 as books (CP-0054). See book1.js. The measured numbers come from the older text.
{
const { run, runjs, more, a, ask, OLD, box, c, tab } = window.BOOKKIT;
{
const o = OLD('N9');
BOOK('N9', {
why: `Your web server works. But nobody types 93.184.216.34 into a browser. People type a name. So before your server gets its first byte, somebody has to turn the name into a number, and there are more than three hundred million names. Which computer knows them all? None. That’s the beautiful thing about it. It’s called DNS, the domain name system, and it’s run by thousands of people who’ve never met and who each know a small piece. You’ll build all of it: the bytes of a question, a server that knows some names, and a program that starts at the very top of the internet and asks its way down. And then you’ll see how somebody can send millions of people to the wrong bank with one forged packet, and what was done about it in 2008. The order comes from CodeCrafters’ “Build your own DNS server”, and the rules from the standards.`,
order: '1 2 3 4 N9-1 5 6 7 N9-2 8 9 10 11 12 N9-3 13 N9-4 14 15 N9-5 16 N9-6 v',
lesson: `
<h3>1. Ask somebody who knows somebody</h3>
<p>If you have a terminal with <code>dig</code> in it, try these two:</p>
${o.pre[0]}
<p>The first gives you a number. The second shows how it was found, and it’s like asking your way through a big office building. You go to the front desk, one of the thirteen <b>root</b> servers, and ask for <code>www.example.com</code>. “No idea, but for com you have to go to these people.” You go there. “No idea, but for example.com, ask them.” You go there. “Sure, here you are.”</p>
<p>Read the name from right to left and you’ve got the way. Nobody along it knew much. The front desk only knows the next floor. That’s why millions of people can add names every day without asking anyone at the top.</p>
<p>Each piece of the tree that somebody looks after is a <b>zone</b>. Sending you one floor further down is called a <b>referral</b>.</p>
<p>And there are two quite different kinds of programs that are both called “DNS server”, which confuses everybody at first. One kind knows its own zone from a file and only answers questions about that. The other kind knows nothing at all, and does the walking for you. It’s called a <b>resolver</b>. Your phone asks one each time you open a page. You’ll build both.</p>

<h3>2. Lengths in front of words</h3>
<p>The question and the answer have the same form. Twelve bytes at the beginning: a number that you choose, so that you’ll recognize the answer, a few flags, and how many things are coming. Then the question, and then the <b>records</b>. Each record has a name, a type, some data, and a number of seconds for which you may remember it, its <b>TTL</b>, time to live.</p>
${o.tab[1]}
<p>You might think that a name is sent as text with dots in it. It isn’t. Each part has its length in front, and there’s a zero at the end.</p>
${run('Where can you see the 7 letters of “example”?', `
import struct
name = 'example.com'
q = b''
for part in name.split('.'):
    q += bytes([len(part)])
    q += part.encode()
q += bytes(1)
head = struct.pack('>6H', 0x1234,
                   0x0100, 1, 0, 0, 0)
msg = head + q + struct.pack('>2H', 1, 1)
for i in range(0, len(msg), 8):
    print(msg[i:i+8].hex(' '))
`)}
<p>That’s a complete question, twenty-nine bytes. If you sent it to your resolver, it’d answer. You’ll do that in a moment.</p>

<h3>3. “See above”</h3>
<p>In an answer the same names come again and again. So there’s a trick to save space, and it uses something that was left over. A part of a name may have at most 63 letters. 63 in binary is six ones, so the top two bits of a length are always 0. If you find <i>both of them set</i>, it can’t be a length. It means: the rest of this name is the same as at that place in the message. The other fourteen bits say where.</p>
${o.pre[1]}
<p><code>c0 0c</code> says “go on at place 12”. An answer with thirteen servers and their addresses takes 465 bytes like this, and it would take 930 without. In the eighties a message was supposed to fit into 512. So that decided it.</p>

<h3>4. A packet that stops your server</h3>
<p>Now you’re reading a name, and at place 12 you find “go on at place 12”.</p>
<p>And your program does. Forever. Somebody sent you a packet with fourteen bytes in it, and your server’s gone.</p>
<p>You could count the jumps and give up after twenty. But there’s a rule that makes the circle impossible. Each jump has to go to a place <i>before the piece that you’re reading now began</i>. So with every jump you’re further to the front. A number that only gets smaller has to stop somewhere, and you’ve seen that argument in F2.</p>
${run('The second message goes round in a circle. How does the reader notice?', `
def read(msg, at):
    parts, limit = [], at
    while True:
        n = msg[at]
        if n >= 192:
            to = (n & 63) << 8 | msg[at + 1]
            if to >= limit:
                return 'refused'
            at = limit = to
        elif n == 0:
            return '.'.join(parts)
        else:
            word = msg[at + 1:at + 1 + n]
            parts.append(word.decode())
            at += 1 + n

good = b'\\x02ab\\x00\\x01c\\xc0\\x00'
print(read(good, 4))
print(read(b'\\xc0\\x00', 0))
`)}
<p>Whenever you read something that a stranger sent you, find the thing that gets smaller with each step. If you can’t name it, don’t run the program.</p>
${box('Why isn’t it enough if a jump has to go to a smaller place than the <i>jump itself</i>?', 'Because between two jumps you read forward. You start at 0, read a part, get to a jump at place 5 that says 0, and so on. Every jump goes backwards, and you’re still going round.')}

<h3>5. “No” and “not that”</h3>
<p>Now you’re the one who knows a zone. You have a file with a few names, and questions come in. There are only five things that can happen:</p>
${o.tab[2]}
<p>The second and the third look alike, and a lot of servers have got them mixed up. Say that you’ve got an address for <code>a.b.example</code>, and nothing else. Now somebody asks for <code>b.example</code>. Does that exist?</p>
${o.pre[3]}
<p>It does, because there’s something below it. So the answer’s “it exists, but it hasn’t got one of those”. If you say “there’s no such name”, then a clever resolver concludes that there can’t be anything below it either, and never asks for <code>a.b.example</code> again. One wrong word, and somebody’s website is gone from the internet.</p>

<h3>6. Four rules that will cost you an evening</h3>
<p>I’d read these twice. Everybody trips over at least one of them in the lab.</p>
<p>The server for <code>sub.example</code> is called <code>ns1.sub.example</code>. So to find out where it is, you’d have to ask… it. That’s why the zone above adds the address to its referral. The copy’s called <b>glue</b>. It’s only there to help you find the door. It’s not an answer.</p>
<p>A record for <code>*.example</code> stands for names that don’t exist. If <code>real.example</code> exists, the star has nothing to say about it, whatever type you ask for, and nothing about <code>x.real.example</code> either. Go up from the name until you meet one that exists. Only a star directly under that one counts.</p>
<p>A name that’s an <b>alias</b> for another one, a CNAME, can’t have anything else. Or else the two could say different things.</p>
<p>And you can’t search the tree by number. So numbers are names too, and since names have the big part at the end, they’re written backwards. 192.0.2.10 turns into <code>10.2.0.192.in-addr.arpa</code>.</p>
${box('<code>*.example</code> has an address. Who gets it: x.example, x.y.example, www.example, which exists and only has an MX?', 'x.example does. So does x.y.example, if there’s no y.example. www.example doesn’t, because it exists, and the answer there is “not one of those”.')}

<h3>7. Two of everything</h3>
<p>If the only server for your zone breaks, nobody finds your website, even though the website’s fine. So every zone has at least two. One of them reads the file, and the others copy it from there. How do they know when there’s something new?</p>
<p>There’s a record about the zone itself, the SOA, with a version number in it, and some times: how often the others should ask, how long they wait when nobody answers, and when they should give up. So for a while, the servers may say different things. Whoever designed this, Paul Mockapetris, in 1983, knew that, and decided that an answer that’s a little old is better than none. You’ll be making that decision yourself before long, and there are two modules about it.</p>
<p>The same record also has a number that says how long a “no” may be remembered. You’ll need that one.</p>
${box('You change an address in the file, and forget to raise the version number. What happens?', 'The first server has the new address. The others see the same version and copy nothing. So it depends on whom you ask, and the problem seems to come and go. People have lost weekends over this.')}

<h3>8. Going down</h3>
<p>Now the walker. The loop is short. Start with the root servers, and ask one of them for the whole name. If he sends you on, go there. If he answers, you’re done.</p>
${run('Four servers, all in memory. Follow the question on its way.', `
net = {
 'root': {'com': 'server-com'},
 'server-com': {
     'example.com': 'server-ex'},
 'server-ex': {
     'www.example.com': '192.0.2.10'}}

def ask(server, name):
    for known, value in \\
            net[server].items():
        if name == known or \\
                name.endswith('.' + known):
            return value

def find(name):
    server = 'root'
    for step in range(10):
        got = ask(server, name)
        print(f'  {server} says {got}')
        if got is None:
            return 'not found'
        if got not in net:
            return got
        server = got

print(find('www.example.com'))
print(find('www.example.org'))
`)}
<p>Everything else in your resolver is about things that go wrong. Somebody doesn’t answer: ask the next one, there are several. Somebody sends you sideways and not down: don’t go, or two of them can send you back and forth all day. Somebody gives you the name of a server and no address: then finding <i>that</i> is a question of its own, with a walk of its own from the top. And remember what you’re in the middle of looking for, or you’ll look for A in order to find B in order to find A.</p>

<h3>9. A hundred messages</h3>
<p>All of these can also be done to you on purpose. Somebody sets up a server that sends you on to twenty names, and each of those leads to twenty more. One small question from him, and your resolver sends thousands of packets to the victim of his choice.</p>
<p>You could write a check for every trick that you’ve heard of, and then there’d be a new one. Or you count. In the lab, one question may cost 100 messages, and then you give up. That one counter stops all of them, also the ones that nobody’s thought of yet. The standard from 1987 says it already: before anything else, put a limit on the work.</p>
<p>When you write something that does work for strangers, that’s the first line to write. How much is one question allowed to cost me?</p>

<h3>10. Is that my answer?</h3>
<p>Questions go out as single packets, over UDP. There’s no connection. It’s like a postcard, and anyone can write any sender on a postcard.</p>
<p>So somebody sends your resolver a card that says “you asked about bank.example, it’s at this address”, with his own address on it. If your resolver believes that, it remembers it, and tells everybody who asks. Ten thousand people type in the right name, and land on the wrong page. This is called <b>cache poisoning</b>.</p>
<p>So how do you know that an answer’s real? It comes from the one you asked, it’s about what you asked, and it has <i>your number</i> in it. He can’t see your packets, so he has to guess the number. It has 16 bits. He’s got a tenth of a second until the real answer comes. How long will he need?</p>
${o.pre[5]}
<p>In 2008, a man named Dan Kaminsky noticed something. Everybody had thought that the attacker only gets one try, and then has to wait until the name’s forgotten. But he can ask for 1.bank.example, and then 2.bank.example, and 3. Nobody’s heard of those, so each time there’s a new race. And then it takes sixteen seconds. He didn’t publish it. He phoned people, and the big companies met in secret, and on one day in July they all brought out the repair together.</p>
<p>The repair is to send each question from a random port. Now he has to guess that too, and it’s days and not seconds. It doesn’t make it impossible. It makes it expensive, and quite often that’s all you can do.</p>

<h3>11. He’s only the janitor</h3>
<p>There’s a second question, and it’s easy to forget. May he say that at all?</p>
<p>You ask the servers of d.example about something, and they answer, correctly and politely, and then they add: “oh, and by the way, www.bank.example has moved”. It’s in the right packet, with the right number. But what’s it to them? They look after d.example. So only take records whose names lie in the zone of the one you asked, and drop everything else. If an alias leads out of the zone, go and look for the target yourself.</p>
<p>And one more hole. Twenty people ask you for the same name in the same moment, and you send twenty questions out, with twenty numbers. Now a guess only has to hit <i>one</i> of twenty. So if somebody’s already on his way to find out, let the others wait for him.</p>
<p>None of this helps against somebody who sits on the wire and can read everything. For that, the answers would have to be signed. There is such a thing, DNSSEC, and it isn’t in the lab.</p>

<h3>12. Remembering a no</h3>
<p>If every question went to the top, the thirteen up there would collapse. So a resolver remembers. I watched mine on a small tree. The first question took three messages. The next one in the same zone took one. The same one again took none.</p>
${o.pre[6]}
<p>A record is good for as many seconds as its TTL says, and if you pass it on after a hundred seconds, you take a hundred off. Otherwise an old address could travel from one to the next forever.</p>
<p>You remember a “no” as well. People type <code>gogle</code> all day long, and that’d be a walk from the top each time. For how long? That was the number in the SOA.</p>
<p>And there’s a price for remembering. When you change your address, some people go on seeing the old one until their time’s up. So before you move, you lower the TTL. And then you have to wait, and how long is a nice little puzzle:</p>
${box('Your TTL is one day. At noon you lower it to 60 seconds, and at 12:05 you change the address. Until when might somebody still see the old one?', 'Until noon tomorrow. Somebody who asked at 11:59 got the old record with the old TTL, and won’t ask again for a day. So you should have lowered it yesterday.')}

<h3>13. It doesn’t fit</h3>
<p>An answer over UDP may have 512 bytes, unless the two sides have agreed on more. What if it’s longer? Then you leave something out and set a flag that says so. The other side throws the whole thing away, keeps nothing, and asks again over TCP. There, each message has its length in front.</p>
<p>Why throw it away, when part of it is there? Because he can’t know which part. If one of three addresses is missing, who cares. If it was the only mail server that works, it’s another matter.</p>
<p>To agree on more, the one who asks adds a record that isn’t really one, and says in it how much he can take. The lab says 1,232. Every network has to carry packets of 1,280 bytes, and 48 of those are needed for addresses and such. Anything larger might get cut up on the way, and pieces get lost.</p>

<h3>14. Old rules</h3>
<p>If you read the real standard, and it’s worth doing, be a little careful. RFC 1035 is from 1987. Lots of people still learn from it, and four of its rules don’t hold any more. It says that an answer may come from another address than the one you asked. Since Kaminsky you’d better refuse that. It says that remembering a “no” is up to you. Now it isn’t.</p>
<p>That happens to every old document. On the page of an RFC, look for “Updated by” and “Obsoleted by” before you believe anything.</p>
<p>And my lab is simpler than the standards in a few places. It has no copying between servers and no signatures. And there’s one real gap in it, on purpose: the target of an alias replaces what’s been remembered for that name, and by the rules it mustn’t. With it, the sixteen-second attack works on my own solution. I tried. When all your checks pass, go and close it.</p>
${more(`${a('https://www.rfc-editor.org/rfc/rfc1034.html', 'RFC 1034')} explains the ideas, and its section 4.3.2 is the recipe for part 2. ${a('https://www.rfc-editor.org/rfc/rfc5452.html', 'RFC 5452')} has the arithmetic about the guessing.`)}

<h3>15. An internet in memory</h3>
<p>How do you test a thing like this? Your resolver gets two functions handed in from outside, one to send a question and one that says what time it is. So a test can build a whole internet in memory, with servers that are silent, or wrong, or lying, and it can let a day go by in no time at all. It’s the same idea as with the bills in <code>remindme</code>.</p>
<p>I compared my own solution with BIND, which is what much of the real internet runs on. Thirty thousand random questions about two hundred random zones. They agreed, apart from two differences that I knew about. You can do that too, with <code>dig</code>, once yours is running.</p>
<p>A few things to do in between. Run <code>dig example.com</code> twice, ten seconds apart, and look at the TTL. Now you know whether the answer came from somebody’s memory. Ask for a name that doesn’t exist, and find the SOA in the answer. And send 100,000 random packets into your own reader. Each one must give you a message or an error, and none may take longer than a millisecond.</p>
<p>And keep your server to yourself, on 127.0.0.1. If it answers strangers, somebody will send it small questions with a false sender, and your server will send the large answers to his victim.</p>

<h3>16. Saying it out loud</h3>
${ask('How does DNS work?', 'Names form a tree, and each part of it is looked after by its own servers. My computer asks a resolver. If that one doesn’t know, it asks a root server, which refers it to the servers for com, which refer it to those for example.com, and they have the address. Each answer may be remembered for a time that it says itself. That’s why it’s fast, and that’s why changes take time to arrive.', 'What’s the difference between “no such name” and “no record of this type”? How does one find the address of a server whose name lies in its own zone?')}
${ask('You move a service to a new address without a break. How?', 'I lower the TTL first, and wait for as long as the old TTL was. I run the new server alongside the old one and test it directly. Then I change the address. Until the short TTL is over, and a bit longer because some programs ignore it, both have to answer correctly. That’s easy for a page and hard for a database, so I think about where data gets written in the meantime. I watch the traffic on the old one, and switch it off when nobody comes any more.', 'And if the new one fails after an hour? (Change it back. With the short TTL, that only takes a minute.)')}
${ask('How can somebody forge a DNS answer, and what helps?', 'The questions go over UDP, so anyone can send a packet with a false sender. He has to get there before the real answer, and guess the number and the port. Both have to be random, and together that’s about 30 bits. Besides that, a resolver only takes records from a server about its own zone. Against somebody who can read the traffic, only signed answers help, DNSSEC, or an encrypted connection to the resolver.', 'And if it did succeed, what does the user see? (With HTTPS, a warning, since the false server hasn’t got the right certificate.)')}`,
project: { name: 'tinydns', goal: 'A program that finds the address of any name, starting from the root of the internet.', stages: [
 ['l3', 'send it', '<p>Take the twenty-nine bytes from the page before last, and really send them. On your own machine, open a UDP socket, send them to the resolver that your computer uses, port 53, and print whatever comes back, eight bytes in a row. (<code>cat /etc/resolv.conf</code> or your network settings will tell you its address.)</p><p>Then find the address in it with your finger. It’s four bytes, close to the end.</p>', ['An answer comes back, and it begins with my number 1234.', 'I found the four bytes of the address.']],
 ['N9-1', 'like dig', '<p>With your reader, print the answer the way <code>dig</code> does: name, time to live, type, value. Ask for the A, the MX and the TXT of three names, and compare the two.</p>', ['For three names, the values are the same as dig’s.', 'A damaged message gives an error, and never a loop without an end.']],
 ['N9-3', 'from the very top', '<p>Now without anybody’s help. Start at a root server, and ask your way down. Print each step: whom did I ask, what did he say, whom do I ask next? That’s what <code>dig +trace</code> shows.</p><p>Be polite. Ask slowly, and remember what you’ve been told, so that you don’t bother anyone twice.</p>', ['It finds three names from the root, and shows all the steps.', 'The second question for the same name needs no message at all.']],
 ['l15', 'the one that says no', '<p>Let your forwarder run on your own machine, on port 5353, and point <code>dig -p 5353 @127.0.0.1</code> at it. Then give it a list of names that it answers with 0.0.0.0. You’ve just built a small ad blocker, and there are companies that sell nothing else.</p><p>It should only listen on 127.0.0.1. Say that in the README, and say why.</p>', ['The README shows one walk from the root, and the tests run on GitHub.', 'I explained out loud why a change of address takes time to arrive.']]] },
tasks: {
'N9-1': { title: 'Lab, part 1: bytes', task: 'You read and write the messages, with the shortened names, and you don’t let anyone lead you round in circles.</p><p>Write <code>www.hall.test</code> as bytes on paper: 3 w w w 4 h a l l 4 t e s t 0. That’s 15. Then the function. Read names without any “see above” first, and then add those.',
  hints: ['After a jump, where does reading go on? Write that down before you code it.', 'Which number gets smaller with each jump? Which one gets larger with each part?', 'For writing, keep a dictionary from the rest of a name to its place. When do you put something in, and for which rests?'],
  done: ['6 of 6 for part 1. (It runs in the browser.)', 'I took one response apart on paper, with the place of each name, before I wrote any code.'] },
'N9-2': { title: 'Lab, part 2: the one who knows', task: 'You look after a zone. You answer, or you send people on, and you’re careful with the two kinds of no.</p><p>Make up a zone with four names, and write down six questions with their answers. Put a name in there that only exists because of something below it. Those six are your first tests.',
  hints: ['Which names exist? Work that out once, before any question comes.', 'To see whether you have to send somebody on, go through the name from the top down. And for the star, from which side?', 'Going through a chain of aliases and answering a simple question are the same code. What changes from one round to the next?'],
  done: ['6 of 6 for part 2. (It runs in the browser.)', 'I drew one zone as a tree and marked each place where somebody else takes over.'] },
'N9-3': { title: 'Lab, part 3: the walker', task: 'You ask your way through from the top. Along the way everyone tells you something, and you only believe what he’s in charge of, and you remember it for as long as he says.</p><p>Do it once by hand first, with <code>dig +trace example.com</code>. Your program’s going to do the same. Then write four functions, and no fewer: send one question and check whether the answer is yours, judge the answer, walk down, follow the aliases.',
  hints: ['How do you know which zone the one you asked looks after? All of your filters need that.', 'There are two kinds of memory with addresses in them. Which of the two may answer a client?', 'When you go looking for the address of a server, what are you already in the middle of looking for?'],
  done: ['7 of 7 for part 3. (It runs in the browser.)', 'I listed the messages for one name, first with an empty memory and then with a full one.'] },
'N9-4': { title: 'Lab, part 4: real packets', task: 'Your program answers real questions, and passes on what it doesn’t know. And the checker will try to slip it false answers.</p><p>Write down what makes you believe that an answer’s real. The address, the port, the number, the question. A false one has to get all four right.',
  hints: ['Let the system give you a port for TCP first, and then take UDP’s with the same number. What if that one’s taken?', 'Work out the moment when the time’s up. And what do you do with a packet that doesn’t fit? (Don’t start the clock again.)', 'The first one who asks does the work. What are the others waiting for, and what if he fails?'],
  done: ['6 of 6 for part 4.', 'I asked <code>dig @127.0.0.1 -p 2053 example.com</code> through my own program, and can explain each line.'] },
'N9-5': { title: 'With a pencil', task: 'Twelve questions about lengths, times and chances. Each part of a name has a byte for its length, and each name has an end, and that end is what people forget to count.</p><p>So to begin with: <code>a.b</code> takes 1 + 1 + 1 + 1 + 1, five bytes.',
  hints: ['For the times, draw a line and mark who asked when.'],
  done: ['I got all 12 in the end, and wrote a line about each one that I had wrong.'] },
'N9-6': { title: 'Moving day', task: 'A shop has the address 192.0.2.10, with a TTL of one day. It’s moving to another provider and gets a new address, and it has to stay open all the time. Write the plan, on one page.</p><p>Draw a line for the time. When may you change the address, if somebody asked for the old one a second earlier? Once you’ve drawn that, you’ll see what has to happen the day <i>before</i>.',
  hints: ['Who still has the old address at each moment, and until when?', 'What do you do if the new server gives up after an hour?'],
  done: ['I wrote it before I looked anything up, and marked it afterwards.'] }
}
});
}

{
const o = OLD('N2');
BOOK('N2', {
why: `You’ve written programs in two or three languages by now. In this project you make one. It has variables and loops and functions, and functions that remember things, and classes, and classes that inherit from others, and when you’re finished you can write a game in it. It’s called Lox. Bob Nystrom designed it for his book “Crafting Interpreters”, which is one of the best books about programming that I know, and this follows chapters 4 to 13 of it. Something happens to people who’ve done this. Python and JavaScript stop being magic. You’ll know why a function can remember a variable, what <code>this</code> really is, and where “undefined variable” comes from, because you’ll have written that message.`,
order: '1 2 3 N2-1 4 5 6 7 8 N2-2 9 10 11 N2-3 12 13 14 N2-4 15 16 N2-5 17 N2-6 v',
lesson: `
<h3>1. Just letters</h3>
<p>This is a program in the language that you’re going to build:</p>
${o.pre[0]}
<p>You can read it at once. To your interpreter, it’s a row of letters. <code>v</code>, <code>a</code>, <code>r</code>, blank. It knows nothing. So it’ll work on it in four rounds, and each round makes the next one’s life a little easier.</p>
<p>First it puts the letters together to words: <code>while</code>, a bracket, <code>a</code>, <code>&lt;</code>, <code>4</code>. Then it works out how the words belong together, and what comes out of that is a tree. Then, for each name, it finds out which variable is meant. And then it walks through the tree and does what it says.</p>
<p>You could do all of it at once. But like this, the second round never sees a comment, because the first one has thrown them out, and the last never sees a missing bracket. Each round is small, and you can test it by itself.</p>
<p>That’s also why there are two kinds of errors in every language. A missing bracket is found in round two, before anything’s run at all. Adding a number to a text is only found when that line is reached.</p>
${box('There’s a <code>print</code> in line 1 and a missing bracket in line 9. Does line 1 get printed?', 'No. The whole text is read before the first line runs. Try it in Python, it’s the same there.')}

<h3>2. Words</h3>
<p>Go from left to right. Take as many letters as belong together, write down what they are, go on. It’s the tally from S2, with some manners.</p>
${o.pre[1]}
<p>There are three small rules in there, and they settle nearly everything. <b>The longest one wins.</b> <code>&lt;=</code> is one thing and not two. And <code>classes</code> is a name, though it starts with <code>class</code>. So read the whole word first, and only then ask whether it’s a special one. <b>Look ahead only as far as you have to.</b> In <code>12.</code> the dot doesn’t belong to the number, since no digit follows it, and you only know that after looking at two characters. And <b>count the lines</b>, also inside a text and inside a comment. Otherwise all of your messages name the wrong line, and after the second time nobody believes them any more.</p>
<p>The words are called <b>tokens</b>, and this round is the <b>scanner</b>.</p>

<h3>3. Multiplication comes first</h3>
<p><code>1 + 2 * 3</code> has five tokens in a row. But the 2 and the 3 belong together. In a tree you can see it:</p>
${c(`    +
   / \\
  1   *
     / \\
    2   3`)}
<p>To work it out, start at the bottom. 2 times 3, and then 1 plus 6. How do you get from the row to the tree? You’ve done it in <code>minigrep</code>, with one function for each level. Here it is once more, and this time it calculates as it goes:</p>
${run('How does the program know that * comes first?', `
import re

def calc(text):
    t = re.findall(r'\\d+|[-+*/()]', text)
    def factor():
        x = t.pop(0)
        if x == '(':
            v = add()
            t.pop(0)
            return v
        return int(x)
    def mul():
        v = factor()
        while t and t[0] in '*/':
            op, w = t.pop(0), factor()
            v = v * w if op == '*' else v / w
        return v
    def add():
        v = mul()
        while t and t[0] in '+-':
            op, w = t.pop(0), mul()
            v = v + w if op == '+' else v - w
        return v
    return add()

print(calc('2+3*4'), calc('(2+3)*4'))
`)}
<p><code>add</code> never takes a number by itself. It asks <code>mul</code> for one, and <code>mul</code> doesn’t come back before it’s eaten all the multiplications that it can find. That’s all there is to it. The order is in who calls whom.</p>

<h3>4. Minus is the one that tells</h3>
<p>1 − 2 − 3. That’s −4, since you go from the left: first 1 − 2, and then − 3. Now look at a version that seems just as good, where the function calls <i>itself</i> for the right side.</p>
${o.pre[3]}
<p>The third tree is 1 − (2 − 3), which is 2. Nearly everybody writes that at some point. And if you only test it with plus you’ll never notice, since with plus it makes no difference. So test with minus. I mean that as a general rule for life with parsers.</p>
<p>Sometimes you do want it the other way. In <code>a = b = 3</code>, b gets its 3 first, and then a. There the function does call itself.</p>
<p>And while we’re at it: how do you read <code>a.b.c = 3</code>? When you read a.b.c you can’t know yet whether somebody wants to have it or to change it. So read it as if somebody wanted to have it. If there’s an equals sign afterwards, look at what you’ve got in your hands. A name, or a field of something? Fine, then turn it into a place to write to. Anything else, like <code>1 + 2 = 3</code>, is an error.</p>

<h3>5. Sugar</h3>
<p>Here’s a present. You don’t need to teach your interpreter what a <code>for</code> loop is. Look:</p>
${c(`for (var i = 0; i < 3; i = i + 1)
  print i;

{ var i = 0;
  while (i < 3) { print i; i = i + 1; } }`)}
<p>They’re the same. So when your parser sees the first one, it simply builds the tree of the second one. All the later rounds have never heard of <code>for</code>. When something in a language is only a nicer way of writing something else, people call it <b>syntactic sugar</b>, and there’s a lot more of it around than you’d think. Python’s <code>with</code> is sugar, and so are the lines with an @.</p>

<h3>6. Borrowed values</h3>
<p>You’re writing this in JavaScript. Lox has numbers, texts, true and false, and <code>nil</code>, which is nothing. JavaScript has those too. So can’t you let JavaScript do the work, and take its <code>+</code> for your <code>+</code>?</p>
<p>Nearly. But the two of them have different opinions about a few things:</p>
${o.tab[0]}
<p>So look at both sides before you do anything. In your language only <code>nil</code> and <code>false</code> count as false, and zero is a perfectly good number.</p>
<p>And be careful with <code>and</code>. In <code>a and f()</code>, if a is false, then f must not run at all. So you can’t work out both sides first and then combine them, as you do with a plus. Look at the left one. Maybe you’re done. By the way, what comes back is one of the two values, and not true or false. <code>nil or "x"</code> is "x". People use that all the time, in Python as well.</p>

<h3>7. Little tables</h3>
<p>Where do the variables live? In a table from names to values. Each block with curly brackets gets a table of its own, with a link to the one around it. If you don’t find a name in the innermost one, follow the link and look in the next. When the block’s over, its table gets thrown away. Such a table is called an <b>environment</b>.</p>
<p>So far so good. Now what does this print?</p>
${o.pre[4]}
<p><code>make</code> is long finished when you call <code>c()</code>. Its table should be gone, and the n with it. But it prints 1 and then 2.</p>
<p>You’ve seen that before, in Python, in P1. Now you have to <i>build</i> it. What would you do?</p>

<h3>8. A function has a string tied to it</h3>
<p>A function’s made of two things: its code, and a link to the table in which it was made. That’s the whole secret. As long as somebody has the function, somebody has the link, and as long as there’s a link, the table doesn’t get thrown away.</p>
${o.pre[5]}
<p>And when it’s called? Make a new table for its parameters. Link that one to the table where the function was <i>made</i>. Not to the one of whoever’s calling. In your whole interpreter this is a single line, and it decides whether closures work. If you take the wrong one, most programs will still run, and that’s the annoying thing about it.</p>
<p>One practical matter. <code>return</code> has to get out of several loops and blocks at once. The easiest way is to throw a special exception with the value in it, and catch it at the place where the function was called.</p>

<h3>9. There’s a hole in it</h3>
<p>All that sounds finished, and you could write a game with it. But try this one:</p>
${o.pre[6]}
<p>Read it as a human being. When somebody wrote <code>show</code>, there was only one a, the one on the outside. So it should print “global”, twice. Your interpreter prints “global” and then “block”. Nobody’s changed the function. It’s just begun to mean something else.</p>
<p>You can work out why. <code>show</code> has a string to the table of the block. At the first call there’s no a in there, so you go outward. Then somebody puts an a into that very table. At the second call you find it.</p>
<p>Would it help to <i>copy</i> the table when the function’s made? Then the counter from two pages ago wouldn’t work any more. It needs the real one.</p>
<p>The trouble is that the table answers the wrong question. It says which a is there <i>now</i>. And we want to know which a was <i>meant</i>.</p>

<h3>10. Decide it beforehand</h3>
<p>Which one was meant doesn’t depend on what happens when the program runs. It’s there in the text, and it’ll be the same every time. So you can find it out once, before anything starts.</p>
<p>That’s the third round. It walks through the tree without running anything, and keeps a pile of the blocks that it’s in. When it comes to a name, it looks through the pile from the inside out and counts: the a that’s meant is two blocks further out. And it writes that number into the tree.</p>
${o.pre[7]}
<p>The first a in the inner block gets a 1, since at that point in the text, the inner a isn’t there yet. And when the program runs later on, it goes exactly one link outward and takes what’s there. It doesn’t search any more, so it can’t find the wrong one.</p>

<h3>11. Count the same way</h3>
<p>There’s one condition, and it’s where everybody’s bug is. The running program has to make a table at <i>exactly</i> the places where this round put a block on its pile. If you count one block for a function here, and make two tables over there, one for the parameters and one for the body, then all the numbers are off by one. And some programs will still work.</p>
<p>Names that aren’t in any block are an exception. A function may use something global that only comes further down in the file. So those you still look up by name.</p>
<p>And since you’re walking through the whole text anyway, you can complain about a few things that can’t ever make sense. Two variables with the same name in one block. A <code>return</code> that’s outside of any function. Or <code>var a = a;</code> in a block. For the last one, you need to know that a has been announced and isn’t ready yet.</p>
<p>It gets faster too, by the way. Going two links is less work than asking three tables. Real compilers go further and give each variable a number of its own, and so will you, in the next project.</p>

<h3>12. Objects are easy</h3>
<p>An object needs two things: a link to its class, and a table with its own fields. That’s it. For <code>o.name</code>, look in the fields. If it isn’t there, look for a method in the class, then in the class above that.</p>
<p>But how does a method know whose it is? In <code>person.greet()</code>, you could hand the person over. Only, in Lox you’re allowed to take a method and keep it for later:</p>
${o.pre[8]}
<p><code>g</code> still has to know which person. So what do you do when something has to remember something? You’ve got the tool. When somebody takes a method from an object, make a new function with the same code and one more table in between. In that table, there’s one entry: <code>this</code> is the object.</p>
<p>In the method, <code>this</code> is a variable like any other, one step outside of the parameters. Your third round finds it without being told. You needed nothing new at all. (In JavaScript, <code>const g = person.greet; g()</code> forgets the person. That has cost people a great many evenings. Now you know which table’s missing.)</p>

<h3>13. Above whom?</h3>
<p>The last thing is <code>super</code>. A method wants the version from the class above. Above which class? Look at this, and don’t be too quick:</p>
${o.pre[9]}
<p>The object’s a C. The class above C is B. So you might say: look at the object’s class, and go one up. That gives “B”. But the word <code>super</code> is written in the text of <i>B</i>, and the class above B is A. “A” is right.</p>
<p>If you get it wrong, it can be worse than a wrong letter. Say that C has no m, and B’s own m calls <code>super.m()</code>. With the wrong rule, it finds B’s m again. And that one calls <code>super.m()</code>.</p>
<p>So it’s the text that decides, once again, and not what’s there when it runs. When the class B is made, put a table around its methods with <code>super</code> in it, and let it be A. Python has the same rule:</p>
${o.pre[10]}

<h3>14. One idea, four times</h3>
<p>Do you see what’s happened? A function that remembers a variable, <code>this</code>, <code>super</code>, and the repair for the hole are all the same thing. Somebody has a link to a little table. You built it once and used it four times.</p>
<p>When you find yourself adding a special case to a program, and then another, stop and look whether the thing that you’ve already got would do. It won’t always. But with languages it does surprisingly often, and that’s a large part of what makes Lox a good design and not only a small one.</p>

<h3>15. Slow, and right</h3>
<p>Your interpreter goes through the tree again each time a line runs. In a loop with a million rounds, it asks a million times whether this is a plus or a minus, and it never changes. That’s a lot of asking. A compiler asks once. That’s the next project.</p>
<p>How do you know that it’s right? The checker writes random programs, each of them in Lox and in JavaScript, and compares what they print. In the JavaScript version each variable has a name of its own, so there’s never any doubt about which one’s meant. If the two differ, it’s your third round. And the repository of the book has 265 small Lox programs in it, most with a comment that says what should come out.</p>
${more(`The whole book is free to read: ${a('https://craftinginterpreters.com/contents.html', 'Crafting Interpreters')}. If you only ever read one book about languages, take this one.`)}

<h3>16. Things to try</h3>
<p>In your finished interpreter, make a second table for the body of a function, on purpose. Which checks fail, and why just those?</p>
<p>Write the Fibonacci numbers in Lox and in JavaScript, and time the 27th. Don’t be sad.</p>
<p>Take the program with the hole and write it in JavaScript, with <code>let</code>, and in Python. What do those two say?</p>
<p>And give five programs with a mistake in each to a friend. Do your messages help him? Change the worst one. You’ve been shouted at by compilers all your life, and now you’re the one who decides what it says.</p>

<h3>17. Saying it out loud</h3>
${ask('What’s a closure?', 'A function together with the variables around the place where it was written. It keeps them alive as long as the function exists. In an interpreter, the function holds a link to the table where it was made, and a call makes a new table that’s linked to that one, and not to the caller’s. So a counter can have a private variable without a class. It’s the variable that’s kept, not a copy of the value, so two functions can share one.', 'In a loop, why do three functions all print 3? What can go wrong with memory? (What the function can reach never gets freed.)')}
${ask('What happens between the text of a program and its result?', 'The scanner makes tokens out of characters. The parser makes a tree out of the tokens, and checks the grammar. Then there’s a pass that works out which variable each name refers to, and in many languages also the types. After that an interpreter walks through the tree, or a compiler turns it into bytecode or machine code. Python makes bytecode and interprets that. JavaScript starts like that, and then compiles whatever runs often.', 'Which errors does each step find?')}
${ask('You have to read a small configuration language. Regular expressions, or a parser?', 'If everything’s flat, one key and one value on each line, a regular expression is fine. As soon as something can contain itself, brackets in brackets or blocks in blocks, a regular expression can’t do it, and I’d write a small recursive descent parser. It’s about a hundred lines, and it can give good messages with a line and column. And first I’d ask whether we need a language of our own at all, or whether JSON or TOML would do.', 'Why can’t a regular expression count brackets?')}`,
project: { name: 'mylang', goal: 'A small programming language that you can write programs in.', stages: [
 ['l4', 'a calculator', '<p>Every language has a calculator in it. Take the one from a few pages back and write it again in JavaScript, as <code>calc.mjs</code>, since the lab’s in JavaScript too. Then give it a minus sign in front of a number, and a message when a bracket’s missing.</p>', ['<code>-2*3</code>, <code>2--3</code> and <code>8/4/2</code> are right.', 'A missing bracket gives a message.']],
 ['N2-2', 'three programs', '<p>Give the lab’s second part a command, <code>node mylang.mjs file.lox</code>, and a mode where you type one line after the other. And then use it. Write three programs in your own language: the Fibonacci numbers, one that guesses a number by halving, and one that <i>you’d</i> like to have.</p>', ['The three programs run.', 'An error names its line.']],
 ['N2-4', 'something of your own', '<p>Now with classes. Write something longer, at least sixty lines. A queue, a bank, a small text adventure. You’ll miss things, and you’ll start a list. Pick <i>one</i> from the list and put it into the language. <code>break</code>, or a list, or a few functions for texts.</p><p>Write down the rule in one sentence before you build it, and three examples of its odd cases.</p>', ['A program with 60 lines runs.', 'My addition has a rule, tests, and an example.']],
 ['N2-6', 'give it a name', '<p>And then make a page that teaches it: ten short examples, from <code>print</code> to classes. Say that it’s Lox underneath, by Robert Nystrom, and what you’ve added. It’s JavaScript already, so you can put it on a web page with a text box, and anyone can write a program in your language while you’re sitting next to them.</p>', ['The README, the tests on GitHub, one commit for each stage.', 'I explained out loud how a function remembers variables from outside.']]] },
tasks: {
'N2-1': { title: 'Lab, part 1: words', task: '<code>var x = 3;</code> turns into five pieces, and one for the end.</p><p>What can start with a <code>&lt;</code>? Two things. Write that one decision first, and you have the pattern for all the others. Then look at one character at a time, decide what kind of thing begins here, and read to its end.',
  hints: ['What are the two characters after the 2 in <code>12.5</code>, and in <code>12.x</code>?'],
  done: ['5 of 5 for part 1.', 'I wrote down the tokens of <code>a.b&lt;="x" // y</code> with their kinds.'] },
'N2-2': { title: 'Lab, part 2: it runs', task: 'Your language calculates, decides, repeats, and calls functions. The checker writes random programs and compares yours with JavaScript.</p><p>Start with <code>print 1;</code>. Then <code>print 1 + 2 * 3;</code>, and if 7 comes out, the hardest part’s behind you. Then variables, <code>if</code>, <code>while</code>, functions. Run the checks after every step. This is a big one. Give it a week.',
  hints: ['A node of the tree is a small object: what kind it is, its parts, and a line number.', 'If a program’s refused, it mustn’t print anything. So read the whole text before you run any of it.', 'If a random program fails, take out lines until it’s as short as it gets.'],
  done: ['7 of 7 for part 2.', 'I drew the tree for <code>a = b or 1 + 2 * -c;</code> by hand.'] },
'N2-3': { title: 'Lab, part 3: which one was meant', task: 'Now the round that closes the hole. For each name, it notes how many steps outward it is, before anything runs.</p><p>Take the program with “global” and “block”, and write the number of steps above each name with a pencil. Your code has to come up with the same.',
  hints: ['Keep a pile of tables, from a name to true or false. Is it ready, or only announced?', 'Go through your interpreter and mark every place where it makes a table. Does this round put a block on its pile at each of them?', 'A name that isn’t in any block is global. Leave it without a number.'],
  done: ['4 of 4 for part 3, and part 2 still passes.'] },
'N2-4': { title: 'Lab, part 4: classes', task: 'Classes, objects, <code>this</code>, and inheritance. After that your language can do about as much as the ones that people earn their living with.</p><p>Start with an empty class, and objects that only have fields. Then methods. Then <code>this</code>. And <code>super</code> last of all.',
  hints: ['<code>this</code> is a variable in a table that’s made when the method is taken from the object.', '<code>super</code> is a variable in a table that’s made when the class is. Which of the two lies outside the other?', 'In the third round, remember whether you’re in a class, and whether that class has one above it.'],
  done: ['5 of 5 for part 4, and everything else still passes.', 'I drew all the tables and their links while <code>C().t()</code> runs.'] },
'N2-5': { title: 'With a pencil', task: 'Eight questions about what belongs together, steps, and calls. Draw the tables with the links between them.</p><p>To begin: <code>x = 1;</code> has four pieces and one for the end, so five. The end always gets forgotten.',
  hints: ['For the ones about calls, write down the rule and fill in a table from the small ones up, as in F4.'],
  done: ['I got all 8 in the end, and wrote a line about each one that I had wrong.'] },
'N2-6': { title: 'A way out of the loop', task: 'Lox has no <code>break</code>. Write a page on how you’d add it, before you write any code. It touches all of your rounds.</p><p>Write three small programs with a <code>break</code> in them first. One that works. One where it’s outside of any loop. And one where it’s in a function that’s in a loop. What should each of them do?',
  hints: ['What does your interpreter already do for <code>return</code>?', 'Which round can notice that a <code>break</code> is in the wrong place?'],
  done: ['I wrote it before any code, and marked it afterwards. Then I built it.'] }
}
});
}
}
