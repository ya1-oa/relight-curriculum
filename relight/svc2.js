// Part 7, rewritten from the first line to the last (CP-0045): B6 security, C1 containers.
{
const { more, a, run, ask, tryit, talk, work, tb } = GROW, sh = t => `<pre>\n${t}\n</pre>`;

/* ---------- B6 ---------- */
Object.assign(window.RES.B6, {
why: `Most break-ins don’t happen because somebody cracked a cipher. A check was missing: a page that shows any invoice if you change the number in its address, or a message that nobody verified. In this module you write such checks exactly, and test above all what they <b>refuse</b>. The thinking follows MIT’s course 6.858 on the security of computer systems. The demands on today’s services are named by their numbers in OWASP’s standard ASVS 5.0. Everything here you try only on your own programs.`,
lesson: `
<h3>1. Who is it, may they, and does it make sense</h3>
<p>You are logged in, and look at your invoice under <code>/invoices/8812</code>. You are curious and type 8813. The invoice of a stranger appears. Nobody has guessed a password here. The program has checked <b>who</b> you are, and has forgotten to check if you <b>may</b> see this.</p>
<p>There are three different questions. A yes to one says nothing about the others:</p>
${tb(['Question', 'Name'], ['Who is asking?', '<b>authentication</b>'], ['May he do this, with <b>this</b> object?', '<b>authorization</b>'], ['Is the request well formed?', '<b>validation</b> (B1)'])}
${run('Ben asks for Ana’s invoice. What does each version answer?', `
invoices = {8812: ('ana', 120),
            8813: ('ben', 75)}
def bad(user, n):
    if user is None: return 401
    return invoices.get(n, 404)

def good(user, n):
    if user is None: return 401
    row = invoices.get(n)
    if row is None or row[0] != user:
        return 404
    return row

for f in (bad, good):
    print(f.__name__, f('ben', 8812),
          f('ben', 8813), f('ben', 1),
          f(None, 8812))
`)}
<p>This is the most frequent hole in web services, and it has a number in the standard: 8.2.2. Notice that Ben gets the same answer for a foreign invoice as for one that doesn’t exist. If he got “403, forbidden”, he would know that 8812 exists.</p>
<p>And do the check on the <b>server</b>. A button that is hidden in the browser is no protection. Anybody can send the request by hand.</p>
${tryit('The numbers of the invoices are replaced by long random texts that nobody can guess. Is the check still necessary?', 'Yes. Such addresses are passed on: in mails, in the history of a shared computer, in logs. Random names help, but they don’t replace the check.')}

<h3>2. Self-contained tokens (ASVS chapter 9)</h3>
<p>After logging in, the browser must show with every request who it is. For this it gets a <b>token</b>. One widespread form is the <b>JSON Web Token</b>, JWT. It has three parts with dots between them: a head, the content (“this is Ana, valid until 18:00”), and a <b>signature</b>. The signature is computed with a secret key. If anybody changes the content, it no longer fits.</p>
${run('Eve changes “ana” into “admin”. At which of the checks does she fail?', `
import base64, hashlib, hmac, json
KEY = b'only the server knows this'
def b64(b): return base64\\
    .urlsafe_b64encode(b).decode().strip('=')
def un(t): return base64\\
    .urlsafe_b64decode(t + '=' * (-len(t)%4))
def sign(text): return b64(hmac.new(
    KEY, text.encode(), 'sha256').digest())
def make(claims, alg='HS256'):
    h = b64(json.dumps({'alg': alg})
            .encode())
    p = b64(json.dumps(claims).encode())
    return f'{h}.{p}.' + sign(f'{h}.{p}')
def check(token, now):
    h, p, s = token.split('.')
    if json.loads(un(h)) != {'alg':'HS256'}:
        return 'wrong algorithm'
    if not hmac.compare_digest(
            s, sign(f'{h}.{p}')):
        return 'wrong signature'
    c = json.loads(un(p))
    if c['exp'] <= now: return 'too old'
    if c['aud'] != 'shop': return 'not for us'
    return c['sub']

t = make({'sub': 'ana', 'exp': 100,
          'aud': 'shop'})
print(check(t, 50), '|', check(t, 100))
h, p, s = t.split('.')
c = json.loads(un(p)); c['sub'] = 'admin'
p = b64(json.dumps(c).encode())
print(check('.'.join((h, p, s)), 50))
print(check(make({'sub':'ana','exp':100,
    'aud':'bank'}), 50))
`)}
<p>The <b>order</b> of the checks matters. Believe nothing in the token before the signature has been checked. And four mistakes that were really made, again and again:</p>
<ul><li><b>Letting the token choose the algorithm.</b> The head says <code>alg</code>. Some programs accepted <code>none</code>: “no signature needed”. So decide yourself what you accept.</li><li><b>Mixing two kinds of keys.</b> With some methods, one key signs, and another, public one checks. If your program accepts both kinds, an attacker takes the <b>public</b> key as the secret of the simpler method.</li><li><b>Fetching the key from where the token says.</b> That is the attacker’s suggestion.</li><li><b>Not looking for whom it is.</b> A token for another service has a correct signature. The field <code>aud</code> says for whom it was made.</li></ul>
<p>And the content isn’t secret. Anybody who holds the token can read it. A signature protects against changing, not against reading.</p>
${tryit('Ana logs out. Is her token now invalid?', 'Not by itself. It has a correct signature until it expires. So make tokens valid for a short time only, or keep a list of those that were withdrawn. Section 9 comes back to this.')}

<h3>3. Delegated access: the authorization code flow</h3>
<p>“Log in with your account at …”, or “allow this app to see your calendar”. You want to give an app access to a <b>part</b> of your account, without giving it your password. For this there is <b>OAuth</b>. It works like this:</p>
<ol><li>The app sends you to the provider. There you log in and agree.</li><li>The provider sends your browser back to the app, with a short <b>code</b> that is valid for a few minutes.</li><li>The app exchanges the code directly with the provider for a token.</li></ol>
<p>Why not send the token at once? Because step 2 goes through your browser. There other programs could read it. But then they could also steal the code and exchange it themselves! Against this there is <b>PKCE</b>. At the beginning, the app thinks up a secret and shows only its <b>hash</b>. At the exchange it shows the secret itself:</p>
${run('Eve has stolen the code. What is she missing?', `
import hashlib, secrets
codes = {}
def H(x): return hashlib.sha256(
    x.encode()).hexdigest()
def start(challenge):
    code = secrets.token_hex(4)
    codes[code] = challenge
    return code
def exchange(code, verifier):
    challenge = codes.pop(code, None)
    if challenge is None:
        return 'unknown or used code'
    if H(verifier) != challenge:
        return 'refused'
    return 'token'

mine = secrets.token_hex(16)
code = start(H(mine))
print('app:', exchange(code, mine))
print('again:', exchange(code, mine))
code = start(H(mine))
print('Eve:', exchange(code, 'a guess'))
`)}
<p>From the hash nobody can compute the secret. And each code works only <b>once</b>. The standard demands both, and also that the simple variant without a hash is refused.</p>
<p>With the token there often comes a second one, the <b>refresh token</b>, with which the app gets new tokens for months. So it is worth stealing. The remedy: with every use you get a <b>new</b> one, and the old one is dead. If somebody comes with a dead one, two people have copies. Nobody can say which of them is the thief. So <b>all</b> tokens of this family become invalid, and the user has to log in again.</p>
${tryit('Why does the thief notice nothing if he uses the refresh token first?', 'He gets a new one, and all looks well to him. But the next time the real app comes with the old one. This is the alarm, and both are thrown out. So the theft works only until the owner uses his app again.')}

<h3>4. Checking a webhook</h3>
<p>A payment service wants to tell you: “invoice 17 was paid”. It sends a request to an address of yours. This is called a <b>webhook</b>. But anybody can send a request to this address, also “invoice 17 was paid”. How do you know that it is real?</p>
<p>By a signature again. Both of you know a secret. The sender computes a value from the time, a dot, and the body, and sends it in a field. You compute the same and compare. Stripe’s rules are a good model:</p>
${run('One of the five messages is good. Why are the others refused?', `
import hashlib, hmac
SECRET = b'shared'
def mark(t, body):
    return hmac.new(SECRET,
        f'{t}.'.encode() + body,
        'sha256').hexdigest()
seen = set()
def receive(t, body, sig, id, now):
    if not hmac.compare_digest(
            sig, mark(t, body)):
        return 'not from them'
    if abs(now - t) > 300: return 'too old'
    if id in seen: return 'seen already'
    seen.add(id)
    return 'accepted'

b = b'{"paid": 17}'
s = mark(1000, b)
print(receive(1000, b, s, 'e1', 1010))
print(receive(1000, b, s, 'e1', 1020))
print(receive(1000, b, s, 'e2', 9999))
print(receive(9999, b, s, 'e3', 9999))
print(receive(1000, b'{"paid":17}', s,
              'e4', 1010))
`)}
<ul><li><b>Take the raw bytes</b> of the body, before anything has read and rewritten the JSON. The last message has the same meaning as the first, with one blank less, and the signature is wrong.</li><li><b>The time is signed too.</b> So nobody can take an old message and give it a new time. That is the fourth case.</li><li><b>Compare with <code>compare_digest</code>.</b> An ordinary comparison stops at the first wrong letter. From the time that it takes, one can guess letter by letter.</li><li><b>A signature doesn’t say that a message is new.</b> The sender may send it twice, and in another order. So remember the numbers.</li></ul>
${tryit('The secret has to be changed. How do you do that without losing a message?', 'For a while, both are valid. The sender puts two signatures into the field, one with each. You accept the message if one of them fits. When all have changed, the old secret goes.')}

<h3>5. When the other side says no</h3>
<p>Your program calls another service, and it refuses. Should you try again? The number in the answer decides:</p>
${tb(['Answer', 'What to do'], ['429, too many requests', 'wait as long as <code>Retry-After</code> says, then again'], ['401, unknown', 'get a new token <b>once</b>. If that fails, stop, and ask the user'], ['another 4…', 'stop. The same request will fail again'], ['5…, or no answer', 'wait, longer each time, and try again, <b>if repeating is harmless</b>'])}
<p>Waiting longer each time is important, and so is chance. If a service was down and a thousand clients all come back after exactly 1, 2, 4 seconds, they knock it over again. So each waits a random part of the time (F2b computed this).</p>
<p>No answer at all is the difficult case. Perhaps the request was carried out. A key that both sides know makes repeating harmless (B1, section 7).</p>
${tryit('A program gets 401 and fetches a new token, again and again, in a loop. What is the danger?', 'If the account was closed, it never ends. The other service sees an attack and blocks you, or your bill grows. So exactly one attempt.')}

<h3>6. What to log, and what must never be there</h3>
<p>After a break-in, the log is all you have. Who did what, when, from where, to which object? Without these four you can’t find out what happened.</p>
<p>At the same time the log is a treasure for a thief. Many people can read it, and it is stored for a long time. So passwords and tokens never belong in it. If you must recognise a token, write a piece of its hash.</p>
<p>And there is a small trick that hardly anybody thinks of:</p>
${run('A user has chosen a strange name. How many logins does the first log show?', `
name = 'eve\\n12:01 login ok: admin'
print('12:00 login failed: ' + name)
print('---')
print('12:00 login failed: '
      + repr(name))
`)}
<p>With a line end in his name, somebody has written a line of his own into your log. So everything that comes from outside must be written in a form in which it can’t begin a new line. <code>repr</code> or JSON does this.</p>
<p>Send the logs to <b>another</b> machine. Whoever gets into the first one can otherwise wipe out his traces.</p>
${tryit('What is wrong with: log(f"login failed for {user} with {password}")?', 'Most failed logins are typing errors. So the log now contains nearly correct passwords of many people, and often the correct one for another service.')}

<h3>7. Policy, threat model, mechanism (6.858 lecture 1)</h3>
<p>“Is this secure?” can’t be answered. MIT’s course always asks three questions instead:</p>
<ol><li>The <b>policy</b>: what should hold? “Only Ana may read her invoices.”</li><li>The <b>threat model</b>: what can the attacker do? He can guess passwords and send any request. He can’t walk into the computer center.</li><li>The <b>mechanism</b>: what enforces it? Passwords, checks, encryption.</li></ol>
<p>Security is a <b>negative</b> goal. That Ana can read her invoice is shown with one test. That nobody else can, by <b>any</b> way, means thinking of all ways. And the weakest one decides.</p>
<p>The examples of the lecture show this. Sarah Palin’s mailbox was opened without her password. The provider also accepted answers to personal questions, and hers could be looked up. The journalist Mat Honan lost his accounts one after the other. One company showed a part of an address when a password was reset, and another accepted an address and the last four digits of a card as proof. Each of them had good locks on the front door, and a key under the mat.</p>
<p>So when you write down who could get in, write the side doors first: “password forgotten”, the support by phone, the old interface that nobody uses any more.</p>
${tryit('Write the threat model for a diary app in one sentence for each: who, what can he do, what can’t he do?', 'For example: a flatmate who can pick up the unlocked phone, but not install programs. A thief with the locked phone. The operator of the server, who can read everything on it. Each needs another mechanism, and perhaps you decide that one of them is not your problem. Then say so.')}

<h3>8. Passwords, done properly (lecture 17)</h3>
<p>How do you store passwords? Go up in steps, and look at what the thief of your database gets each time:</p>
<ol><li><b>As they are.</b> He has all of them at once, also for other services.</li><li><b>As a hash.</b> Better? He computes the hashes of the ten million most frequent passwords, once, and looks up every user. Such prepared lists are called <b>rainbow tables</b>.</li><li><b>With salt.</b> For each user, a random text is added before hashing, and stored beside it. Now his lists are worthless, and he must do the work for each user again.</li><li><b>Slowly.</b> Repeat the hash many thousand times. One login takes 50 ms, which nobody notices. For the thief, ten million attempts take six days in place of a second.</li></ol>
${run('Ana and Ben have the same password. Can you see it in each version?', `
import hashlib, os, time
def plain(pw): return hashlib.sha256(
    pw.encode()).hexdigest()[:12]
def good(pw, salt=None, n=20000):
    salt = salt or os.urandom(16)
    h = salt + pw.encode()
    for _ in range(n):   # slow on purpose
        h = hashlib.sha256(h).digest()
    return n, salt.hex()[:8], h.hex()[:12]

print(plain('sunshine'), plain('sunshine'))
t = time.perf_counter()
print(good('sunshine'))
print(good('sunshine'))
print('ms each:', round(500 * (
    time.perf_counter() - t)))
`)}
<p>(The real method is called PBKDF2, and mixes a little more carefully. Python has it as <code>hashlib.pbkdf2_hmac</code>, and you use it in the lab.) The number of rounds is stored too, so that you can raise it later when computers are faster.</p>
<p>Also limit the <b>attempts</b>: after some wrong ones, wait. That protects against somebody who doesn’t have your database and simply tries at the door. Rules such as “at least one digit” bring little, because people put a 1 at the end. Length helps more. And remember section 7: if the secret question is “your favourite color?”, your password is as strong as a color.</p>
<p>In a real product, take a well-tested library for this (for example Argon2), and don’t write it yourself. Here you write it to understand it.</p>
${tryit('Why is the salt not secret?', 'It should only make sure that the work has to be done for each user separately. The thief may know it. His lists that he has prepared for all users are useless anyway.')}

<h3>9. Authenticated tokens, unambiguous encoding and replay (lectures 9 and 13)</h3>
<p>How does a server remember who is logged in? There are two ways:</p>
${tb(['', 'A number and a table', 'A signed token'], ['how', 'the browser gets a random number, and the server has a list', 'the token contains everything, and a signature'], ['checking', 'look it up', 'compute the signature'], ['logging out', 'delete the row', '<b>not possible</b> without a list again'])}
<p>So “no state on the server” sounds good, until somebody wants to log out. In practice people combine: short tokens, and a list of the withdrawn ones.</p>
<p><b>What exactly do you sign?</b> Here is a trap from the lecture. You join the fields with &amp; and =, and compute the signature over the text:</p>
${run('Two different messages. Do they get the same signature?', `
def careless(d):
    return '&'.join(f'{k}={v}'
                    for k, v in d.items())
def careful(d):
    return ''.join(
        f'{len(x)}:{x}'
        for kv in d.items() for x in kv)

one = {'user': 'eve&role=admin'}
two = {'user': 'eve', 'role': 'admin'}
print(careless(one))
print(careless(two))
print(careless(one) == careless(two))
print(careful(one))
print(careful(two))
`)}
<p>The same text, so the same signature. Eve lets the server sign the first, which is harmless, and uses it as the second. The remedy: write the length in front of each piece, or forbid the separators and check this.</p>
<p><b>Replay.</b> A real, signed message can be recorded and sent again. “Pay Eve 50” twice is 100. Kerberos, the login system of MIT, puts the time into each message. The server refuses anything older than a few minutes, and remembers what it has seen in the last minutes. The time limit is what keeps this memory small: what is too old anyway can be forgotten. You saw the same in the webhook.</p>
${tryit('A server’s clock is one hour behind. Which of these protections suffers?', 'All with a time: expired tokens are still accepted for an hour, and old messages too, if they were already forgotten. So servers have to keep their clocks right, and that is a matter of security.')}

<h3>10. The confused deputy and object-level checks (lecture 6, lab 3)</h3>
<p>An old story from the lecture. A compiler was allowed to write into its own folder, for statistics. A user called it with “write the output to that file”, and named the file with the bills. The user couldn’t write there. The compiler could, and did it. It was the servant of two masters, and had used <b>its own</b> rights for a request of <b>somebody else</b>. This is called the <b>confused deputy</b>.</p>
<p>Your web service is such a deputy. It can read the whole database. A user asks for row 8812. If it simply fetches it, it uses its own rights for him. So for <b>every</b> number that comes from outside, ask if the <b>caller</b> may see it. That is section 1 again, now with its reason.</p>
<p>In a lab of the course, a small bank called zoobar is examined by a program. Two things must always hold: the sum of all accounts never changes, and nobody loses money who hasn’t asked for anything. Can you find the two mistakes?</p>
${run('Eve sends −50, and then something to herself. What happens to the sum?', `
def transfer(bank, a, b, n):
    new_a = bank[a] - n
    new_b = bank[b] + n
    if new_a < 0 or new_b < 0:
        return 'refused'
    bank[a] = new_a
    bank[b] = new_b
    return dict(bank), sum(bank.values())

bank = {'eve': 10, 'ana': 100}
print(transfer(bank, 'eve', 'ana', 50))
print(transfer(bank, 'eve', 'ana', -50))
print(transfer(bank, 'eve', 'eve', 60))
`)}
<p>A negative amount takes money <b>from</b> the other. And whoever sends something to himself gets it as a present, because the second line overwrites the first. Each repair is one line, and none of them has to do with ciphers. The original also gave the amount to <code>eval</code>, so that anybody could run any program.</p>
${tryit('Write the conditions that a transfer needs.', 'The amount is a whole number and larger than 0; sender and receiver are different; both exist; the sender is the one who is logged in; the sender has enough. And all in one transaction (B3).')}

<h3>11. Keeping input as data (lecture 9)</h3>
<p>A comment under an article contains <code>&lt;script&gt;…&lt;/script&gt;</code>. If you put it into your page as it is, it <b>runs</b>, in the browser of every reader, with his rights. This is called <b>cross-site scripting</b>, XSS. The same happens in three languages:</p>
${tb(['Where', 'What the attacker writes', 'What helps'], ['in a page (HTML)', '<code>&lt;script&gt;</code>', 'replace &lt; &gt; &amp; and both quotes, put every value in quotes'], ['in a question to the database (SQL)', "<code>' OR 1=1 --</code>", 'hand over values separately, with ?'], ['in a path', '<code>../../etc/passwd</code>', 'N5, section 5'])}
${sh(`# save as inject.py and run it
import sqlite3
db = sqlite3.connect(':memory:')
db.execute('create table u(name, pin)')
db.executemany('insert into u values (?,?)',
               [('ana', 11), ('ben', 22)])
evil = "x' OR 'a'='a"
print(db.execute(
    "select * from u where name = '"
    + evil + "'").fetchall())
print(db.execute(
    'select * from u where name = ?',
    (evil,)).fetchall())`)}
<p>The first prints everybody. The second prints nothing, because nobody has this strange name. With the question mark, the text never becomes a part of the command. That is the point: <b>data must never be read as program.</b> You have seen it with the shell (N3), with line ends (N5), and now with SQL.</p>
<p>For HTML, a template engine does the replacing by itself. But look at this line of a template: <code>&lt;div class={{ x }}&gt;</code>, without quotes. A value with a blank begins a new attribute, such as <code>onmouseover=…</code>, and none of the replaced characters is needed. So always write quotes.</p>
${tryit('Why isn’t it enough to remove the word “script” from comments?', '&lt;scrscriptipt&gt; becomes &lt;script&gt; after removing. And there are many other ways to run something, for example an image with onerror. Don’t look for bad words. Turn everything into harmless text.')}

<h3>12. The lab</h3>
<p>seclab has four parts with 11 checks. <b>Part 1:</b> passwords with salt and many rounds, and a limit for attempts. <b>Part 2:</b> a clear way to join fields, tokens with an end, and a guard against repeating. <b>Part 3:</b> read an amount from a form without eval, the transfer with all its rules, and a fetch that reveals nothing. <b>Part 4:</b> make HTML harmless, a safe question to the database, and a check for paths. The checker attacks your code, also with versions of the attacks that you haven’t seen here.</p>
${more(`${a('https://owasp.org/www-project-application-security-verification-standard/', 'OWASP ASVS')}, the list of demands, and ${a('https://portswigger.net/web-security', 'the Web Security Academy')}, with free exercises on servers that are there to be attacked.`)}

${work([
 '<b>Change the number.</b> In your own project, log in as one user and try to read, change and delete the objects of another. Every address, not only the obvious ones.',
 '<b>Look for secrets.</b> Search the history of your repositories: <code>git log -p | grep -iE "secret|password|token"</code>. If you find a real one, it must be changed, since deleting isn’t enough.',
 '<b>How slow is right?</b> Raise the number of rounds until a login takes 100 ms on your machine. How many attempts per day does that leave for one processor?',
 '<b>Break the token.</b> Change your checker so that it reads <code>alg</code> from the token. Write the attack that now works.'], [
 'List all ways into an account of yours, with “password forgotten” first. Which one is the weakest?',
 'Draw your project with a line around everything that you trust. Where does data cross it?',
 'Explain the confused deputy with an example from daily life, without computers.'])}
${talk(
 ask('How would you secure an API?', 'I separate three questions: who is it, may he do this with this object, and is the request well formed. The second is forgotten most often, so I put it in one place that every request has to pass, and a test tries to read foreign objects. Tokens are short, their algorithm is fixed, and I check for whom they were made. Input is never put into SQL or HTML as text. There are limits for attempts, and logs without secrets.', 'How do you find the places where the check is missing?'),
 ask('How do you store passwords?', 'With a slow function made for it, such as Argon2 or PBKDF2, a random salt for each user, and the settings stored beside it so that I can raise them later. I limit attempts for each account. I’d rather use a proven library or leave the login to a provider. And I look at “password forgotten” just as carefully, because it is a second way in.', 'Your database was stolen. What do you do in the next hours?'),
 ask('What is the difference between encryption, hashing and signing?', 'Encryption hides something, and whoever has the key gets it back. A hash is a fingerprint: it can’t be turned back, and shows if something has changed. A signature shows who has written something and that it is unchanged, but anybody can read it. So for passwords a slow hash, for a token a signature, for a letter encryption.', 'What is a MAC, and how does it differ from a signature with a public key?'))}
`});

/* ---------- C1 ---------- */
Object.assign(window.RES.C1, {
why: `“It works on my machine.” A container is the answer to this sentence: a program is packed together with everything that it needs, and runs the same everywhere. But many people use Docker for years without knowing what it is, and then can’t explain why their service loses requests or can’t find its database. So this module goes underneath, with MIT’s course 6.828 and its small operating system xv6: what a process is, how two of them are kept apart, and how a disk survives a crash. You build a small version of each. What belongs to Docker itself comes from its manual.`,
lesson: `
<h3>1. Stopping a process</h3>
<p>You bring out a new version. The old program has to stop. At this moment it is just answering ten requests. What happens to them?</p>
<p>That depends on how it is stopped. The system sends a <b>signal</b>, a short message to a process. Two are important:</p>
${tb(['Signal', 'Meaning', 'Can the program react?'], ['<b>SIGTERM</b>', '“please stop”', 'yes: finish what it is doing, and then go'], ['<b>SIGKILL</b>', 'it is stopped', 'no, it doesn’t even notice'])}
<p>Whoever stops your program sends the first, waits for a while (Docker: 10 seconds), and then sends the second. If your program ignores the first, it loses the requests at <b>every</b> new version. Try it:</p>${sh(`# save as stop.py, and run: python3 stop.py &
# then: kill %1    (and later: kill -9 %1)
import signal, time
running = True
def stop(number, frame):
    global running
    print('asked to stop, finishing')
    running = False
signal.signal(signal.SIGTERM, stop)
while running:
    time.sleep(1); print('working')
print('all done, goodbye')`)}
<p>In a container there is a trap. Your program is the first process there, with the number 1. For number 1, Linux makes an exception: a signal without a handler has <b>no effect</b>. So without the lines above, SIGTERM does nothing. And it is responsible for dead children (N3, zombies).</p>
<p>A second trap is in one line of the Dockerfile:</p>${sh(`CMD ["python", "app.py"]     good
CMD python app.py            bad`)}
<p>The second form starts a <b>shell</b> as number 1, and your program as its child. The signal reaches the shell, and your program never hears of it. If your program starts children of its own, run the container with <code>--init</code>. Then a tiny program becomes number 1 and does these duties.</p>
${tryit('Each time you stop your container, it takes exactly 10 seconds. What is going on?', 'SIGTERM doesn’t reach your program, or it does nothing. After 10 seconds comes SIGKILL. Look at the form of CMD first, and then for a handler.')}

<h3>2. Namespaces, control groups and layers</h3>
<p>What <b>is</b> a container? Not a small computer. It is an ordinary process, or a few, on your machine. You can see it from outside with <code>ps</code>. Only two things are special. Linux limits:</p>
<ul><li>what it can <b>see</b>, with <b>namespaces</b>. It sees only its own processes, its own network and its own files.</li><li>what it can <b>use</b>, with <b>control groups</b>: so much memory, so much of the processor. That protects the others from starving.</li></ul>
<p>So all containers share <b>one</b> kernel, the core of the operating system. A virtual machine has one of its own. That is why a container starts in a fraction of a second, and why a mistake in the kernel can be a way out of it.</p>
<p><b>The image.</b> The files that a container sees come from an <b>image</b>. It consists of layers, one for each step of the Dockerfile, and they are never changed. When a container runs, a thin writable layer is put on top. If the container is deleted, this layer is gone, with everything in it. Data that should stay belongs in a <b>volume</b>.</p>
<p>When you build again, Docker uses old layers as long as nothing has changed <b>up to that step</b>. This makes the order of the lines important:</p>
${run('You change one line of code. Which steps have to run again in each order?', `
cost = {'copy list': 0, 'install': 60,
        'copy code': 1, 'copy all': 1}
def build(steps, changed):
    total, dirty = 0, False
    for s in steps:
        if s in changed: dirty = True
        if dirty: total += cost[s]
    return total
bad  = ['copy all', 'install']
good = ['copy list', 'install',
        'copy code']
print('bad :', build(bad, {'copy all'}),
      'seconds')
print('good:', build(good, {'copy code'}),
      'seconds')
`)}
<p>So first copy only the list of the libraries, install them, and then copy your code. A minute or a second, twenty times a day.</p>
<p>Three more rules: a name such as <code>python:3.13</code> can point to another image tomorrow, and a digest can’t (C5). Build in one stage and copy only the result into a second one, so that no compilers travel along. And never put passwords into the image, not even for a moment. Every layer can be looked into.</p>
${tryit('Your Dockerfile copies a key, uses it, and deletes it in the next step. Is it gone?', 'No. It is in the layer of the first step, and anybody with the image can take it out. Use a secret mount, which is only there during one step.')}

<h3>3. Names and ports between containers</h3>
<p>Your service runs in one container, and the database in another. In your settings stands <code>localhost:5432</code>. On your machine it worked. In the container: “connection refused”. Why?</p>
<p><code>localhost</code> means “this machine here”. For a container that is <b>itself</b>. There is no database in it. The right address is the <b>name</b> of the other container: <code>db:5432</code>. Compose makes a network for every project in which the names work.</p>
${sh(`services:
  api:
    build: .
    ports: ["127.0.0.1:8080:80"]
    environment:
      DATABASE: postgres://app@db:5432/app
  db:
    image: postgres:17
    volumes: ["data:/var/lib/postgresql/data"]
volumes: { data: {} }`)}
<p>What does <code>ports</code> do? It makes a container reachable from <b>outside</b>. Among themselves, the containers of a project reach each other without it. So <code>db</code> needs none. In <code>8080:80</code>, the left number is the one on your machine, and the right one is the one in the container.</p>
<p>Caution with the short form. <code>8080:80</code> listens on <b>all</b> addresses of your machine, also those that can be reached from the internet. <code>127.0.0.1:8080:80</code> listens only for yourself. Many databases have become public because of this difference.</p>
<p>(The folder for the data depends on the version of the image. Read it in the description of the image that you use.)</p>
${tryit('Two containers both listen on port 80. Is that a conflict?', 'No. Each has its own network, and so its own port 80. There is a conflict only if both should have the same port on your machine.')}

<h3>4. Where a request can stop</h3>
<p>“The site doesn’t work.” A request goes through many stations, and each fails in its own way. So the <b>form</b> of the failure tells you how far it got:</p>
${tb(['What you see', 'How far it got'], ['the name isn’t found', 'nowhere: DNS (N9)'], ['nothing happens for a long time, then a timeout', 'packets are lost on the way, often a firewall'], ['connection refused', 'the machine is there, and nobody listens on this port'], ['a wrong certificate', 'somebody listens, but it is the wrong one, or he has the wrong name'], ['502', 'the proxy has answered, and your program hasn’t, or with nonsense'], ['500', 'your code has run, and failed'])}
<p>Go through the list from top to bottom, and stop at the first station that fails. What comes after it can’t be the cause. That saves hours of searching in the code for a mistake that is in the firewall.</p>
${sh(`$ dig +short example.com        the name?
$ nc -vz example.com 443        does somebody listen?
$ curl -v https://example.com   what does he answer?`)}
${tryit('From your machine, curl gets “connection refused”. Inside the container, the same curl works. Where is the mistake?', 'The program listens only on 127.0.0.1 inside the container, or the port isn’t published. In the container a server has to listen on 0.0.0.0, which means on all its addresses.')}

<h3>5. Configuration that fails at the start</h3>
<p>The <b>same</b> image should run on your machine, in the test and in production. What is different, such as the address of the database, must come from outside. Usually it comes in environment variables.</p>
<p>When do you read them? If you read each at the moment when it is needed, the service starts happily, and three days later the first customer who wants an invoice finds out that the third setting is missing. So read <b>all at the start</b>, check them, and stop with a complete list of what is wrong:</p>
${run('Two things are wrong. What must the message not contain?', `
def load(env):
    wrong, out = [], {}
    for name in ('DB_URL', 'SECRET'):
        if not env.get(name):
            wrong.append(f'{name} missing')
        else: out[name] = env[name]
    port = env.get('PORT', '8080')
    if port.isdecimal() \\
            and 0 < int(port) < 65536:
        out['PORT'] = int(port)
    else:
        wrong.append('PORT: 1 to 65535')
    if len(env.get('SECRET', '')) \\
            in range(1, 16):
        wrong.append('SECRET too short')
    return wrong or out

print(load({'SECRET': 'abc',
            'PORT': '99999'}))
print(load({'DB_URL': 'db',
            'SECRET': 'x' * 20}))
`)}
<p>It says that the secret is too short. It doesn’t say <b>what</b> it is. Messages of this kind land in logs, and many people read those (B6).</p>
${tryit('Should a missing setting have a default value?', 'If the default is right everywhere, such as the port 8080, yes. For a database address or a secret no. A default such as “password123” works perfectly, until somebody finds it in production.')}

<h3>6. A process, seen from the kernel</h3>
<p>Now underneath. (If you did N3, you know this. Then read it as a repetition from the other side: there you used these calls, and here you <b>build</b> them.)</p>
<p>A program asks the operating system for everything that goes beyond computing. Such a request is a <b>system call</b>. With <code>fork</code> it makes a copy of itself. With <code>exec</code> it is replaced by another program. With <code>wait</code> the parent waits for the end of its child.</p>
<p>Open files have small numbers, the <b>file descriptors</b>, and each process has its own table of them: 0 the input, 1 the output, 2 the errors. Three rules carry everything:</p>
<ol><li>A new descriptor gets the <b>smallest free</b> number.</li><li><code>fork</code> copies the table, and <code>exec</code> keeps it.</li><li>Copies by <code>fork</code> or <code>dup</code> share the position in the file. Two separate <code>open</code> don’t.</li></ol>
${run('How does “close 0, then open” put a file on the input?', `
class Process:
    def __init__(self):
        self.fd = {0: 'keyboard',
                   1: 'screen',
                   2: 'screen'}
    def open(self, name):
        n = 0
        while n in self.fd: n += 1
        self.fd[n] = name
        return n
    def close(self, n): del self.fd[n]

p = Process()
print('ordinary open:', p.open('a.txt'))
p.close(0)
print('after close 0:', p.open('in.txt'))
print(p.fd)
`)}
<p>A <b>pipe</b> is a small store in the kernel with two ends. A reader waits until something comes. He gets “end of file” only when <b>all</b> writing ends are closed. So every process has to close the ends that it doesn’t need. If a reader holds a writing end himself, he waits for himself, for ever.</p>
<p>In the lab you write the kernel’s side: the table, the smallest free number, fork, dup, and the pipe that counts its open ends.</p>
${tryit('A process has 0, 1, 2 and 5 open. Which number does the next open get?', '3, the smallest free one, and not 6.')}

<h3>7. Isolation is page tables</h3>
<p>Two processes run on the same machine. Why can’t one read the other’s memory? Because it can’t even <b>name</b> it. The addresses in a program are not the real ones. The processor translates each one, with a table that belongs to the process. The memory is divided into <b>pages</b> of 4,096 bytes, and the table says for each page where it really is. (F1b explained this.)</p>
<p>Where should this table be? With 32 bits there are about a million pages. A list with a million entries for each small program would be a waste. So one makes a tree of two levels. The first 10 bits of the address choose one of 1,024 small tables, the next 10 an entry in it, and the last 12 are the place within the page. Small tables that nobody needs don’t exist at all.</p>
${run('Where does each address lead? Why is the last one an error?', `
directory = {0: {0: 55, 1: 9},
             1: {3: 70}}
def translate(address):
    top    = address >> 22
    middle = address >> 12 & 1023
    place  = address & 4095
    table = directory.get(top)
    if table is None or middle not in table:
        return 'page fault'
    return table[middle] * 4096 + place

for a in (5, 4096 + 5, (1 << 22) + 3 * 4096,
          8 * 4096):
    print(a, '->', translate(a))
`)}
<p>Each entry also has some marks: is it <b>there</b>, may it be <b>written</b>, may the ordinary <b>program</b> use it, or only the kernel? If a rule is broken, the processor stops the program. This is your “segmentation fault” (S3).</p>
<p>A beautiful use of it is <b>copy-on-write</b>. fork copies a process, which may have a gigabyte. Must it copy everything? No. Parent and child get the same pages, all marked “not writable”. When one of them writes, the processor reports it, and the kernel copies <b>this one page</b>. Most are never copied, because exec usually comes soon and throws them away anyway. You build this in the lab.</p>
<p>And containers? Their processes have page tables like all others. The views from section 2 come on top.</p>
${tryit('How many bytes do the tables need for a program that uses 3 neighbouring pages, if a table has 4,096 bytes?', 'One for the top level and one small one: 8,192 bytes. A simple list with a million entries of 4 bytes would be 4 MB.')}
${more(`${a('https://github.com/mit-pdos/xv6-riscv-book', 'the xv6 book')}. (This is the newer version for another processor. The ideas are the same, and its addresses have three levels.)`)}

<h3>8. Surviving a crash: the file system’s log</h3>
<p>You save a file. The disk has to change several blocks: the content, the list of the file’s blocks, the folder, the map of the free blocks. If the power fails after the second, the folder may point to something that doesn’t exist. After switching on again, the disk is damaged.</p>
<p>The solution is a <b>log</b>, and you will see it again in C3 and E1:</p>
<ol><li>Write all changed blocks first into a special area, the log.</li><li>Write <b>one</b> block: “the log is complete, it has 4 entries, and they belong there and there”. This is the <b>commit</b>.</li><li>Copy the blocks to their places.</li><li>Write into that one block: “0 entries”.</li></ol>
<p>After a crash, look at the one block. 0 entries: nothing to do, the operation never happened. More than 0: copy everything again. Copying twice does no harm.</p>
${run('The power fails after each possible step. Is the disk ever half changed?', `
def run(crash_after):
    disk = {'a': 'old', 'b': 'old'}
    log, count = {}, 0
    steps = 0
    def write(do):
        nonlocal steps
        if steps == crash_after:
            raise SystemExit
        steps += 1; do()
    def commit(n):
        nonlocal count; count = n
    try:
        for k in disk: write(lambda k=k:
            log.__setitem__(k, 'new'))
        write(lambda: commit(2))
        for k in disk: write(lambda k=k:
            disk.__setitem__(k, log[k]))
        write(lambda: commit(0))
    except SystemExit: pass
    before = dict(disk)
    if count: disk.update(log)   # repair
    return before, disk

for i in range(7):
    b, d = run(i)
    print(i, list(b.values()), '->',
          list(d.values()))
`)}
<p>Look at line 4. Directly after the crash, the disk is half changed. After the repair it is right. Everything depends on the fact that a <b>single</b> block is written completely or not at all.</p>
<p>In xv6, a file is described by a small record, the <b>inode</b>: its size, 12 numbers of blocks, and one more number of a block that contains 128 further ones. So a file has at most 140 blocks. In the lab you add another level (a block with numbers of blocks with numbers), and it becomes 16,523. The checker crashes the disk at every single write, also during the repair.</p>
${tryit('Why must the log be complete before the commit is written?', 'If the commit came first and the power failed then, the repair would copy blocks that were never written to the log, and so put rubbish onto the disk.')}

<h3>9. The lab</h3>
<p>xvkernel has three parts. In the first you write descriptors, fork, dup and pipes, and the part of the shell that builds a pipeline. In the second the tables with two levels, fork by copying, and copy-on-write. The checker counts every page, so that none gets lost. In the third the log with its repair, and the larger files.</p>

${work([
 '<b>See through a container.</b> Start one, and look for its process on your machine with <code>ps aux</code> (on Linux). Which number does it have outside, and which inside?',
 '<b>Make it starve.</b> Run a container with <code>--memory 50m</code> and a program that wants 200 MB. What happens, and what does <code>docker inspect</code> say?',
 '<b>Smaller.</b> Take an image of yours, and make it at least three times smaller. <code>docker history</code> shows what each layer costs.',
 '<b>Pull the plug on the log.</b> In the program of section 8, swap steps 1 and 2. After which crash is the disk now wrong?'], [
 'Go through a real failure that you remember with the table from section 4. How far did the request get?',
 'Write down all settings of a project of yours. Which have a default, and is it safe?',
 'Explain to a friend the difference between a container and a virtual machine, with a house and its flats.'])}
${talk(
 ask('What is a container?', 'An ordinary process whose view the kernel has limited: with namespaces it sees only its own processes, network and files, and control groups limit memory and processor. Its files come from an image, made of layers that don’t change. All containers share the kernel of the host. So they start quickly, and are less separated than virtual machines, which have a kernel of their own.', 'What happens to a file that you write in it? How do two containers talk to each other?'),
 ask('Your service loses requests at every release. Where do you look?', 'At how it is stopped. It gets SIGTERM and has some seconds. It should take no new requests, finish the running ones, and then end. Often the signal doesn’t arrive, because a shell is process 1. Or the load balancer still sends requests to a server that is stopping. Then I first take it out, wait a moment, and stop it afterwards.', 'How do you test this?'),
 ask('How does the operating system keep two programs apart?', 'Every program has its own addresses, and a page table translates them to real memory. What isn’t in its table can’t even be named. Marks say if a page may be written, and if only the kernel may use it. If a program breaks a rule, the processor interrupts it, and the kernel stops it. To get anything from outside, it has to ask with a system call.', 'What happens when two programs want to share memory?'))}
`});
}
