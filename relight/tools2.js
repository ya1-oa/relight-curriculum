// Part 5, rewritten from the first line to the last (CP-0043): N5 an HTTP server, N9 a DNS server.
{
const { more, a, run, ask, tryit, talk, work, tb } = GROW, W = 'https://en.wikipedia.org/wiki/', sh = t => `<pre>\n${t}\n</pre>`;

/* ---------- N5 ---------- */
Object.assign(window.RES.N5, {
why: `When you open a web page, your browser connects to a program somewhere else, sends a few lines of text, and gets an answer. That program is a web server, and you write one here, without any library for it. In the end your own browser shows pages that your own code has sent. On the way you meet the questions that every server has to solve: where does a message end, who may read which file, what if a client is slow or hostile? The order follows CodeCrafters’ <i>Build your own HTTP server</i>. The rules come from the standards RFC 9110, 9112 and 6585.`,
lesson: `
<h3>1. Three layers, and only one with a socket</h3>
<p>Here is a complete conversation between a browser and a server. The browser sends:</p>${sh(`GET /index.html HTTP/1.1
Host: localhost
(an empty line)`)}
<p>The server answers:</p>${sh(`HTTP/1.1 200 OK
Content-Length: 13

Hello, world!`)}
<p>The question is called the <b>request</b>, and the answer the <b>response</b>. Both are built alike. The first line says what it is about. Then come <b>fields</b>, each with a name, a colon and a value. The first line and the fields together are the <b>head</b>. After an empty line follows the <b>body</b>, if there is one.</p>
<p>On your own machine you can see it with <code>curl -v http://example.com</code>. Lines that begin with &gt; were sent, and those with &lt; have come back.</p>
<p>A <b>socket</b> is the end of a connection to another program. You write bytes into it, and they come out at the other end. (N3 had pipes. A socket works in both directions, and also between two machines.)</p>
<p>Before you begin, think about testing. Many mistakes in servers depend on <b>when</b> something arrives, and such mistakes are hard to repeat. So keep the network out of as much code as possible:</p>
${tb(['Layer', 'Gets', 'Gives'], ['<b>Reader</b>', 'bytes, in any pieces', 'requests'], ['<b>Connection</b>', 'bytes, in any pieces', 'bytes to send, and if it should close'], ['<b>Server</b>', 'clients', 'nothing: it only moves bytes and watches the clock'])}
<p>The first two are ordinary objects. A test can hand them one byte after the other, and gets the same result every time. Only the last one touches the network, and by then nearly everything has been tested. People call this way of building <b>sans I/O</b>, French for “without input and output”.</p>
${tryit('Where would you put the rule “a client may take at most 30 seconds for a request”?', 'Into the server, since only it knows the clock. But let the test hand over the time as a number. Then the test needn’t wait for 30 seconds.')}

<h3>2. A stream has no messages</h3>
<p>The browser sends its request with one call. Your program reads with one call. Do you get the whole request? Often, on your own machine. Over a real network not always. The connection carries <b>bytes</b>, one after the other. It doesn’t know where one message ends and the next begins.</p>
<p>So a piece can end in the middle of <code>Content-Le</code>. Or it holds the end of one request and the next two complete ones. A program that expects one request for each read works in every test at home, and fails for the first customer.</p>
<p>The remedy: keep what you can’t use yet. The reader has a store of bytes, called a <b>buffer</b>. New bytes are added at the end. Then it looks: is there a complete request at the beginning? If yes, take it out. If no, wait for more.</p>
${run('The same bytes in three different pieces. Is the result the same?', `
class Reader:
    def __init__(self): self.buf = b''
    def feed(self, data): self.buf += data
    def next(self):
        end = self.buf.find(b'\\r\\n\\r\\n')
        if end < 0: return None
        head = self.buf[:end].decode()
        self.buf = self.buf[end + 4:]
        return head.split('\\r\\n')[0]

data = (b'GET /a HTTP/1.1\\r\\nHost: x\\r\\n\\r\\n'
        b'GET /b HTTP/1.1\\r\\nHost: x\\r\\n\\r\\n')
for size in (1, 7, 100):
    r, got = Reader(), []
    for i in range(0, len(data), size):
        r.feed(data[i:i + size])
        while (q := r.next()): got.append(q)
    print(size, got)
`)}
<p><code>\\r\\n</code> is the line end in HTTP, two characters. The empty line is therefore <code>\\r\\n\\r\\n</code>.</p>
<p>Look at the <code>while</code> loop. A client may send several requests without waiting for the answers. This is called <b>pipelining</b>. With an <code>if</code> in its place, the second request would lie in the buffer until something else arrives.</p>
<p>The real reader has to know more: it may be waiting for a head, for a body of a known length, or for a piece of a body. That is a machine with states again (F1b). The best test for it is one sentence long: <b>cut the same bytes in any way, and the result must be the same.</b></p>
<p>This has a consequence for errors. Suppose that a head has a mistake in the first line, and is also too long. If you complain about each line as it arrives, the answer depends on how the bytes were cut. So judge a head only when it is complete, or when it is certainly too long. The standard has a second reason for this: a later field may change everything, for example say who is asking.</p>
${tryit('How long may the buffer become, if a client sends letters and never an empty line?', 'Without a limit it grows until your memory is full. So the reader needs a largest size for a head, and beyond it gives up with an error.')}

<h3>3. Where the body ends</h3>
<p>When a browser sends a form or a file, there is a body behind the head. How long is it? The head must say so, and there are two ways.</p>
<p><b>Way 1: <code>Content-Length: 500</code>.</b> After the empty line, exactly 500 bytes follow.</p>
<p><b>Way 2: in pieces.</b> Sometimes the sender doesn’t know the length yet. Then it writes <code>Transfer-Encoding: chunked</code>, and sends pieces, each with its size in front, in base 16. The size 0 is the end:</p>${sh(`4\\r\\n
lamp\\r\\n
0\\r\\n
\\r\\n`)}
<p>What if a request has <b>both</b> fields? They might contradict each other. Is this only a strange case? No, it is an attack. Here is how it works.</p>
<p>In front of many servers stands another program, a <b>proxy</b>, which passes on the requests of all customers over the same connection. An attacker sends a request with <code>Content-Length: 6</code> and <code>Transfer-Encoding: chunked</code>, and these six bytes as the body: <code>0\\r\\n\\r\\nG</code>.</p>
<ol><li>The proxy goes by the length. Six bytes, all fine, passed on.</li><li>Your server goes by the pieces. The size 0 is the end, after five bytes. The G stays in the buffer.</li><li>The next request on this connection comes from <b>another customer</b>: <code>POST / …</code>. Your server puts it behind the G, and reads <code>GPOST /</code>.</li></ol>
<p>With more than one letter, the attacker writes the beginning of a stranger’s request. This is called <b>request smuggling</b>. The two programs disagreed about where a message ends, and that was all it took.</p>
<p>So the rules have to be exact, and in doubt you refuse:</p>
<ol><li>Both fields together: refuse, with the status 400, “bad request”. (The standard allows another way. The lab takes the strict one.)</li><li>Transfer-Encoding, and chunked isn’t the last entry: 400, since nobody can tell the end.</li><li>Content-Length that isn’t a plain number, or two different ones: 400.</li><li>Neither of them: there is no body.</li></ol>
${run('Which of these does Python accept as a number? Which should a server accept?', `
import re
for text in ['12', '+3', ' 3 ', '1_0',
             '٣', '-1', '']:
    try: python = int(text)
    except ValueError: python = 'no'
    strict = bool(
        re.fullmatch('[0-9]+', text))
    print(repr(text), python, strict)
`)}
<p>Python is generous, and here that is a gap: another program may read <code>1_0</code> differently. So check for the exact form first, and convert afterwards. For the same reason the lab refuses a space before the colon and a lone <code>\\r</code>.</p>
<p>After the last piece, the sender may add more fields. Don’t simply mix them into the head. Somebody could slip in a second <code>Host</code> after your checks. The lab throws them away.</p>
<p><b>After such an error, close the connection.</b> You don’t know where the next request begins. Everything that you read from now on might be a part of the bad one.</p>
${tryit('Read this body: 5\\r\\nHello\\r\\nA\\r\\n, my world!… How long is the second piece?', 'A is base 16 and means 10. So it is “, my world”, and the exclamation mark doesn’t belong to it any more. In fact after the 10 characters \\r\\n must come, so this body is damaged.')}

<h3>4. What a method promises</h3>
<p>The first word of a request is the <b>method</b>: GET fetches something, PUT stores something at an address, DELETE removes it, and POST hands over data to be worked on, such as an order.</p>
<p>Now imagine that the connection breaks before the answer arrives. Did the server carry out the request? The client can’t know. May it simply send it again? With GET, of course. With an order, you would get two parcels. The standard has two words for this:</p>
<ul><li><b>Safe:</b> the client doesn’t ask for any change.</li><li><b>Idempotent:</b> doing it twice has the same effect as doing it once.</li></ul>
${tb(['Method', 'Safe', 'Idempotent'], ['GET, HEAD', 'yes', 'yes'], ['PUT, DELETE', 'no', 'yes'], ['POST', 'no', '<b>no</b>'])}
<p>(HEAD is a GET that wants only the head.) A DELETE is idempotent because the file is gone afterwards, whether you ask once or twice. The answers may differ: in the lab the first gets 204, “done, no content”, and the second 404, “not found”. Only the effect counts.</p>
<p>These are promises, and <b>your</b> program has to keep them. If <code>GET /page?do=delete</code> deletes a page, then a search engine that follows all links will delete your site. This has happened to people.</p>
${tryit('“Add 1 to the counter” and “set the counter to 7”: which is idempotent, and which method fits?', 'Setting it to 7 is idempotent, so PUT. Adding 1 isn’t, so POST. If you can say something as “it should be like this” and not as “do this”, repeating becomes harmless.')}

<h3>5. From a path to a file</h3>
<p>The browser asks for <code>/pictures/lamp.png</code>, and you have a folder with your site. Put them together, open the file, send it. Now somebody asks for <code>/../../etc/passwd</code>. Two dots mean “the folder above”. So you would send a file from outside.</p>
<p>The obvious repair is to refuse two dots. The attacker writes <code>%2e%2e</code>. In addresses, a % with two digits stands for a byte, and 2e is the dot. If you check first and translate afterwards, he gets through. The <b>order</b> of the steps decides:</p>
<ol><li>Cut off everything from the first <code>?</code>.</li><li>Translate <code>%2e</code> and the like into bytes, <b>once</b>.</li><li>Now look at each part between the slashes, and refuse <code>..</code> and other special ones.</li><li>Let the system follow all links, and check that the result is still inside your folder.</li></ol>
${run('Which requests leave the folder in the bad version, and which in the good one?', `
from urllib.parse import unquote
import posixpath as P
root = '/srv/www'

def bad(path):
    if '..' in path: return 'refused'
    return P.normpath(root + unquote(path))

def good(path):
    path = unquote(path.split('?')[0])
    if '..' in path.split('/'):
        return 'refused'
    full = P.normpath(root + path)
    if not (full + '/').startswith(
            root + '/'):
        return 'refused'
    return full

for p in ('/a.html', '/../x',
          '/%2e%2e/x', '/b..c'):
    print(p, '|', bad(p), '|', good(p))
`)}
<p>The bad version also refuses <code>/b..c</code>, a harmless name. And look at the slash in the last check. Without it, the folder <code>/srv/www2</code> would pass as a part of <code>/srv/www</code>, because the text begins alike. (On a real disk use <code>os.path.realpath</code>, which also follows symbolic links.)</p>
<p>N4 had the same problem with names in a tree, and B6 with uploads. It appears <b>wherever a name from outside becomes a path</b>.</p>
<p><b>Writing.</b> With PUT, don’t open the old file and write into it. Somebody who reads it at this moment gets half of the new page. Write another file and rename it, as in N4.</p>
${tryit('Why translate only once? What is %252e?', '%25 stands for the percent sign itself. So %252e becomes %2e after one round, and that is an ordinary, strange file name. With a second round it would become a dot, after your check has already passed it.')}

<h3>6. Asking whether anything has changed</h3>
<p>You visit a page again. Your browser still has the picture from yesterday. Must it load it again? It asks: “I have the version with this mark. Is it still current?”</p>
<p>The mark is called an <b>ETag</b>. Your server computes it, for example from the hash of the content, and sends it along: <code>ETag: "a1b2"</code>. Next time the browser writes <code>If-None-Match: "a1b2"</code>. If the mark still fits, you answer <b>304</b>, “not modified”, without a body. A picture of 2 MB becomes a few lines.</p>
<p><b>The same mark prevents lost work.</b> Ana and Ben load the same page and change it. Ana saves. Ben saves, and Ana’s work is gone, without any message. Now let both send <code>If-Match: "a1b2"</code>: “only if it is still the version that I have seen”. Ana succeeds, and the content gets a new mark. Ben’s mark no longer fits. He gets <b>412</b>, “condition failed”, and can look at what has changed. B3 does this in databases.</p>
${run('Ana and Ben both start from the same version. Who loses?', `
import hashlib
def mark(text):
    return hashlib.sha256(
        text.encode()).hexdigest()[:6]

page = 'the lamp is red'
def put(new, if_match):
    global page
    if if_match != mark(page): return 412
    page = new
    return 204

seen = mark(page)       # both load it
print('Ana', put('the lamp is blue', seen))
print('Ben', put('the lamp is off', seen))
print(page)
`)}
<p>One case is awkward. Ana’s PUT succeeds, but the answer gets lost. She sends it again, and now gets 412, because of <b>her own</b> change. The lab lets it be so. Her program can find out with a GET whose content is there.</p>
<p>Some more forms that you need for the lab:</p>
<ul><li><code>If-None-Match: *</code> with a PUT means “only if there is nothing yet”. So two people can’t both create the same page.</li><li>A server that wants everybody to be careful can answer a PUT without any condition with <b>428</b>, “condition required”.</li><li>A mark is <b>strong</b> if it changes with every byte. A weak one, written <code>W/"…"</code>, only says “good enough”. For If-Match you need a strong one. A hash is strong.</li><li>There is an older way with dates, <code>Last-Modified</code>. A date counts whole seconds, and two changes within one second look the same. The lab has only marks.</li></ul>
<p><b>In which order?</b> First ask what the answer would be without a condition. If that is an error such as 404, send it. Otherwise look at If-Match, then at If-None-Match, and at last at the range from the next section.</p>
${tryit('A GET with If-None-Match for a file that has been deleted: 304 or 404?', '404. Without the condition the answer would be an error, so the condition isn’t looked at.')}

<h3>7. One file, several contents</h3>
<p><b>Compressed.</b> A browser that sends <code>Accept-Encoding: gzip</code> can unpack. So send text compressed, and it becomes several times shorter. Four details are often forgotten:</p>
<ul><li><code>gzip;q=0</code> means <b>not</b> gzip. The number after q says how welcome something is, from 0 to 1.</li><li>Short texts get longer. In our measurement 20 bytes became 40, and 1,000 bytes of ordinary words became 253.</li><li>The compressed form is another content, so it needs <b>another mark</b>.</li><li>Between you and the browser there may be stores that keep answers for others, called <b>caches</b>. They must know that this answer depends on a field: <code>Vary: Accept-Encoding</code>. Otherwise somebody whose program can’t unpack gets the compressed bytes.</li></ul>
<p><b>Only a part.</b> A download stops after 1,000 of 5,000 bytes. The browser asks for the rest: <code>Range: bytes=1000-</code>. You answer <b>206</b>, “partial content”, and <code>Content-Range: bytes 1000-4999/5000</code>. Both ends count: <code>bytes=2-5</code> are <b>four</b> bytes, the fence of S1 again. <code>bytes=-3</code> means the last three.</p>
${run('Ten bytes, 0 to 9. What does each range give?', `
def part(text, n):
    a, b = text.split('-')
    if a == '':
        k = int(b)
        first, last = max(0, n - k), n - 1
    else:
        first = int(a)
        last = min(int(b), n-1) if b else n-1
    if first >= n or first > last:
        return 416
    return first, last

data = '0123456789'
for r in ('2-5', '7-', '-3', '8-99', '10-'):
    p = part(r, 10)
    print(r.ljust(5), p,
        '' if p == 416 else data[p[0]:p[1]+1])
`)}
<p>And if the file was replaced in the meantime? Then the browser would glue the new end to the old beginning. So it adds <code>If-Range</code> with the mark of its first part. If the mark still fits, it gets the rest. If not, the whole new file with 200. The lab always sends the whole file in this case, which is safe.</p>
<p>A server may always ignore Range and send everything. It should be careful with requests for very many parts at once: they cost the client one line, and the server a lot of work. The lab ignores all requests for more than one part. And it doesn’t compress when a part was asked for, because then it would be unclear which bytes are counted.</p>
${tryit('A file has 0 bytes, and a client asks for bytes=0-0. What now?', 'There is no byte number 0, so the range can’t be satisfied: 416. The first byte that was asked for must exist.')}

<h3>8. Keeping the connection</h3>
<p>Before the first byte of a request can travel, the two machines must agree on a connection, and that costs one trip there and back. A page with 50 pictures would pay this 50 times. So in HTTP/1.1 the connection stays open, unless one side writes <code>Connection: close</code>. (In the older 1.0 it was the other way round.) We measured on one machine, where a trip takes nearly no time:</p>
${tb(['', 'Microseconds for a request'], ['a new connection each time', '252'], ['one connection, one request after the other', '53'], ['one connection, all requests at once', '10'])}
<p>This works only if the browser knows where each <b>response</b> ends. So every response says its length. Three kinds never have a body, whatever the fields say: the answer to HEAD, and the statuses 204 and 304. The answer to HEAD still shows the length that GET would have. If you send a body there by mistake, the browser takes it for the beginning of the <b>next</b> response. Then every picture is wrong by one, and the search for the cause takes an evening.</p>
<p>Responses carry no number. The first belongs to the first request, the second to the second. So send them in this order, even if a later one is ready sooner.</p>
<p><b>Ask before a large upload.</b> A client can send only the head, with <code>Expect: 100-continue</code>, and wait. You answer <b>100</b>, “go on”, or refuse at once, for example with <b>413</b>, “too large”. That saves sending 3 GB for nothing. You must answer immediately and not wait for the body, or both sides wait for each other.</p>
${tryit('The connection breaks after five requests were sent at once, and two responses came. What may the client repeat?', 'It doesn’t know which of the last three were carried out. It may repeat the idempotent ones, such as GET. If a POST is among them, it can’t know. So one shouldn’t send anything after a POST until its answer has come.')}

<h3>9. Text from outside in a response</h3>
<p>After a login you send the user back to the page where he came from. Its address stands in the request, and you write it into a field: <code>Location: /page</code>. What if somebody puts a line end into this address?</p>
${run('How many fields does the browser see?', `
wanted = '/page\\r\\nSet-Cookie: user=admin'
print('HTTP/1.1 302 Found\\r\\n'
      'Location: ' + wanted + '\\r\\n')
`)}
<p>One value has become two fields. With two line ends in a row, the attacker could even begin a body or a whole second response. This is called <b>response splitting</b>.</p>
<p>Where do you defend yourself? Not in every place that writes a field, because one will be forgotten. Only <b>one</b> function in your program should turn a response into bytes. It alone writes line ends, and refuses every value that contains one.</p>
${tryit('In which other languages did you meet this kind of attack?', 'SQL in B6 and the shell in N3. Data from outside gets into a text that is read as instructions. Here the instruction is the line end.')}

<h3>10. Many clients, and slow ones</h3>
<p>The simplest server treats one client after the other. Now somebody connects and says <b>nothing</b>. Your program waits for him, and everybody else waits too. One silent client has stopped the server.</p>
<p>There are two usual ways out. Either each connection gets a <b>thread</b> of its own, a second line of work inside the same program (P2). Or a single thread watches many sockets, and works on the one where something has arrived. That is called an <b>event loop</b>. The lab leaves the choice to you.</p>
<p>In both cases you need limits.</p>
<p><b>Time.</b> A client sends one byte every five seconds. It is never silent. If you start to count again after each byte, it keeps its place for hours. A few hundred of them fill the server. This attack is known as <b>Slowloris</b>. So set a time for the <b>whole</b> request, and not for the pause between two bytes.</p>
<p><b>Number.</b> Every connection costs memory. Decide how many you allow, and refuse others quickly with <b>503</b>, “service unavailable”. If one single client asks too often, that is <b>429</b>, “too many requests”. And give a place back on <b>every</b> way out of your code, also after an error. If one way is forgotten, the server works for a week and then refuses everybody. In Python, <code>try … finally</code> or <code>with</code> does this.</p>
<p><b>The end.</b> You refuse an upload of 3 MB with 413 and close the connection at once. The client is still sending. Your system gets bytes for a connection that no longer exists, and answers with a hard “reset”. Then the client’s system may throw away your 413 before anybody has read it. The user sees “connection lost”, and tries again. The right order: stop <b>sending</b>, go on reading for a moment and throw the bytes away, and only then close.</p>
${tryit('200 threads, and each request waits 100 ms for a database. How many requests per second can this server do at most?', 'Each thread does 10 in a second, so 2,000. If the database needs 1 second one day, it is 200, and the others have to wait. That is Little’s law, which Z1 uses for planning.')}

<h3>11. Where the lab is simpler than the standard</h3>
<p>We compared the lab with the three standards. Two of its rules were wrong and have been corrected. These differences remain, and each is a good exercise when all checks pass:</p>
<ul><li>A list may contain empty places, as in <code>chunked,</code> with a comma at the end. A receiver should put up with a few. The lab refuses this one.</li><li>A method that is longer than any known one should get 501, “not implemented”. The lab says 414, as for each first line that is too long.</li><li>After a PUT, a server may send the new mark. The lab doesn’t, so a client has to ask for it.</li><li>An error should explain itself in the body. Those of the lab may be empty.</li><li>There are no dates, no If-Range, no early refusal except for size, and no answer to OPTIONS except 405, “method not allowed”.</li></ul>

<h3>12. How you know it is right</h3>
<p>Part 1 is tested with 600 streams of random requests, cut at random places. Part 2 has a list of paths that try to escape. Part 4 has clients that behave badly on purpose: slow ones, silent ones, and some that disappear in the middle. Then two come that weren’t written for this course: Python’s <code>http.client</code>, and <code>curl</code> if you have it.</p>
<p><b>Don’t put this server on the internet.</b> It has no encryption. It holds whole files in memory. And between checking a path and opening the file, somebody with access to the folder could exchange a link. The checks show that it withstands what <b>they</b> try. A real server has withstood years of attacks by people with more imagination.</p>
${more(`${a('https://www.rfc-editor.org/rfc/rfc9112.html', 'RFC 9112')}, the bytes, and ${a('https://www.rfc-editor.org/rfc/rfc9110.html', 'RFC 9110')}, the meaning. Section 9 of the second explains the methods, and it is easier to read than one expects.`)}

${work([
 '<b>Talk to a server by hand.</b> <code>nc localhost 8000</code> (or <code>telnet</code>), then type a GET request with an empty line at the end. Type it very slowly. What does your server do?',
 '<b>Look at a real page.</b> Open the network tools of your browser on a site that you use. Find a 304, a compressed file and a redirection.',
 '<b>Take out the limit.</b> Without the time limit, open 300 silent connections to your own server from a small program. When does it stop to answer?',
 '<b>One wrong byte.</b> Say a Content-Length that is too large by 1. What does the browser do? And too small by 1?'], [
 'Draw the states of the reader: which are there, and which bytes lead from one to the next?',
 'Write a table of all status codes in this module, each with a situation from daily life.',
 'A friend wants to write “GET /logout”. Explain in five sentences what can go wrong.'])}
${talk(
 ask('What happens when I type an address into the browser and press Enter?', 'The browser takes the address apart and looks up the name with DNS. It opens a TCP connection, and for https agrees on encryption. It sends a GET request with a head. The server finds the end of the head, turns the path into a file or a function, and answers with a status, fields and a body whose length is given. The browser reads the page, finds pictures and scripts, and asks for them, mostly over connections that are already open. What it has already, it only asks about, with an ETag.', 'Where can caches sit on this way? What changes if the server is slow to answer?'),
 ask('What does idempotent mean, and why do you care?', 'Doing it twice has the same effect as doing it once. I care because networks lose answers, and then a client can’t know if its request was carried out. If the operation is idempotent, it just tries again. PUT and DELETE are, POST isn’t. For a payment I add a key that the client chooses, so that the server recognises the second attempt.', 'Where does the server store the key, and for how long?'),
 ask('How would you protect a server from slow clients?', 'A time limit for the complete request, not only for the pause between bytes. A limit on the number of connections, and per client. Limits for the size of head and body. And one slow client must not hold a whole thread, so either many cheap connections with an event loop, or a proxy in front that collects requests and passes on only complete ones.', 'What do you answer when the server is full? Why quickly?'))}
`});

/* ---------- N9 ---------- */
Object.assign(window.RES.N9, {
why: `You type a name such as <code>example.com</code>. Computers find each other by number. So before anything else, somebody has to turn the name into an address. This is the work of DNS, the domain name system. No single machine knows all names. Each knows a small part, and whom to ask for the rest. You build all of it here: the bytes of a question, a server that knows some names, a program that finds any name beginning at the root, and one that serves real clients. The order follows CodeCrafters’ <i>Build your own DNS server</i>, which covers the bytes and the forwarder. All rules come from the standards (RFC 1034, 1035 and later ones).`,
lesson: `
<h3>1. A tree that nobody owns as a whole</h3>
<p>Ask for an address on your own machine:</p>${sh(`$ dig +short example.com
$ dig +trace www.example.com`)}
<p>The first gives you a number. The second shows how it was found. Read the name from <b>right to left</b>, and you have the way:</p>
<ol><li>Ask a <b>root</b> server: “where is www.example.com?” It says: “I don’t know, but these servers know about <code>com</code>.”</li><li>Ask one of those. “I don’t know, but these know about <code>example.com</code>.”</li><li>Ask one of those. “It has this address.”</li></ol>
<p>So the names form a tree, with the root at the top. The tree is cut into pieces, called <b>zones</b>, and each zone has its own servers and its own owner. Passing somebody on to the servers further down is a <b>delegation</b>, and the answer that does so is a <b>referral</b>.</p>
<p>That is why millions of people can add names without asking a central office. The root knows only the next level.</p>
<p>There are two kinds of programs, and beginners mix them up because both are called “DNS server”:</p>
${tb(['Program', 'Knows', 'Answers'], ['<b>Authoritative server</b>', 'its own zones, from a file', 'only questions about these'], ['<b>Resolver</b>', 'at first only the root servers', 'any question, by asking others'])}
<p>Your telephone asks a resolver, usually the one of its network. The resolver goes the whole way, and remembers what it has learned.</p>
${tryit('Which servers would have to be changed if you move your site shop.example.com to a new address?', 'Only those for the zone example.com. Neither com nor the root know the address, so they needn’t be told.')}

<h3>2. The message</h3>
<p>Question and answer have the same form. At the beginning stand 12 bytes: a number that the client chooses, so that it can match the answer; some flags; and how many entries follow in each of four parts. The parts are the <b>question</b>, the <b>answer</b>, the <b>authority</b> (who is responsible) and <b>additional</b> facts.</p>
<p>An entry is called a <b>record</b>. It has a name, a type, a number of seconds during which it may be remembered (the <b>time to live</b>, TTL), and data. These types are enough:</p>
${tb(['Type', 'Data'], ['A, AAAA', 'an address with 4 or with 16 bytes'], ['NS', 'the name of a server for this zone'], ['CNAME', 'another name: “I am only an alias for …”'], ['MX', 'the server that takes the mail'], ['TXT', 'any text'], ['SOA', 'facts about the zone itself (section 5)'])}
<p>How is a name written? Not as text with dots. Each part has its length in front, and a 0 stands at the end:</p>
${run('Where is the second name shortened? What do the bytes c0 0c say?', `
def name(text):
    out = b''
    for part in text.split('.'):
        out += bytes([len(part)])
        out += part.encode()
    return out + bytes(1)

print(name('www.example.com'))
head = bytes(12)
msg = head + name('example.com')
place = 12       # where that name begins
short = bytes([0xc0 | place >> 8,
               place & 255])
www = b'\\x03www' + short
print(www.hex(' '), len(www), 'bytes, not',
      len(name('www.example.com')))
`)}
<p>A part has at most 63 bytes. So the top two bits of a length are always 0, and this leaves room for a trick. If both are <b>1</b>, it isn’t a length. Then the other 14 bits are a <b>place in the message</b>: “the name goes on there”. Since the same names appear again and again, this saves a lot. A referral to 13 servers with their addresses needs 465 bytes in this way, and 930 without it. That mattered, because a message was meant to fit into 512.</p>
${tryit('How is the root itself written, whose name is empty?', 'As a single 0 byte: no part, and at once the end.')}

<h3>3. A reader that can’t be trapped</h3>
<p>You are reading a name and find “go on at place 12”. At place 12 stands: “go on at place 12”. Your program jumps for ever. One packet of a few bytes, sent by a stranger, has stopped your server.</p>
<p>You could count the jumps and give up after 20. But there is a rule that makes the circle impossible: <b>a jump must lead to a place before the piece that you are reading now began.</b> So each jump goes strictly backwards. A number that only gets smaller must stop.</p>
${run('The second message contains a circle. How does the reader notice?', `
def read(msg, at):
    parts, limit = [], at
    while True:
        n = msg[at]
        if n >= 192:
            to = (n & 63) << 8 | msg[at + 1]
            if to >= limit:
                return 'refused: not backwards'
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
<p>Remember this way of thinking for every program that reads foreign data: <b>name a quantity that gets smaller with each step.</b> Then you know that it ends.</p>
<p>Two more limits are necessary. Short pieces can add up to a long name, so count the whole length and stop at 255 bytes. And the program above reads beyond the end of the message if the last length lies. In Python that gives an error, and in C it would read foreign memory (S3).</p>
${tryit('Why isn’t it enough to demand that a jump leads to a smaller place than the jump itself?', 'Because between two jumps you read forwards. From place 0 you read a part, come to a jump at place 5, which leads to 0, and so on for ever. Each jump goes backwards, and you still run in a circle. So compare with where the piece began.')}

<h3>4. What a server says about its zones</h3>
<p>You own the zone <code>example</code>, and a question arrives. There are five possible situations:</p>
${tb(['Situation', 'Status', 'Answer', 'Authority'], ['the name exists, with this type', '0', 'the records', ''], ['the name exists, but not with this type', '0', '(empty)', 'SOA'], ['the name doesn’t exist', '3, “no such name”', '(empty)', 'SOA'], ['it is an alias', 'that of the target', 'the CNAME, then what the target has', 'as for the target'], ['it belongs to a zone further down', '0', '(empty)', 'the NS records'])}
<p>In the first four, you set the flag <b>aa</b>: “I am responsible for this”. In a referral, you don’t.</p>
<p><b>Rows 2 and 3 look alike and mean very different things.</b> You have an address for <code>a.b.example</code>, and nothing else. Now somebody asks for <code>b.example</code>. Does this name exist? Yes, because something lies below it. So the answer is “nothing of this type”. If you say “no such name”, a resolver may conclude that nothing exists below it either, and <code>a.b.example</code> becomes unreachable.</p>
${run('Four names. Which one really doesn’t exist?', `
zone = {'example': {'SOA'},
        'www.example': {'A'},
        'a.b.example': {'A'}}

def look(name, kind):
    if kind in zone.get(name, ()):
        return 'found'
    exists = any(n == name or
                 n.endswith('.' + name)
                 for n in zone)
    return ('nothing of this type'
            if exists else 'no such name')

for q in ('www.example', 'a.b.example',
          'b.example', 'x.example'):
    print(q, 'MX:', look(q, 'MX'))
`)}
<p>Four more rules will cost you time in the lab, so read them twice:</p>
<ul><li><b>Glue.</b> The server for <code>sub.example</code> is called <code>ns1.sub.example</code>. To find its address you would have to ask that same server. So the zone above adds the address to the referral. This copy is called <b>glue</b>. It only helps to find the server, and isn’t an answer.</li>
<li><b>The star.</b> A record for <code>*.example</code> stands for names that <b>don’t</b> exist. If <code>real.example</code> exists, the star says nothing about it, whatever the type, and nothing about <code>x.real.example</code>. Look for the nearest name above that exists. Only a star directly below that one counts.</li>
<li><b>An alias stands alone.</b> A name with a CNAME may have no other ordinary records. Otherwise the alias and its target could say different things.</li>
<li><b>From address to name.</b> You can’t search the tree by address. So addresses are names too, in a branch of their own. The numbers are written backwards, because in names the general part stands at the end: 192.0.2.10 becomes <code>10.2.0.192.in-addr.arpa</code>, with a record of the type PTR.</li></ul>
${tryit('*.example has an address. Which of these get it: x.example, x.y.example, www.example (which exists with an MX only)?', 'x.example does. x.y.example too, if y.example doesn’t exist, since example is then the nearest name that exists. www.example doesn’t, because it exists. The answer there is “nothing of this type”.')}

<h3>5. Several servers, one zone</h3>
<p>If the only server for your zone fails, nobody finds your site, although the site itself works. So every zone must have at least two servers. One of them, the <b>primary</b>, reads the file. The others copy the zone from it. How do they know when to copy again? The SOA record says it, with five numbers:</p>
${tb(['Number', 'Meaning'], ['serial', 'the version. It grows with every change'], ['refresh', 'how often the others ask for the version'], ['retry', 'how long they wait after a failure'], ['expire', 'how long they go on answering if they can’t reach the primary'], ['minimum', 'today: how long a “no” may be remembered'])}
<p>So for a time, the servers may give different answers. The designers of DNS decided this on purpose: it is more important that you get <b>an</b> answer than that every copy changes at the same moment. E3 and E4 are about exactly this choice.</p>
<p>The serial number has 32 bits and may run over. So “newer” means: ahead by less than half of the circle. After 4,294,967,295 comes 0, and that counts as newer.</p>
${tryit('You change an address in the file and forget to increase the serial number. What happens?', 'The primary gives the new address. The others see the same version, and copy nothing. So the answer depends on which server is asked, and the mistake seems to come and go.')}

<h3>6. Walking down</h3>
<p>Now the resolver. The basic loop is short: begin with the root servers; ask one of them for the whole name; if you get a referral, go on with the servers it names; if you get an answer, you are done.</p>
${run('Four servers in memory. Follow the way of the question.', `
net = {
 'root': {'com': 'server-com'},
 'server-com': {
     'example.com': 'server-ex'},
 'server-ex': {
     'www.example.com': '192.0.2.10'}}

def ask(server, name):
    for known, value in net[server].items():
        if name == known or \\
                name.endswith('.' + known):
            return value

def find(name):
    server = 'root'
    for step in range(10):
        got = ask(server, name)
        print(f'  {server} says {got}')
        if got is None: return 'not found'
        if got not in net: return got
        server = got

print(find('www.example.com'))
print(find('www.example.org'))
`)}
<p>The rest of the program is about what can go wrong:</p>
<ul><li><b>A server is silent.</b> There are several for each zone. Ask the next.</li><li><b>A referral doesn’t lead down.</b> It must be for a zone <b>below</b> the present one and on the way to your name. Otherwise two servers could send you back and forth for ever.</li><li><b>A server without an address.</b> You learn its name, but no glue. Then finding its address is a question of its own, with a new walk from the root. Remember what you are already looking for, or you go in circles.</li><li><b>Aliases in a circle.</b> a is an alias for b, and b for a.</li></ul>
<p>All of these can also be built <b>on purpose</b>. A hostile server sends a referral with twenty names, each of which leads to twenty more. One small question makes your resolver send thousands. You could write a check for each trick. But a simple counter stops them all: the lab allows 100 messages for one question, and then gives up. The old standard already says it: put a limit on the work first.</p>
${tryit('Which quantity gets smaller if every referral has to lead further down?', 'The distance to your name: the number of parts between the present zone and the name. A name has at most 127 parts, so a walk without aliases must end.')}

<h3>7. Whom to believe</h3>
<p>Questions usually travel over <b>UDP</b>. That is a way to send single packets, without a connection. It has a weakness: anybody can write any sender’s address on a packet, as on a letter. So an attacker sends your resolver a false answer: “bank.example is at <b>my</b> address”. If the resolver believes it, it keeps it, and tells it to all its users. This is <b>cache poisoning</b>. There are two lines of defence.</p>
<p><b>First: is this the answer to my question?</b> Compare the sender, the ports, the number that you have chosen, and the question itself. An attacker who can’t see your packets has to guess. The number has 16 bits: 65,536 possibilities. That isn’t much. If you also send each question from a random <b>port</b>, there are up to 64,000 times as many. Both must be truly random, and not counted up.</p>
<p>How likely is a hit? Divide the false packets that arrive before the true answer by the number of possibilities:</p>
${run('7,000 packets a second, and 0.1 s until the true answer. How long until his chance is one half?', `
from math import log
def seconds(ports, race):
    p = 7000 * 0.1 / (2.5 * ports * 65536)
    races = log(0.5) / log(1 - p)
    return races * race

print('one port, a race each hour:',
      round(seconds(1, 3600) / 86400, 1),
      'days')
print('one port, a race each 0.1 s:',
      round(seconds(1, 0.1)), 'seconds')
print('64,000 ports:',
      round(seconds(64000, 0.1) / 3600),
      'hours')
`)}
<p>(2.5 is the usual number of servers for a zone. He must guess that one too.) Why a race every 0.1 seconds? One would think that he has to wait until the record is forgotten. But he asks for <code>1.bank.example</code>, then <code>2.bank.example</code>, and so on. None of these is remembered, so each question opens a new race. And his false answer says: “that is an alias for <b>www.bank.example</b>, which has this address”. We tried this on our own solution of the lab, and the false address was believed.</p>
<p>There is one more trap. 20 users ask the same question at the same moment, and you send it 20 times, with 20 numbers. Now a false packet has 20 chances. So send equal questions only once, and share the answer.</p>
<p><b>Second: may this server say that at all?</b> The servers of <code>d.example</code> may answer your question correctly and add: “by the way, www.bank.example has moved”. Take only records whose names lie in the zone of the server that you have asked. If an alias leads out of the zone, look for the target yourself.</p>
<p>All this makes forging expensive for somebody who can’t see your traffic. It doesn’t stop somebody who sits on the line. For that, the answers must be signed. This extension is called DNSSEC, and the lab doesn’t have it.</p>
${tryit('Why isn’t it enough to check the name and the type in the answer?', 'The attacker knows them, because he has asked the question himself. Only what he can’t know helps: the number and the port.')}

<h3>8. Remembering, also what isn’t there</h3>
<p>If every question went to the root, the root servers would collapse, and every page would open slowly. So a resolver remembers. In our run on a small tree of real servers, the first question took 3 messages. The next one in the same zone took 1. The same question again took none.</p>
<p>A record is valid for its TTL, for example 300 seconds. If you pass it on after 100 seconds, say <b>200</b>. If each resolver in a chain began again at 300, an old address would never disappear.</p>
${run('Three questions. What does the store answer, and with which time?', `
store = {}
def put(name, value, ttl, now):
    store[name] = value, now + ttl

def get(name, now):
    if name in store:
        value, until = store[name]
        if until > now:
            return value, until - now
        del store[name]
    return 'ask again'

put('www', '192.0.2.10', 300, now=0)
for t in (0, 100, 301):
    print(t, get('www', t))
`)}
<p><b>“No” is remembered too.</b> Otherwise every typing error would cost a full walk. For how long? The SOA record in the answer says it: the smaller of its own TTL and its last number. “No such name” is valid for all types, and “nothing of this type” only for the one that was asked for. Without an SOA, don’t remember it. After an alias, a “no” is about the <b>last</b> name in the chain.</p>
<p><b>Not everything is equally credible.</b> An answer from the responsible server, with the flag aa, may replace something that was only added to another message. Never the other way round. Glue is used for finding servers, and never given out as an answer.</p>
<p>And records of the same name and type belong together. If their times differ, the sender has made a mistake. The lab uses the smallest.</p>
<p>The price of remembering is delay. When you change an address, some people see the old one until its TTL is over. So before a move: lower the TTL, wait as long as the <b>old</b> TTL was, and only then change the address. You write such a plan in the last exercise.</p>
${tryit('Your TTL is one day. At noon you lower it to 60 seconds, and at 12:05 you change the address. Until when may somebody see the old one?', 'Until noon the next day. A resolver that asked at 11:59 has the old record with the old TTL of one day, and doesn’t ask again before.')}

<h3>9. Rules that no longer hold</h3>
<p>The basic document, RFC 1035, is from 1987, and many people still learn from it. Some of its rules have been withdrawn. If you read it, know these four:</p>
<ul><li><b>The last number of the SOA</b> was meant as the smallest TTL of all records in the zone. Nobody used it like that. Since RFC 2308 it says how long a “no” is valid.</li><li><b>“An SOA always has TTL 0.”</b> RFC 2181 withdraws this.</li><li><b>An answer may come from another address than the one you asked.</b> Today such an answer must be refused, because of section 7.</li><li><b>Remembering a “no” was optional.</b> Now everybody who remembers answers must do it.</li></ul>
<p>This happens to every old standard. On the page of an RFC, look for the words “Updated by” and “Obsoleted by” before you rely on it.</p>

<h3>10. Too long for one packet</h3>
<p>Over UDP, an answer has at most 512 bytes, unless both sides agree on more. What if it is longer? Then the server leaves something out and sets the flag <b>tc</b>, “truncated”. The client throws this answer away, keeps nothing of it, and asks again over TCP. There each message has its length in two bytes in front, as in C4. If only an <b>additional</b> fact is missing, the flag isn’t set, because the answer itself is complete.</p>
<p>Two sides can agree on more with an extension called <b>EDNS</b>. The client adds a record of the type OPT, which isn’t a real record, and says in it how many bytes it can take. This concerns only the two neighbours. If you pass a question on, you write an OPT of your own.</p>
<p>How large should it be? The standard suggests beginning with 4,096. This lab takes 1,232. Every IPv6 network must carry packets of 1,280 bytes, and 48 of them are needed for the heads. Larger packets may be cut into pieces on the way, and pieces get lost.</p>
${tryit('Why does a client throw away an answer with tc, and not use what is there?', 'It can’t know what is missing. If one of three addresses is missing, that is harmless. If it was the only correct mail server, it isn’t. And if it remembered the incomplete set, all others would get it too.')}

<h3>11. Where the lab is simpler</h3>
<p>Your program will answer real clients. But it does less than the standards ask. Each of these points is a good exercise once all checks pass:</p>
<ul><li>The question for “everything” (type 255) gets “nothing of this type”.</li><li>A higher version in the OPT record should be refused with an error of its own. The lab ignores the version.</li><li>If additional records don’t fit, the lab leaves out single ones. The standard wants the whole set left out.</li><li>The target of an alias replaces what is remembered for this name. By the standard it is less credible and must not. <b>This is the gap that the attack in section 7 uses.</b> Close it.</li><li>After “no such name”, the lab’s resolver still asks for names below it.</li><li>There is no copying of zones, and there are no signatures.</li></ul>

<h3>12. How you know it is right</h3>
<p>Parts 1 to 3 have no network at all. Part 3 gets two functions from outside, one for sending and one for the time. So a test can build a whole internet in memory, with silent, wrong and lying servers, and can let 300 seconds pass in no time. Part 4 uses real sockets, and gets forged packets too.</p>
<p>We compared our own solution with BIND, a DNS server that is in wide use: 30,000 random questions about 200 random zones. Both agreed, apart from two known differences. You can do the same with <code>dig</code> once part 4 works.</p>
<p><b>Keep your server on 127.0.0.1.</b> If it answers strangers, it can be used against others. Somebody sends it a small question with a false sender, and your server sends a large answer to the victim.</p>
${more(`${a('https://www.rfc-editor.org/rfc/rfc1034.html', 'RFC 1034')} explains the ideas, and its section 4.3.2 is the procedure for part 2. ${a('https://www.rfc-editor.org/rfc/rfc5452.html', 'RFC 5452')} has the computation from section 7.`)}

${work([
 '<b>Follow a name.</b> Run <code>dig +trace</code> for three names, and draw the ways as a tree.',
 '<b>Watch the time.</b> Run <code>dig example.com</code> twice, ten seconds apart. What has happened to the TTL? What does that tell you about who has answered?',
 '<b>Look for a “no”.</b> Ask for a name that doesn’t exist, and find the SOA in the answer. How long will the “no” be remembered?',
 '<b>Break the reader.</b> Send 100,000 random packets to your own reader from part 1. Every one must give a message or an error, and none may take longer than a millisecond.'], [
 'Write the bytes of the question for your own name as a domain, by hand, and check them with the program from section 2.',
 'Write down everything that must work before a page can open, from the name to the first byte. Mark what your computer remembers.',
 'Explain to a customer why his new site is visible for him and not yet for his mother.'])}
${talk(
 ask('How does DNS work?', 'Names form a tree, which is divided into zones with servers of their own. My computer asks a resolver. If that doesn’t know the answer, it asks a root server, gets a referral to the servers of com, from there to those of the domain, and these know the address. Every answer has a time for which it may be remembered. So most questions are answered nearby, and the load is spread.', 'What happens if a server doesn’t answer? Why is it called “eventually” right?'),
 ask('You move a service to a new address without a break. How?', 'Some time before, I lower the TTL and wait until the old one has run out everywhere. Then I start the service at the new address, while the old one goes on. I change the record and watch the traffic move. Only when the old address has been quiet for a while do I switch it off. The old one stays so long because some programs remember addresses for longer than they should.', 'What if the service has a database that both sides write to?'),
 ask('How can somebody forge a DNS answer, and what helps?', 'UDP packets can have any sender. Whoever is faster than the true server and guesses the 16-bit number is believed, and the resolver tells it to all its users. Random ports make the guess about 60,000 times harder. In addition a resolver takes only facts that the server is responsible for. Against somebody on the line, only signatures help, and https, where the certificate has to fit the name.', 'Why does https help although the address was wrong?'))}
`});
}
