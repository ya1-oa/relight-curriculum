// B1 and B4 as books (CP-0056). See book1.js.
{
const { run, runjs, more, a, ask, OLD, box, c, tab } = window.BOOKKIT;
{
const o = OLD('B1');
BOOK('B1', {
why: `Behind every app on your phone there’s a program somewhere that answers it. “Here’s a temperature, keep it for me.” “Show me number 17.” It’s called a <b>web service</b>, and you’re going to build one that you’d dare to let strangers use. Strangers send nonsense. They send the same thing twice, because the train went into a tunnel. They send things that they made up at night to see what happens. By the end of this module yours has an answer for all of it, and the next few modules will build on it. It starts with the rules of HTTP (RFC 9112), it looks at input the way MIT’s 6.005 does, and it ends with a real service in FastAPI.`,
order: '1 2 3 B1-1 4 5 6 B1-2 7 B1-3 8 9 10 B1-4 11 B1-5 12 13 v',
lesson: `
<h3>1. Before there’s any code</h3>
<p>There’s a sensor on a roof, and it measures the temperature. It wants to hand that over to somebody. And sometimes a person looks at the numbers, and says, no, that can’t be right, there was a pigeon on it, and corrects one.</p>
<p>That’s the service. It’s called chronoscope, and before you write a single line of it, write on a sheet of paper what it can do. To store something. To get one of them back. To correct one. To list a few. For each of those, what goes in, and what comes out? And then the important column, the one that people leave empty: what can go wrong?</p>
<p>Put down three things for each. Then ask yourself one more question, row by row. What happens if somebody sends this <i>twice</i>?</p>
<p>You’ll change that sheet a dozen times. That’s what it’s for. It’s a lot cheaper to change it now.</p>

<h3>2. Twenty-eight</h3>
<p>So the roof sends a temperature. This is everything that goes over the wire:</p>
${o.pre[0]}
<p>What does it want? It says so in the first line: <code>POST</code>, “I’ve got something for you”, and where to. Then a few details, one in each line. Then an empty line, and then the thing itself.</p>
<p>How does your server know where it ends? The connection stays open, so there’s no end to wait for. It’s the 28. Twenty-eight bytes, and then comes the next request. Everything depends on that one number.</p>
${o.pre[1]}
<p>Change the body and leave the 28, and watch what’s left over. And then notice the <code>lower()</code>. Nobody has to write these names with capital letters. If you look for <code>Content-Length</code> and somebody sends <code>content-length</code>, you’ll say there’s no body, and you’ll be wrong.</p>
${box('A program counts letters and not bytes. It sends <code>{"city": "Zürich"}</code> with a length of 18. What happens?', 'The ü is two bytes, so it’s 19. The server reads 18, and the last bracket’s missing, and the JSON is broken. And the bracket’s still sitting in the connection, where it’ll spoil the next request.')}

<h3>3. Two programs, one message</h3>
<p>Now what if there are two lengths in it, and they’re different? You could take the first. Or the last. Either would be reasonable.</p>
<p>That’s just the trouble. There’s usually another program in front of yours, and it hands on the requests of a lot of people through one connection. Say it takes the first length, and you take the last. Then there’s a piece left over that one of you thinks belongs to this request and the other thinks belongs to the next. And the next one’s from somebody else. Whoever wrote that piece has just put words into a stranger’s mouth. You’ve met that in your web server.</p>
<p>So for once, don’t be nice. The standard says it plainly:</p>
${o.tab[0]}
<p>If a rule says “do something sensible”, then two good programs will do two different sensible things, and the hole is right between them. So if something isn’t clear, say no.</p>

<h3>4. You lied to me!</h3>
<p>An answer starts with a number. The first digit’s what matters. 2: it worked. 3: look somewhere else. 4: you made a mistake. 5: I did.</p>
${o.tab[1]}
<p>Programs read that number, and people hardly ever do. So now and then somebody writes a service that says <code>200 OK</code>, and inside, in a friendly voice: “error: not found”. The app sees the 200. All’s well! It stores the error as if it were data. The cache keeps it for a day. No alarm goes off, because there wasn’t an error, was there?</p>
<p>When something’s gone wrong, say so in the place where the machines look.</p>
${box('The end date’s before the start date. Which number? And if a bracket is missing in the JSON?', '422 for the date: I can read it, and it makes no sense. 400 for the bracket: I can’t even read it. Some services say 400 to both. What matters is the 4.')}

<h3>5. No answer</h3>
<p>The roof sends its temperature, and nothing comes back. Did it arrive? It can’t know. May it try again?</p>
<p>That depends on the word in front. <code>GET</code> only looks, so look as often as you like. <code>PUT</code> says “put this there”, and if you put the same thing in the same place twice, it’s there once. The same with <code>DELETE</code>. Things that you can do twice with the same result have a name that you’ve seen before, <b>idempotent</b>.</p>
<p>And <code>POST</code>? “Order a lamp.” “Order a lamp.” Now you’ve got two lamps. Keep that in mind. We’ll need four pages before we can do something about it.</p>

<h3>6. Is “21.5” a number?</h3>
<p>Somebody sends <code>{"value": "21.5"}</code>. It looks like a number, and it’s a text. You could check that it’s a good one, and pass it on. Then the next function gets a text, and it has to check too. And the one after that. And then one day somebody forgets.</p>
<p>So don’t just <i>check</i>. Turn it into something that can’t be wrong any more. At the door, you either get an object whose value really is a number, within its limits, or you get an error. Behind the door nobody has to think about it. People say: parse, don’t validate.</p>
${o.pre[2]}
<p>Look at the last one. NaN means “not a number”, and it <i>is</i> one of the numbers, as far as the language is concerned. Every comparison with it is false. So if you’d written “refuse it if it’s more than 60”, it would have walked straight in. And <code>unti</code> is a typo. If you quietly ignore what you don’t know, then nobody will ever find out why the unit’s missing.</p>
<p>In practice there’s a library that does this from a description of your class, and it’s called Pydantic. But it has opinions. In the next exercise you’ll find out which.</p>

<h3>7. All of them at once</h3>
<p>Have you ever filled in a form, and it said “the phone number’s wrong”, and you corrected it, and then it said “the zip code’s wrong”? And then you closed the window?</p>
<p>So tell people everything in one go. Each mistake with its place, and what’s wrong there. A place is a little path: in <code>sensor</code>, and there <code>unit</code>. Then a program can put the red mark on the right field.</p>
<p>And some rules don’t belong to any one field. “The end isn’t before the start” is about two. You can only check it when you’ve read both of them, and when each is fine by itself. If the start’s missing, don’t complain that it’s later than the end.</p>

<h3>8. Eve’s an administrator</h3>
<p>One class called <code>User</code>, for everything. The app sends one, you store it, you send it back. Isn’t that tidy?</p>
<p>Then somebody sends <code>{"name": "Eve", "is_admin": true}</code>. Your program makes a <code>User</code> out of it and stores it. That’s all it takes.</p>
<p>And it goes wrong in the other direction as well. Next month you add a field <code>password_hash</code> to the class. From that day on, your service sends everybody’s to anyone who asks. Nobody touched the part that answers. So have three. What may come in, what’s stored, and what may go out:</p>
${o.pre[3]}
<p>And look at how the last list is written. It says what may go out. It doesn’t say what mustn’t. So when a new field comes along, it stays inside, until somebody decides otherwise. You want to be wrong in that direction.</p>
${box('The tenant, the customer’s company, is stored in every row. Why may the caller not set it?', 'It says who the row belongs to. That follows from who’s logged in, and never from what he writes. Otherwise anybody could put things into somebody else’s data.')}

<h3>9. Fifty euros</h3>
<p>“Pay 50 euros.” No answer. It’s the train again, and the tunnel. If you don’t try again, perhaps nothing was paid. If you do, perhaps it’s paid twice. What now?</p>
<p>The app makes up a long random text and sends it along, and if it has to try again, it sends the <i>same</i> one. It’s called an <b>idempotency key</b>. The server remembers for each key what it answered.</p>
${o.pre[6]}
<p>The second time, no money’s taken, and the answer’s the same one. The third time somebody’s made a mistake: the same key, and a different amount. Say so. That’s how the payment company Stripe does it, and there are two more rules in their documentation. An error 500 is remembered as well. But if the input was no good, or the first try’s still running, nothing’s remembered, and you may come back.</p>
${box('When should the app make the key: when the button’s pressed, or when the request’s sent?', 'When the button’s pressed. One intention, one key. If it makes a new one each time it sends, you’ve protected nothing.')}

<h3>10. Between two lines</h3>
<p>There’s still a hole in it. Go back and look at <code>pay</code>. First the money’s taken, and then the answer’s remembered. Those are two lines. What if the power goes between them?</p>
<p>Then the money’s gone, and the key’s unknown. When the app comes back, you’ll take it again.</p>
<p>Turn the lines around? Then you’ve remembered a receipt for something that never happened. Neither order’s right. If both are in the same database, put them into one transaction. And if the money’s with another company, you can’t. That one’s going to keep us busy for a while, a few modules from here.</p>
<p>In the exercise there’s a smaller version of the same thing. Two requests with the same key come in at nearly the same moment, and both look, and neither finds anything. You know what to do about those.</p>

<h3>11. Reading your mind</h3>
<p>Now let’s get a framework. In FastAPI you write a function, and it reads from the first line of it what you want:</p>
${o.pre[4]}
<p>Read the body and turn it into an <code>ObservationIn</code>, and if that doesn’t work, answer 422 with all the mistakes. Get a store from <code>get_repo</code>. Check that what I give back is an <code>ObservationOut</code>. And it makes a page about all of it, under <code>/docs</code>.</p>
<p>The thing with <code>Depends</code> looks fussy, and it’s the best part. Your function doesn’t go and <i>get</i> its store. It’s <i>given</i> one. So a test can give it a little one in memory, and it’ll never know.</p>
${more(`${a('https://fastapi.tiangolo.com/tutorial/', 'The FastAPI tutorial')}. It’s good from the first page on.`)}

<h3>12. One little word</h3>
<p>There’s one trap in there that has stopped many a service dead. Save this and run it:</p>
${o.pre[5]}
<p>Three requests, and each has to wait a tenth of a second for a database. The first way takes 0.3 seconds and the second 0.1. Why?</p>
<p>A function with <code>async def</code> runs in the one loop that looks after everybody. If it waits politely, with <code>await</code>, the others get their turn. If it just stands there, with <code>time.sleep</code> or with an ordinary database library, then <i>everybody</i> stands there. So unless you’re sure about every line in it, write plain <code>def</code>. FastAPI puts those into threads of their own.</p>
<p>Try it with your service. Put a <code>time.sleep(5)</code> into an <code>async def</code>, open it in one tab, and then something else in another. Once you’ve sat there for five seconds you won’t forget it.</p>
${more(`FastAPI’s own page on ${a('https://fastapi.tiangolo.com/async/', 'async and def')}.`)}

<h3>13. Saying it out loud</h3>
${ask('How do you design a good API?', 'I start with what the callers want to do, and write for each operation the method, the address, what goes in and out, and what can go wrong, with its code. The codes are honest, so programs can rely on them. Mistakes in the input come back all at once, each with its place. What goes out is a list of allowed fields. And for each operation I know what happens if it’s sent twice.', 'How would you change it a year later without breaking the old apps?')}
${ask('A customer was charged twice. How could that happen, and how do you prevent it?', 'The request went through and the answer was lost, so the app tried again. Or he pressed the button twice. The app should make one key for each intention and send it every time. The server stores the key together with the result, in the same transaction as the charge, and a second request with the same key gets the stored answer. The same key with a different amount is an error.', 'The charge happens at another company. Your server crashes just after it. What does your database know?')}
${ask('Where do you validate input?', 'At the door, once. What comes out behind it is a type that can’t be wrong, so the rest of the program doesn’t have to check again. The browser may check as well, to be friendly, but anybody can go around the browser. Rules that several rows have to keep, like a unique number, go into the database, because that’s the only place where nobody can slip in between.', 'And who checks whether he’s <i>allowed</i> to?')}`,
project: { name: 'chronoscope', goal: 'A web service that you would dare to let strangers use. The next modules build on it.', stages: [
 ['l1', 'one page', '<p>So do that now. One sheet, at least four operations: the method, the address, in, out, three things that can go wrong, and what happens if it’s sent twice.</p><p>And then look at a real one, as it goes over the wire:</p><pre>curl -v https://example.com</pre><p>Everything with a <code>&gt;</code> in front is what you sent, and everything with a <code>&lt;</code> is what came back.</p>', ['My page has at least four operations.', 'For each of them, I know what happens if it’s sent twice.']],
 ['B1-3', 'ten kinds of nonsense', '<p>Install it with <code>pip install fastapi uvicorn httpx</code>, and write the first operation. Store an observation.</p><p>Then sit down and be a stranger. A field’s missing. A text where there should be a number. The end before the beginning. One field too many. Ten of those, and each one’s a test. Read each answer, and ask yourself whether you’d know what to change if you’d never seen the code.</p>', ['Ten kinds of nonsense are ten tests.', 'No answer shows a piece of my code, or a path on my machine.']],
 ['B1-5', 'the tunnel', '<p>Your service can be asked twice now. Show it. Write a client that loses every third answer, on purpose, and then sends the same thing again with the same key. Three hundred observations. Then count them.</p><p>Now take the key out and count again. I want to see both numbers in your README.</p>', ['300 were sent, and exactly 300 are stored.', 'Without the key it’s more, and I have the number.']],
 ['l12', 'for strangers', '<p>The README has your sheet from the beginning, five <code>curl</code> commands that somebody can copy, and the tunnel. Let GitHub run the tests.</p><p>Then open <code>/docs</code> and read it as if somebody else had written it. Which of those names would you not understand?</p>', ['README and tests are on GitHub, with one commit for each stage.', 'I explained out loud what an idempotency key is, with a payment.']]] },
tasks: {
'B1-1': { title: 'Say no', task: 'Text comes in, and you make a method, an address, headers and a body out of it. That’s quick, for good requests. The real work is to turn away those about whose length two programs could disagree.</p><p>Take <code>GET / HTTP/1.1</code>, a line <code>Host: a</code>, and an empty line. Get that one through. Then take the list of errors in the contract, one at a time.',
  hints: ['The first empty line’s the border between the head and the body.', 'There’s no white space in the name of a field. What stands between the name and the colon in an attack?', 'Count the Host <i>lines</i>, before you join fields that come twice.'],
  done: ['All checks pass.', 'For each refusal, I can say how two programs could have cut the same bytes in two different ways.'] },
'B1-2': { title: 'What does Pydantic think?', task: 'Pydantic checks your data for you. But is <code>"5"</code> a number? With its usual settings, yes. In strict mode, no. Guess what it makes of each of these.</p><p>Write the value as Python would print it, or <code>error</code> if it’s refused, or <code>accepted</code> where the line only makes the model. Do the ones first that you’re sure about, and put a mark beside those where you’re guessing. Those are the interesting ones.',
  hints: ['With the usual settings, something’s converted if nothing gets lost by it.'],
  done: ['I wrote all of them down before I looked.', 'I know which of the two I’d use for a form in a browser, and which for data from my own service.'] },
'B1-3': { title: 'Everything that’s wrong with it', task: 'A sensor sends a measurement. Check it all the way down, and report all the mistakes together, each with its place. And in the answer, nothing shows up that nobody should see.</p><p>Make two mistakes on purpose: no unit, and a value that’s a text. Write down the list that you’d expect, with places like <code>["sensor", "unit"]</code>. That’s your first test.',
  hints: ['One function for each type, and each one adds to the same list, with the path so far.', 'Does the rule about start and end make sense if one of them’s missing?'],
  done: ['All checks pass.', 'I wrote the same in Pydantic, and put its list of errors beside mine.'] },
'B1-4': { title: 'Once is enough', task: 'The network breaks while somebody’s paying. The app asks again, with the same key, and your server recognizes it and doesn’t charge him twice.</p><p>Write down what should happen in four cases. A new key. The same key, and the first one’s finished. The same key, and the first one’s still running. The same key, with other data. Then write the code for one after the other.',
  hints: ['A key is in one of three states: unknown, running, finished.', 'Mark it as running <i>before</i> the first <code>await</code>. What could happen otherwise?', 'Which results mustn’t be remembered?'],
  done: ['All checks pass.', 'I wrote down what the next request finds if it crashed just after the charge, and what should have been stored earlier.'] },
'B1-5': { title: 'Chronoscope', task: 'Your first whole service. Measurements come in, they’re checked, they belong to somebody, and they can be corrected without anything getting lost.</p><p>One address first: <code>GET /observations/{id}</code>, and it always says 404. Start it, and look at <code>/docs</code> in your browser. It’s running! Then the storing, then the rest.', teach: `
<p>Write <code>chrono.py</code> with:</p>
<ul><li>the strict models <code>Sensor</code>, <code>Interval</code> (the end not before the start), <code>ObservationIn</code> and <code>CorrectionIn</code> (<code>value</code>, <code>reason</code>)</li><li>the model for the answer, <code>ObservationOut</code>, with <code>id, sensor, interval, value, revision</code></li><li>a class <code>MemoryRepo</code> with a method <code>count(tenant)</code>, and a dependency <code>get_repo</code></li><li><code>POST /observations</code> (201), <code>GET /observations/{obs_id}</code> and <code>POST /observations/{obs_id}/corrections</code> (201)</li></ul>
<p>The tenant comes in the header <code>X-Tenant</code>, and without it the answer’s 401. Somebody else’s record is a 404. The same <code>Idempotency-Key</code> with the same body gives the same answer again, and with a different body it’s 409.</p>
<p>The checker puts its own store in place of yours, with <code>app.dependency_overrides</code>. A real database would go in through the same door.</p>`,
  hints: ['Put <code>ConfigDict(strict=True, extra="forbid", allow_inf_nan=False)</code> into a class that all the others come from.', 'Store a hash of the body with each key.'],
  done: ['8 of 8 from the checker.', 'I compared <code>/docs</code> with my models.', 'I can point at the lines where I check the form, who’s asking, and whether he may.'] }
}
});
}

{
const o = OLD('B4');
BOOK('B4', {
why: `You’re building a page that shows some jobs running on a server. One’s at 40 percent, one’s just failed, one’s waiting. It changes while you’re looking at it. And it should work for somebody who can’t see it, and for somebody who can’t use a mouse. That sounds like three or four different problems, and there are a thousand pages out there that got each of them wrong: a number that’s out of date, a list with the wrong answers in it, a button that you can’t reach. They nearly all come from the same few mistakes. We’ll look at them with React, the library that most people use, and we’ll begin by building a tiny one ourselves. The rules about who can use it are those of WCAG 2.2.`,
order: '1 2 3 4 5 B4-1 6 B4-2 7 8 B4-3 9 10 B4-4 11 12 v',
lesson: `
<h3>1. Describe it, don’t change it</h3>
<p>In your live search you changed the page yourself. The answer came, and you went and put it in. With one list that’s fine. With a list, a counter, a message, three buttons and a dialog, you’ll forget one of them, and the counter says 4 and there are five.</p>
<p>So React does it the other way round. You write a function that says what the page looks like for a certain state. When the state changes, the function’s called again, from scratch, and React finds out what’s different. Here’s the whole idea in twenty lines:</p>
${o.pre[0]}
<p>The second click changed the state and nothing on the page, so the page wasn’t touched. Such a function’s called a <b>component</b>, and it may have others inside of it.</p>
<p>It should only <i>compute</i>. It mustn’t change anything outside, because React calls it whenever it likes. While you’re developing it even calls it twice on purpose, so that you notice if you cheated.</p>

<h3>2. Nothing happens</h3>
<p>You write <code>items.push('milk')</code> and then you set the state, and nothing happens. The milk’s in the list. You can print it. But it’s not on the page.</p>
<p>To find out if anything has changed, React looks whether it’s the <i>same object</i>. It is. You’ve put something into it, but it’s the same old list. So React goes home.</p>
<p>So never change what’s in the state. Make a new one: <code>[...items, 'milk']</code>. To take something out, <code>items.filter(i => i !== 'tea')</code>. To change one, <code>items.map(i => i.id === id ? {...i, done: true} : i)</code>. It looks like waste. But now everybody can see at a glance whether anything’s new, and that was worth a lot more.</p>

<h3>3. As little as you can</h3>
<p>What do you have to store, for a page with jobs? The list. How many are running? No! You can count them. If you store the number as well, then one day the two won’t agree, and you’ll spend an afternoon finding out which of them is lying.</p>
<p>Not <code>isLoading</code> and <code>isError</code> and <code>hasData</code>, either. What does it mean when all three are true? One value with three cases: loading, ok, error. You did that in your live search.</p>
<p>And if somebody picks a job, store its <i>number</i>, and not a copy of it. The copy gets old.</p>
<p>Every value that you don’t store is one that can’t be wrong.</p>
${box('A form has a first name, a last name and a full name. What’s state?', 'The first two. The full name’s computed when you draw it.')}

<h3>4. Milk for 900 euros</h3>
<p>Somebody’s made a list of chores and typed a note beside the first one. Then he deletes that one. What becomes of the note?</p>
${o.pre[1]}
<p>In a list, React tells the rows apart by their <code>key</code>. Lots of people take the number of the row, because it’s just lying there. Then the first row’s gone, and the next one moves up, and it’s the first row now, and it gets the first row’s note. So the milk costs 900 euros.</p>
<p>The key should belong to the <i>thing</i>, and not to the place where it happens to stand.</p>
<p>And when two parts of the page need the same state, don’t give it to both. Give it to the one that contains them both, and let it hand it down.</p>

<h3>5. Outside</h3>
<p>Sometimes a component has to reach out into the world. Open a connection, start a clock. There’s <code>useEffect</code> for that:</p>
${o.pre[2]}
<p>The list at the end says when it has to be done again. And what you return is how to <i>undo</i> it. If you leave that out, and the user goes through five chat rooms, you’ve got five open connections, and the messages from all of them come in, all mixed up.</p>
<p>Two things don’t belong in there, and you’ll see them everywhere. If you can compute it, compute it. And if it happens because somebody clicked, do it where the click is.</p>
<p>Undoing also takes care of an old friend. Somebody types “ra”, and then “ray”, and the answer for “ra” comes last:</p>
${o.pre[3]}
<p>When a new word comes, the old one’s told that it’s old. Whatever it brings home now, nobody’s listening. It’s the numbers from your live search in a different coat. Waiting until he’s stopped typing for a quarter of a second is a good idea too. It saves requests. But it doesn’t put the answers in order.</p>

<h3>6. Somebody else’s truth</h3>
<p>The list of jobs on your page is a copy. The real one’s on the server. So you’ve got all the questions that you have with any copy. How old may it be? What if two parts of the page each go and fetch it? What’s there while it’s loading? And what if it doesn’t load?</p>
<p>Decide that once, for the whole project. There are libraries that do nothing else. In TanStack Query, each piece of data has a name and an age.</p>
<p>And when somebody renames a job, does he have to wait? You can show the new name right away, and take it back if the server says no. It feels wonderful. People call it <b>optimistic</b>. Just keep the old name somewhere, and if it didn’t work, say so. Don’t just let it jump back and hope that nobody noticed.</p>

<h3>7. Are we there yet?</h3>
<p>A job’s finished, on the server. How does the page find out? There are three ways.</p>
${o.tab[0]}
<p>A thousand people with your page open, each asking every five seconds: that’s 200 requests a second, all night long, and the answer’s nearly always “no, nothing”.</p>
<p>For a page that only watches, take the second. One answer that’s never finished. Each time that something happens the server writes another line into it. If it breaks off, the browser connects again by itself, and it says what it had seen last. For a game where both sides talk all the time you’d take the third, and then all of that’s your job.</p>

<h3>8. It’s cut at a stupid place</h3>
<p>What the server writes is plain text. An id, some data, an empty line. It couldn’t be simpler. But it arrives in pieces, and nobody’s promised you where they end.</p>
${o.pre[4]}
<p>Move the cut around. Put it in the middle of a word, or between the two line ends. If the result changes, there’s a mistake, and here there isn’t, because whatever isn’t finished is kept until the rest comes.</p>
<p>You’d never find that mistake by trying it out. On your own machine it all comes in one piece. It’s when somebody’s on a train that it’s cut in two. So in the next exercise you’ll be cut at <i>every</i> possible place.</p>

<h3>9. Put the mouse away</h3>
<p>Really. Take it and put it in a drawer. Now use your page.</p>
<p>Can you get to the button? Can you see where you <i>are</i>? If you open a dialog, can you get out again? Some people can’t use a mouse, and some can’t see the screen, and some are holding a baby. And it’s the best test there is, because after one minute you’ll know more than after any article.</p>
<p>Most of it comes for free, if you take the right element. A <code>&lt;button&gt;</code> can be reached with Tab and pressed with Enter, and it tells a screen reader “I’m a button”. A <code>&lt;div&gt;</code> with a click on it does none of that. It only looks like one.</p>

<h3>10. What does it sound like?</h3>
<p>Now close your eyes. Your phone has a screen reader built in. Turn it on, and do one thing on your page.</p>
<p>Each field needs a <code>&lt;label&gt;</code>, or it just says “text field, text field, text field”. A picture that says something needs to say it in words too. Color alone says nothing at all: if a job’s red because it failed, write “failed”. The text has to stand out from what’s behind it, at least 4.5 to 1, and there are tools that measure that. And what you have to hit with a finger should be at least 24 by 24 pixels.</p>
<p>And then there’s the thing that’s special about <i>your</i> page. It changes by itself. Somebody who sees it sees that. For somebody who doesn’t, put it into an area with <code>aria-live="polite"</code>, and then it’s read out. Be careful what you put in there, though. “41 percent. 42 percent. 43 percent.” People have thrown phones for less.</p>
${more(`${a('https://www.w3.org/WAI/WCAG22/quickref/', 'The rules of WCAG 2.2')}, with examples, and ${a('https://react.dev/learn', 'the React tutorial')}, which is very good.`)}

<h3>11. What the machine can’t tell you</h3>
<p>There’s a tool called axe, and there’s one built into Chrome, and they find a lot. Labels that are missing, text that’s too pale. Run one of them. It takes a minute.</p>
<p>But it can’t tell you whether the order makes sense. It doesn’t know that after you’ve closed the dialog, you’re suddenly back at the top of the page and have to press Tab thirty times. It sees that there’s an announcement, and not that it’s nonsense. Only you can find that out, without your mouse.</p>
<p>A few things to try on the side. Slow down the network in your browser’s tools and use your page. What’s there while it’s loading? And make the mistake with the key on purpose: a list with text fields, type something, and delete the first row.</p>

<h3>12. Saying it out loud</h3>
${ask('How does React decide what to change on the page?', 'My component describes what the page should look like for a state. When the state’s set to a new object, React calls it again and compares the new description with the last one, and only touches what’s different. In lists it matches rows by their key, so the key should belong to the item and not to the position. And since it checks whether it’s the same object, I never change state in place.', 'What goes wrong if the key’s the row number?')}
${ask('What belongs in state, and what doesn’t?', 'As little as possible. What the user has done or what came from outside, and that can’t be computed from anything else. Totals, filtered lists and “is anything running” are computed when I draw. Things that exclude each other are one value with cases, and not three booleans. And if two parts need it, it lives in the nearest one that contains both.', 'The server’s data is on your page. Is that state?')}
${ask('How do you make a page accessible?', 'I start with the right elements, since a real button and a real label already do most of it. Then I use the page with the keyboard only, and watch where the focus is, above all when a dialog opens and closes. Then with a screen reader. Color’s never the only sign, contrast is checked with a tool, and changes that happen by themselves are announced, in moderation. A tool finds the missing labels. It doesn’t find an order that makes no sense.', 'Your boss says there’s no time for that. What do you say?')}`,
project: { name: 'jobboard', goal: 'A page that shows running jobs live, and that everyone can use, also without a mouse.', stages: [
 ['l4', 'five jobs that don’t move', '<p>Build the page with five jobs that are simply written into the code: a name, a state, and how far along. No server yet.</p><p>Before you begin, take a sheet and write down everything that one can see on it. Then cross out what can be computed. What’s left is your state, and it should be a short list.</p>', ['How many are running isn’t stored anywhere.', 'The keys are the ids of the jobs.']],
 ['B4-3', 'now they move', '<p>Write a small server that writes a line whenever a job changes, and use your reader for it. Your chronoscope will do as a start.</p><p>Then stop the server for ten seconds, and start it again. Does the page catch up? And what did it say in the meantime? If it just stood there and looked as if everything was fine, that’s a lie.</p>', ['After a break, the page shows the right thing again.', 'It says so when it isn’t connected.']],
 ['B4-4', 'in the drawer', '<p>Start a job, stop it and rename it, and the mouse stays in the drawer. Then do it again with the screen reader on your phone. Write down each place where you got stuck. Don’t repair anything until you have the whole list.</p>', ['All of it works with the keyboard alone.', 'When a job’s finished I can hear it, once.']],
 ['l11', 'somebody else’s phone', '<p>Put it online, with a pretend server built in, so that people can try it without installing anything. Open it on a phone that isn’t yours.</p><p>In the README, say what you checked and how. “I used it for ten minutes without a mouse” is a better sentence than any badge.</p>', ['The link works on a phone.', 'I explained out loud where each piece of state lives, and why.']]] },
tasks: {
'B4-1': { title: 'Only the latest', task: 'A search box. Somebody types “la”, “lam”, “lamp”, and the answer to “la” comes last. It mustn’t be shown. And you wait until he’s stopped typing.</p><p>Draw it. Three questions and three answers on a line of time, so that they cross. Then give each question a number. When may an answer be shown?',
  hints: ['After the wait, who may still go and ask?', 'If the box is empty, whatever’s still on its way must be harmless too.'],
  done: ['All checks pass.', 'I wrote the same as a React hook, <code>useSearch(query)</code>, with an effect that cleans up after itself.'] },
'B4-2': { title: 'The old one and the new one', task: 'A list of jobs, and events that change them. Write one function: the old state and an event go in, and a new state comes out. And another one that says what somebody should <i>hear</i>.</p><p>The first case is easy: <code>queued</code>, for an id that’s new. But look very closely afterwards. Is the old object still exactly as it was? That’s the mistake that nearly everybody makes here.',
  hints: ['Make a table of the changes that are allowed.', 'For anything that isn’t, give back the <i>same</i> object. What does React do then?'],
  done: ['All checks pass.', 'I know why the announcement isn’t stored in the state.'] },
'B4-3': { title: 'Cut it anywhere', task: 'The server sends its news line by line, and the network cuts it wherever it likes. Your reader has to give the same result every time.</p><p>Send it <code>data: hi</code> and two line ends, in one piece. Then letter by letter. Both times there should be one message, “hi”. The full rules are in the HTML standard, in the part about event streams, and the contract lists them.',
  hints: ['Keep what isn’t a whole line yet. If a piece ends with a CR, there may be an LF at the start of the next.', '<code>lastEventId</code> and <code>retry</code> are read later, so make them getters.', 'What’s sent for <code>data:</code> and then an empty line?'],
  done: ['All checks pass.', 'I worked out how many requests a minute 200 open pages make if they ask every five seconds, and compared it with 200 open streams where nothing happens.'] },
'B4-4': { title: 'For everybody', task: 'A page with running jobs, that anyone can use. Without a mouse, with a screen reader, on a small screen.</p><p>Build the list and one button, and then stop, and use it with Tab and Enter. As soon as you’re stuck you’ve found your first mistake.', teach: `
<p>Use React, or plain JavaScript if you prefer. Feed it from your reader, or from a stream that you’ve made up.</p>
<ul><li>The jobs are a real list, and what you can do with them are real buttons.</li><li>The details open in a dialog. When it closes, you’re back on the button that opened it.</li><li>One area with <code>aria-live="polite"</code> says what’s changed, with your words from the exercise before the last.</li><li>If somebody’s asked his computer for less motion (<code>prefers-reduced-motion</code>), nothing moves.</li></ul>
<p>Test it in three ways: with the keyboard only, with a screen reader (VoiceOver, TalkBack or NVDA), and with axe or Lighthouse.</p>`,
  hints: ['Start with the dialog. Where are you when it opens? After Tab on the last button? After Escape?'],
  done: ['I recorded the whole page being used with the keyboard only.', 'Every mistake that the screen reader showed me is repaired, or written down.', 'I can explain each thing that the tool still complains about.'] }
}
});
}
}
