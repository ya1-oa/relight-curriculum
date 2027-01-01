// N8 and N5 as books (CP-0054). See book1.js. The measured numbers come from the older text.
{
const { run, runjs, more, a, ask, OLD, box, c, tab } = window.BOOKKIT;
{
const o = OLD('N8');
BOOK('N8', {
why: `On July 2, 2019, a large part of the internet stopped working for half an hour. One company, Cloudflare, stands in front of millions of websites, and somebody there had added a search pattern to a list. It was one line long. On every machine in the world, that pattern kept the processors so busy that nothing else got through. In this project you build a <code>grep</code>, and you build the part that understands patterns yourself, twice. The first one works like the one in Python, and you’ll be able to bring it to its knees with thirty letters. The second one can’t be stopped like that, and the idea behind it is fifty years old and fits on one page. It comes from Ken Thompson, who also wrote the first grep. I’ve taken the explanations from articles by Brian Kernighan and Russ Cox, and the order of the work from CodeCrafters.`,
order: '1 2 N8-1 3 4 5 6 N8-2 7 8 9 N8-3 10 N8-4 11 12 13 N8-5 14 N8-6 v',
lesson: `
<h3>1. Twenty lines</h3>
<p>Before we build anything big, look at this. It’s a pattern matcher, and it’s tiny. It knows three things: a letter is a letter, a dot is any letter, and a star means “the one before me, as often as you like, or not at all”.</p>
${run('Which of the four have the pattern in them?', `
def here(p, t):       # fits at the start?
    if not p:
        return True
    first = t and p[0] in (t[0], '.')
    if p[1:2] == '*':
        return here(p[2:], t) or bool(
            first and here(p, t[1:]))
    return bool(first
                and here(p[1:], t[1:]))

def search(p, t):
    return any(here(p, t[i:])
               for i in range(len(t) + 1))

for t in ['cat', 'coat', 'ct', 'dog']:
    print(t, search('co*a*t', t))
`)}
<p>Rob Pike wrote the original in an hour or two, for a book, and Brian Kernighan called it one of the most beautiful pieces of code that he knew. Read it until you can say what each line does. The interesting one is the star. Either it’s finished, and then the rest of the pattern has to fit right here. Or it takes one more letter, and we ask the same question again.</p>
<p>A pattern like this is called a <b>regular expression</b>. Yours will know a good deal more: brackets, “this or that”, and what was inside the brackets. And for that you first have to be able to read one.</p>
${more(`${a('https://www.cs.princeton.edu/courses/archive/spr10/cos333/beautiful.html', 'Kernighan on Pike’s matcher')}.`)}

<h3>2. Brackets that nobody wrote</h3>
<p>What does <code>ab*|c</code> fit? Try a few. a, ab, abbb, and c. Not abab. So the star only belongs to the b, and the bar separates all that’s on its left from all that’s on its right. If you write in the brackets that you can’t see, it’s <code>(a(b*))|c</code>.</p>
<p>It’s like 2 + 3 · 4. You’ve known since school that there are brackets around 3 · 4, although nobody has written them. The star holds on most tightly, then standing next to each other, then the bar. So write one rule for each level:</p>
${o.pre[0]}
<p>Now the nice part. Each rule becomes a function, and each one calls the one below it when it needs one. An atom may have brackets, and in there is a whole pattern again, so the lowest function calls the top one. That’s all. It’s called <b>recursive descent</b>, and most compilers in the world read your code like this.</p>
${o.pre[1]}
<p>What comes out is a tree. Read one aloud, “either … or …”, and you’ll see that it says what you meant. Two things to look out for. <code>a|</code> is allowed, and means “an a, or nothing”. And brackets get their number from where they <i>open</i>, so take the number before you read what’s inside.</p>

<h3>3. How many should the star take?</h3>
<p>Now fit the tree to a text. Take <code>a*ab</code> and “aaab”. The star can take as many a’s as it likes. How many should it take?</p>
${o.tab[0]}
<p>Two. But it can’t know that. It only finds out later, when the rest doesn’t fit. So it has to try one, see what happens to everything behind it, and come back if that leads nowhere.</p>
<p>How does the function for the star know what’s behind it? You hand it over. It gets a second argument, a function that says whether the rest fits from here on. That’s the same kind of thing as the functions in P1 that kept their variables.</p>
${run('How often does it compare a letter with the text?', `
count = 0

def match(node, s, i, rest):
    global count
    if isinstance(node, str):
        count += 1
        return (i < len(s) and s[i] == node
                and rest(i + 1))
    kind, *parts = node
    if kind == 'seq':
        if not parts:
            return rest(i)
        return match(parts[0], s, i,
            lambda j: match(
              ('seq', *parts[1:]),
              s, j, rest))
    if kind == 'star':
        def again(j):
            return j > i and match(
                node, s, j, rest)
        return match(parts[0], s, i,
                     again) or rest(i)

p = ('seq', ('star', 'a'), 'a', 'b')
for s in ('aaab', 'aaaa'):
    count = 0
    print(s, match(p, s, 0,
                   lambda j: j == len(s)),
          count, 'comparisons')
`)}
<p>Read the part with the star. Try what’s inside once more, and then the star again. If that leads nowhere, stop, and go on with the rest. Since it goes back to the last choice each time it fails, this is called <b>backtracking</b>.</p>

<h3>4. The wrong bracket</h3>
<p>You’re looking for something in square brackets, and your text has two of them. Guess what this finds.</p>
${o.pre[3]}
<p>A star is greedy. It takes as much as it can get, and only gives something back if it’s forced to. So it runs on to the very last bracket. With a question mark behind it, it’s the other way round, and it takes as little as possible. Nearly everybody falls for that once, usually with HTML.</p>
<p>And look at the third line. <code>a|ab</code> in “ab” finds just the a. The left one is tried first, it fits, and that’s that. Python does it like this, and so do JavaScript and Go. But try <code>echo ab | grep -oE 'a|ab'</code>, and you get ab. The old Unix tools always take the longest. So the same pattern means two different things, depending on whom you ask. In the lab it’s the first rule, and that means that the <i>order</i> in which you try things is part of the answer.</p>

<h3>5. Nothing, again and again</h3>
<p>Did you notice the small <code>j > i</code> in there? Take it out, and give it <code>(a*)*</code> and a b. The inner star takes no a’s at all, and that’s fine, a star may do that. The outer one says “good, one round done, let’s have another”. And another. It hasn’t moved a bit, and it’ll never stop.</p>
<p>So another round only counts if it used up at least one letter.</p>
<p>There’s a second trap, and it has to do with memory. Brackets remember what they fitted, so that you can use it later. Now one attempt stores something, and then it fails, and you go back. The next attempt mustn’t find what the last one left lying around. So whenever you go back, put the old value back as well. It’s easy to say, and it’s the thing that most people’s first version gets wrong. You end up with a group that shows something from a road that was never taken.</p>
${box('For which of these does it still end without the <code>j &gt; i</code>? <code>(ab)*</code>, <code>(a*)*</code>, <code>(a|)*</code>', 'Only for the first. It only hangs if what’s inside a star can be empty.')}

<h3>6. Thirty letters</h3>
<p>Write <code>a?</code> n times, and then a n times, and give it n a’s. For n = 3 that’s <code>a?a?a?aaa</code>. There’s exactly one way that fits: every <code>a?</code> takes nothing. But each of them would rather take something. So the one that works is the very last that gets tried.</p>
${o.pre[4]}
<p>That’s Python itself, and not your code. Two more letters, and it takes four times as long. I counted the comparisons, with a correct version of what you’re about to write:</p>
${tab(['n', 'comparisons'], [['5', '111'], ['10', '6,143'], ['15', '278,527'], ['20', '11,534,335']])}
<p>Nobody writes such a pattern, you’ll say. True. But <code>(a+)+b</code> looks perfectly harmless. Give it thirty a’s and no b. In how many ways can thirty letters be divided into rounds? In half a billion, and it tries them all before it says no.</p>
<p>That’s what happened on July 2, 2019. And now imagine a form that checks an address with such a pattern. Somebody sends it a single line, made for the purpose, and one processor of your server is busy for an hour. It has a name, <b>ReDoS</b>. Somebody will try it.</p>
${box('Which are dangerous? <code>(ab)*c</code>, <code>(a*)*c</code>, <code>(a|aa)*c</code>, <code>a*b*c</code>', 'The second and the third. There the same row of letters can be divided up in very many ways. The first and the last can only be read in one way.')}

<h3>7. Everywhere at once</h3>
<p>What’s it doing all that time? It comes to the same place in the text and the same place in the pattern, over and over, by different roads. And what happens from there on doesn’t depend on the road. With twenty letters there are only a few hundred such situations, and it visits them eleven million times.</p>
<p>You know what to do from F4. Make a note of where you’ve been. If you come back, it didn’t work the last time either, so turn round. For n = 15, 278,527 comparisons turn into 240.</p>
<p>But there’s something better, and it’s Thompson’s idea. Don’t take one road after the other. Take all of them <i>at the same time</i>. Go through the text once, and after each letter write down all the places in the pattern where you might be now.</p>
<p>For that, turn the pattern into a little program. It only needs four instructions:</p>
${o.tab[2]}
<p>And here’s <code>a*b</code>:</p>
${o.pre[5]}
<p>Do it by hand with “aab”. You start at 0. Splits and jumps don’t use up a letter, so follow them right away. You might be at 1, or at 3. Now an a comes. Whoever’s at 1 is happy, goes on to 2, and from there by way of 0 to 1 and 3 again. Whoever’s at 3 wants a b, and he’s out. So your list says 1 and 3, as before. Then another a. Then the b.</p>

<h3>8. The most important line</h3>
${run('The list is printed after each letter. Can it ever get longer than the program?', `
prog = [('split', 1, 3), ('char', 'a'),
        ('jmp', 0), ('char', 'b'),
        ('match',)]

def add(lst, pc):
    if pc in lst:
        return
    op = prog[pc]
    if op[0] == 'jmp':
        add(lst, op[1])
    elif op[0] == 'split':
        add(lst, op[1])
        add(lst, op[2])
    else:
        lst.append(pc)

def run(text):
    now = []
    add(now, 0)
    for c in text:
        new = []
        for pc in now:
            if prog[pc] == ('char', c):
                add(new, pc + 1)
        now = new
        print(c, now)
    return 4 in now

print(run('aab'), run('aba'))
`)}
<p><code>if pc in lst: return</code>. That’s it. Every place is in the list at most once. So the list can never be longer than the program, and the whole work is the length of the pattern times the length of the text. Not two to the power of anything.</p>
<p>Thompson’s article is from 1968, and it mentions this almost in passing. I counted what happens if you leave it out. For <code>a*a*a*a*a*a*</code>, after ten letters, there are 4,368 entries in the list. With it there are 6.</p>
<p>Everything else can be written with the same four instructions. A bar is a split into two branches, and the first one jumps over the second at its end. <code>x+</code> is an x, and then a split that goes back or goes on. <code>x{2,4}</code> is two x’s and two more that may be left out. Write a few of them on paper.</p>
<p>(In the lab you also have to mark the splits and jumps that you’ve been through. Otherwise <code>(a*)*</code> runs in a circle before it has even looked at a letter.)</p>
${more(`${a('https://swtch.com/~rsc/regexp/regexp1.html', 'Regular Expression Matching Can Be Simple And Fast')}, by Russ Cox. It’s the article that reminded everybody, in 2007.`)}

<h3>9. Who stands in front?</h3>
<p>So now you know quickly whether it fits. But which piece of the text was it? You want the same answer as before, where the left one comes first and the star’s greedy. And now everything happens at once, so what does “first” mean?</p>
<p>Let the list have an order. Whoever the other engine would have tried first stands in front. A split puts its first branch into the list, with all that follows from it, and then its second. For a star that isn’t greedy, swap the two. If two meet at the same place, the one in front stays, since he’d have been tried first. And when somebody reaches the end, write it down, and send everybody <i>behind</i> him home. Those in front of him may go on, because they might still find something better.</p>
<p>Play it with <code>a|ab</code> on “ab”. After the a, the first one’s at the end. The second is still waiting for a b, but he’s standing behind. Off he goes. The answer’s a, just as in Python.</p>
<p>And what was in the brackets? Each of them carries a little notebook with him. When he passes a bracket, he writes down where he is. And when one splits into two, both have the same notes at first. Then one of them writes something, and the other mustn’t see it. So copy before you write. It’s the red team from P1 again, and it’s the one mistake that everybody makes in this part.</p>

<h3>10. You’ve seen this list before</h3>
<p>For <code>grep</code> you often only want to know whether a line fits, yes or no. Then the order doesn’t matter, and your list is a set. Look at <code>a*b</code> again. After each a, the set is {1, 3}. Again and again you work out the same step.</p>
<p>So remember it. “From {1, 3}, with an a, to {1, 3}.” The next time it’s one look into a dictionary. Every set that turns up becomes a <b>state</b>, and now you have one of those machines from F1b that’s always in exactly one state. After a short while, nearly every letter costs a single lookup.</p>
<p>Could you work out all the sets beforehand? For most patterns there are fewer than ten. But take “an a, and then exactly k more letters, and then the end”. The machine has to remember for each of the last few letters whether it was an a. For k = 8 I counted 512 states. For k = 40 there isn’t enough memory on earth. So only work one out when you need it, and if there are too many, throw them all away and start again from where you are. The library RE2 does it like this, and Google runs it on patterns that strangers type in.</p>

<h3>11. Cheap questions first</h3>
<p>You have three engines now. The one with the states is the fastest, and it only knows yes or no. The one with the list knows everything, and it’s slower. How do you put them together?</p>
<p>In steps, and most of the time you can stop after the first one. Does every match have to begin with an x? Then look for an x with the fast function that your language has for that. Most lines haven’t got one, and you’re done with them. Then the states: does it fit at all? Most of the rest are done. And only for the few lines that are left do you ask the slow one where it was, and what was in the brackets.</p>
<p>You’ll see this shape again all over the place. First the cheap question that gets rid of nearly everything, and then the expensive one for what’s left. It was in <code>dupes</code>: first the size, then the first 4 KB, then the whole file.</p>

<h3>12. Something it can’t do</h3>
<p>Some engines know <code>\\1</code>, which means “here comes the same thing again that was in the first brackets”. With <code>^(a*)b\\1$</code> you can ask whether there are as many a’s on the left of the b as on the right. Can your fast machine do that?</p>
<p>Say that it could, and that it has a hundred states. Give it one a, then two, then three, up to a hundred and one. That’s more texts than states. So two of them, 5 a’s and 17 a’s perhaps, end up in the same state. From then on it does the same for both. Now come a b and five a’s. For the first one the answer’s yes and for the second it’s no, and the poor machine can only say the same to both.</p>
<p>So there’s no such machine, with a hundred states or a billion. It’s the pigeons from F2a. And that’s why Go and RE2 simply don’t have <code>\\1</code>. In your grep, you look at the pattern first, and take the old slow engine only if there’s one of those in it.</p>
${box('Could it check whether brackets are balanced, as in (()())?', 'No, and for the same reason. It would have to count how many are open, and there’s no limit to that. Up to a depth of three, say, it could.')}

<h3>13. Two engines, one truth</h3>
<p>The checks make up thousands of random patterns and compare your answers with Python’s. But you’ve got something even better, without any help from outside. You have two engines that work in completely different ways. If they agree on ten thousand random cases, it’s quite unlikely that there’s a mistake in either.</p>
<p>Your grep won’t do everything. It doesn’t treat capitals and small letters alike, it doesn’t know the edge of a word, and it can’t look ahead.</p>
<p>A few things to try. Take out the most important line, run <code>a*a*a*b</code> over ten letters, and print the length of the list. Measure <code>re.match("(a+)+b", "a" * n)</code> for n = 18, 20, 22, 24, on your own machine and nobody else’s. And search some project of yours, or the libraries that it uses, for a star inside a star. There’s a decent chance that you’ll find one.</p>

<h3>14. Saying it out loud</h3>
${ask('How does a regular expression engine work?', 'First the pattern is parsed into a tree. Then there are two families. Backtracking engines try one way, and go back when it fails. That makes it easy to support captures and back-references, and for some patterns it takes exponential time. The other family keeps track of all possible positions at once and goes through the text only once, so the time is at most pattern times text. If you remember the sets of positions, you get an automaton with one lookup per character. Python and JavaScript backtrack, Go and RE2 don’t.', 'Show me with a?a?aa. Why can’t the second family do back-references?')}
${ask('A single request keeps your web server busy for minutes. The profile shows a regular expression. What do you do?', 'First stop the bleeding: limit the length of that input, or take the check out. Then find the ambiguity, usually a repetition inside a repetition, like (a+)+, and rewrite it so that each text can be read in only one way. Or use an engine with a guaranteed bound, such as RE2. Then a test with the nasty input and a time limit. And look for the same thing elsewhere, including in libraries.', 'Why doesn’t a faster server help? What do you do if customers may type their own patterns?')}
${ask('How would you test a program like this?', 'With a second program that I trust. I generate random patterns from a small alphabet, so that matches are common, and compare the whole result with Python’s, including the groups. I also compare my two engines with each other. When something differs, I let the computer shrink the example. For speed I count steps and don’t measure time, so that the test gives the same result on every machine.', 'What would random tests miss?')}`,
project: { name: 'minigrep', goal: 'A search program with your own pattern engine, which no pattern can make hang.', stages: [
 ['l1', 'make it slow', '<p>Take the twenty lines, put them in a file, and play with them. Follow one search on paper, call by call, for a text with four letters.</p><p>Then attack it. Find a pattern and a text for which it takes more than a second. You only have letters, dots and stars. Lots of stars and a text that <i>nearly</i> fits are a good place to start. Keep what you find, because you’ll need it in the next stage.</p>', ['I can follow one search through the calls on paper.', 'I have a pattern that makes it slow.']],
 ['N8-3', 'let them check each other', '<p>Now you have two engines. Make 10,000 random patterns and texts out of nothing but a and b, and let both answer. When they disagree, make the example as small as you can, and you’ll see who’s right.</p><p>Then give your slow pattern from the first stage to both, with texts of 10, 15, 20 and 25 letters, and draw the two curves. One of them goes through the roof.</p>', ['10,000 random tests agree.', 'I have a table that shows one growing and the other not.']],
 ['N8-4', 'a tool for real files', '<p>Make the command: <code>minigrep [-n] [-i] [-v] PATTERN FILE...</code>, with line numbers, without caring about capitals, and with only the lines that <i>don’t</i> fit. It ends with 0 if it found something, with 1 if not, and with 2 after an error.</p><p>Then compare it with the real one, on a folder of source code.</p>', ['Output and exit status agree with the real grep for ten commands.', 'I timed both on a file with 100,000 lines.']],
 ['l13', 'show the two curves', '<p>Put the two curves at the top of the README. Under it, explain in a paragraph how a pattern from a customer can stop a web server, and why it can’t stop yours. Then say what yours can’t do. That’s a good page to have open in an interview.</p>', ['The README has the curves, the tests run on GitHub, and there’s one commit for each stage.', 'I explained it out loud with an example of my own.']]] },
tasks: {
'N8-1': { title: 'Lab, part 1: reading a pattern', task: 'You turn <code>a(b|c)*</code> into a tree, and for <code>a(b</code> there’s an error that says where.</p><p>Draw the tree for <code>ab|c</code> first. Who holds on more tightly? If your drawing’s right, you know which function calls which.</p><p>Write down the rules, one for each level, and for each function, where it has to stop.',
  hints: ['<code>show(parse(...))</code> prints a tree.', 'What does <code>cat</code> give back if there’s only one piece? And if there’s none?', 'In square brackets, read one thing, and then look whether a minus follows that isn’t the last one.'],
  done: ['5 of 5 for part 1.', 'I drew the tree for <code>a|b(c|)*?d</code>.'] },
'N8-2': { title: 'Lab, part 2: one road after another', task: 'The first engine tries one way, and goes back when it’s stuck. It remembers what was in the brackets, and can ask for it again.</p><p>Take <code>a*a</code> and “aaa”. The star takes all three, and then the last a has nothing left. So the star gives one back. Play that with your finger before you write it.',
  hints: ['Start with letters, <code>cat</code> and <code>alt</code>. What does the last piece of a <code>cat</code> get as its rest?', 'What does a group have to do before it calls the rest? And what if that one fails?', 'For a repetition, count the rounds. When may it stop, and when may it go on?'],
  done: ['6 of 6 for part 2.', 'I counted the comparisons for <code>a?a?aa</code> on “aa” by hand, and my program agrees.'] },
'N8-3': { title: 'Lab, part 3: all of them at once', task: 'The second engine follows all the ways at the same time and goes through the text only once. What keeps the first one busy for years takes this one a millisecond.</p><p>Take <code>(a|ab)b</code> and “abb”. Write the list of all the places where you might be, and after each letter a new one. Do a second one where the order matters. Then the loop.',
  hints: ['Print the little program for a small pattern, and run it on paper before you write the loop.', 'Two targets of a split go on a pile. In which order, if the better one has to come off first?', 'If the match is right and a group is wrong: which two are sharing a notebook?', 'When exactly does a new beginning get added, and at which end of the list?'],
  done: ['5 of 5 for part 3.', 'I wrote out the lists for <code>a+?b?</code> on “aab”, letter by letter.'] },
'N8-4': { title: 'Lab, part 4: states, and grep', task: 'Remember which list turns into which. Then the options, the files and the colored output, and you’ve got a tool.</p><p>Before you start, print how many <i>different</i> lists turn up for a pattern in a long text. Usually it’s fewer than ten. That’s why it pays.',
  hints: ['When are two states the same? Choose a form of the set that can be a key in a dictionary.', 'A <code>$</code> can only be decided at the end. What has to stay in the set until then?', 'If you empty the store, the state that you’re in has to go back in. And the step that you were just about to store?', 'Which part of grep only needs yes or no?'],
  done: ['6 of 6 for part 4.', 'My <code>grep -c</code> agrees with the real <code>grep -c -E</code> on a real file, for three patterns.'] },
'N8-5': { title: 'With a pencil', task: 'Twelve questions about order, little programs, and how things grow. Write the program with numbered lines before you count anything.</p><p>To begin with: <code>a|ab</code> on “ab”. The left one goes first, so it only finds the a. That’s the rule in this lab.',
  hints: ['For “how many”, do it for 1, 2 and 3 first and look for the rule.'],
  done: ['I got all 12 in the end, and wrote a line about each one that I had wrong.'] },
'N8-6': { title: 'Patterns from strangers', task: 'Your web shop lets customers filter their orders with regular expressions that they type in themselves. The patterns run on your server. Write a page on how you keep that safe, before there’s any code.</p><p>Try <code>(a+)+b</code> with 25 a’s in Python, and time it. Then with 26. Now you know what your page is about.',
  hints: ['What can a customer choose: the pattern, the text, or both?', 'Pattern times text is a promise. Is it always small enough?'],
  done: ['I wrote it before any code, and marked it afterwards.'] }
}
});
}

{
const o = OLD('N5');
BOOK('N5', {
why: `When you open a web page, some program on the other side gets a few lines of text from your browser and sends a few back. In this project you write that program. There’s no library in it, only bytes that come in and bytes that go out, and one evening your own browser will show you a page that your own code has sent. It’s a great moment. Then it gets interesting, because a server is open to everybody. Somebody will ask for a file that he shouldn’t have. Somebody will send you half a question and then say nothing for an hour. Somebody will send you a request that two programs understand in two different ways, and use it to read other people’s mail. The order follows CodeCrafters’ “Build your own HTTP server”, and the rules come from the real standards, RFC 9110 and 9112.`,
order: '1 2 3 4 5 N5-1 6 7 8 9 10 11 N5-2 12 13 N5-3 14 15 N5-4 16 17 N5-5 18 N5-6 v',
lesson: `
<h3>1. They only talk</h3>
<p>Here’s a whole conversation. The browser says:</p>
${o.pre[0]}
<p>And the server says:</p>
${o.pre[1]}
<p>That’s it. It’s text, and you could type it by hand. What the browser sends is called the <b>request</b>, and what comes back is the <b>response</b>. Both look the same way. The first line says what it’s about. Then there are some fields, each with a name, a colon and a value. Then an empty line. And then, if there is one, the body.</p>
<p>If you’d like to listen in, <code>curl -v http://example.com</code> shows you everything. Lines with <code>&gt;</code> went out, and lines with <code>&lt;</code> came back.</p>
<p>The thing that you write into and read from is called a <b>socket</b>. It’s like the pipe in the shell, only that it goes both ways, and the other end may be in Australia.</p>

<h3>2. Keep the wire out of it</h3>
<p>One thought before you start, and it’ll save you weeks. Many mistakes in a server only happen when something arrives at a bad moment. Those are terribly hard to repeat. So let as little of your code as possible know that there’s a network.</p>
${o.tab[0]}
<p>The first two are ordinary objects. Bytes go in, something comes out. A test can feed them one letter at a time and gets the same result every single time. Only the third one has a socket in its hands, and by then there’s hardly anything left that could be wrong. You did that with the bills in <code>remindme</code>: first decide, then do.</p>
${box('A client may take at most 30 seconds for a request. Where does that rule belong?', 'In the third one, since only he has a clock. But let the test hand in the time as a number, or you’ll be waiting 30 seconds for each test.')}

<h3>3. Half a word</h3>
<p>The browser sends its request in one piece. Your program reads once. Have you got the whole request? At home, on your own machine, practically always. And then you put it on a real network, and now and then it stops in the middle of <code>Content-Le</code>.</p>
<p>The wire carries bytes, one after the other, and that’s all it knows. It’s got no idea that something begins here and ends there. So you might get half a request. Or one and a half. Or three at once.</p>
${run('The same bytes, cut in three ways. Is the result the same?', `
class Reader:
    def __init__(self):
        self.buf = b''
    def feed(self, data):
        self.buf += data
    def next(self):
        end = self.buf.find(b'\\r\\n\\r\\n')
        if end < 0:
            return None
        head = self.buf[:end]
        self.buf = self.buf[end + 4:]
        return head.split(b'\\r\\n')[0]

data = (b'GET /a HTTP/1.1\\r\\n\\r\\n'
        b'GET /b HTTP/1.1\\r\\n\\r\\n')
for size in (1, 7, 100):
    r, got = Reader(), []
    for i in range(0, len(data), size):
        r.feed(data[i:i + size])
        while (q := r.next()):
            got.append(q.decode())
    print(size, got)
`)}
<p>So keep what you can’t use yet. New bytes go to the end, and then you look whether there’s something complete at the front. (<code>\\r\\n</code> is how a line ends in HTTP. It’s two characters, and the empty line is that twice.)</p>
<p>Look at the <code>while</code>. With an <code>if</code> there, the second request would lie in your buffer until something else comes along. And the best test for the whole thing is one sentence long: however I cut the bytes, the result is the same.</p>

<h3>4. Where does it end?</h3>
<p>If somebody sends you a form or a file, there’s a body after the empty line. How long is it? The head has to tell you, and there are two ways to say it.</p>
<p><code>Content-Length: 500</code>. Then there are exactly 500 bytes. Or the sender doesn’t know yet, and says <code>Transfer-Encoding: chunked</code>. Then it comes in pieces, each with its length in front, in hex, and a zero means that’s all:</p>
${o.pre[3]}
<p>And what if somebody says both? They might contradict each other. Well, who’d do that?</p>

<h3>5. One letter of somebody else’s</h3>
<p>Somebody who wants to break in, that’s who. In front of most servers there’s another program, a <b>proxy</b>, and it passes on the requests of all the customers over the same wire. Now somebody sends this: Content-Length is 6, and also chunked, and the six bytes of the body are <code>0\\r\\n\\r\\nG</code>.</p>
<p>The proxy goes by the length. Six bytes, fine, passed on. Your server goes by the pieces. The zero says it’s over, after five bytes. The G stays in your buffer. And now the next request comes along that wire, from some other customer. He sends <code>POST /</code>. Your server puts it behind what it has, and reads <code>GPOST /</code>.</p>
<p>One letter. With more than one he can write the beginning of a stranger’s request. It’s called <b>request smuggling</b>, and all it took was two programs that didn’t agree on where a message ends.</p>
<p>So be strict. Both at once: refuse, with a 400. A length that isn’t plainly a number: refuse. And what’s plainly a number?</p>
${o.pre[4]}
<p>Python’s being nice. It takes <code>+3</code>, and <code>1_0</code>, and a three in Arabic. The program in front of you may read those differently, and there’s your gap. So look at the exact form first, and only then call <code>int</code>.</p>
<p>And after an error like that, hang up. You don’t know where the next request begins, and whatever you’d read from now on might be a part of the bad one.</p>

<h3>6. Did it work?</h3>
<p>The first word of a request is the method. <code>GET</code> fetches something, <code>PUT</code> puts something at an address, <code>DELETE</code> takes it away, and <code>POST</code> hands over something that’s to be worked on, such as an order.</p>
<p>Now the wire breaks, just before the answer comes. Did it work? The client can’t know. Can it simply send the thing again? With a GET, sure. With an order, you’d get two pairs of shoes.</p>
${o.tab[1]}
<p><b>Safe</b> means that nobody’s asking for a change. <b>Idempotent</b> is an ugly word for a nice thing: doing it twice is the same as doing it once. If I say “set the lamp to on” three times, it’s on. If I say “press the switch” three times, who knows.</p>
<p>These are promises, and it’s <i>your</i> code that has to keep them. Somebody once had a page where you deleted things with an ordinary link. Then a search engine came by, and followed all the links, as search engines do.</p>
${box('“Add 1 to the counter” and “set the counter to 7”. Which one’s idempotent, and which method goes with it?', 'Setting it, so PUT. Adding isn’t, so POST. If you can say “it should be like this” and not “do this”, then repeating it does no harm.')}

<h3>7. Two dots</h3>
<p>The browser wants <code>/pictures/lamp.png</code>, and you’ve got a folder with your site in it. Stick the two together, open the file, send it. Then somebody asks for <code>/../../etc/passwd</code>.</p>
<p>So you refuse anything with two dots in it. Then he writes <code>%2e%2e</code>. In an address, a percent sign and two hex digits stand for a byte, and 2e is the dot. If you check first and translate afterwards, he’s in.</p>
${o.pre[5]}
<p>The order’s what matters. Cut off everything from the question mark on. Translate, <i>once</i>. Then look at each part between the slashes. Then let the system follow all the links, and check that you’re still inside your folder. And look closely at that last check, where a slash gets added. Without it, <code>/srv/www2</code> would count as being in <code>/srv/www</code>, because it starts with the same letters.</p>
${box('Why only once? What’s <code>%252e</code>?', '%25 is the percent sign itself. So after one round it’s <code>%2e</code>, a strange but harmless name. After a second round it’d be a dot, and your check has already been.')}

<h3>8. Has anything changed?</h3>
<p>Your browser still has yesterday’s picture. Does it need to get it again? It asks: “I’ve got the one with this mark. Is that still it?”</p>
<p>The mark’s called an <b>ETag</b>, and it’s a name made from the contents. You must be getting used to those. You send it along with the picture, the browser sends it back the next time as <code>If-None-Match</code>, and if it still fits you say 304, “not modified”, and nothing else. Two megabytes have turned into a few lines.</p>
<p>And the same mark can save somebody’s afternoon. Ana and Ben open the same page and both change it. Ana saves. Ben saves. Ana’s work is gone, and nobody’s told her.</p>
${o.pre[6]}
<p>This time they both said <code>If-Match</code>: only if it’s still the one that I’ve seen. Ana’s fine. Then it has a new mark, and Ben gets a 412 and can have a look at what’s changed.</p>

<h3>9. The same page, shorter</h3>
<p>If the browser says <code>Accept-Encoding: gzip</code>, it can unpack things. So send text compressed, and it’s a few times shorter. There are four small things that get forgotten, and I’d like you to have seen them once.</p>
<p><code>gzip;q=0</code> means <i>not</i> gzip. Short texts get longer, as you know from Git: 20 bytes turned into 40. The compressed one is a different content, so it needs a different mark. And between you and the browser there may be somebody who keeps answers for others. He has to know that this one depends on who’s asking, and you tell him with <code>Vary: Accept-Encoding</code>. Otherwise somebody gets a page full of garbage.</p>

<h3>10. Only the rest, please</h3>
<p>A download breaks off after 1,000 of 5,000 bytes. The browser doesn’t want to start over. So it asks for <code>bytes=1000-</code>, and you say 206, “partial content”.</p>
${o.pre[7]}
<p>Both ends count. 2 to 5 is four bytes, and that’s the fence from S1 for the third or fourth time. <code>-3</code> means the last three.</p>
<p>And if the file’s been replaced in the meantime? Then the browser would glue the new end onto the old beginning. So it sends the mark along, and if it doesn’t fit any more, you send the whole new file with a plain 200. It’s always allowed to send the whole thing. When in doubt, do that.</p>

<h3>11. First things first</h3>
<p>Your function for files now has a lot to look at. The method, the path, the two conditions, gzip, the range. In which order? If you just add one after the other as you read about them, you’ll get odd answers for odd combinations, and the checker has all of those.</p>
<p>Here’s how to think about it. First, what would the answer be if nobody had set any conditions? If that’s an error, like 404, send that, and you’re done. Only then look at <code>If-Match</code>, then at <code>If-None-Match</code>, and last at the range. So if somebody asks “has this changed?” about a file that’s been deleted, he gets a 404 and not a 304.</p>
<p>And when somebody saves a page with PUT, don’t write into the old file. Whoever’s reading it at that moment gets half of each. Write a new one, and rename it. You knew that.</p>

<h3>12. Don’t hang up</h3>
<p>Before the first byte of a request can go out, the two machines have to agree to talk, and that takes one trip there and back. For a page with fifty pictures you’d pay that fifty times. So the line stays open, unless somebody says <code>Connection: close</code>. I measured it, on one machine, where a trip takes next to nothing:</p>
${o.tab[2]}
<p>That only works if the browser knows where each answer ends. So every response has to say how long it is. And three kinds never have a body, whatever the fields say: the answer to a <code>HEAD</code>, and the numbers 204 and 304. If you send one there by mistake, the browser takes it for the beginning of the next answer. Then every picture is off by one. Looking for that takes an evening, and I hope you’ll remember this page when it happens.</p>
<p>Answers don’t have numbers on them. The first one belongs to the first question. So send them in order, even if the third one’s ready sooner.</p>
${box('The line breaks after you’ve sent five requests at once and got two answers. Which ones may you send again?', 'You don’t know which of the last three were done. The idempotent ones you can repeat. If there’s a POST among them, you’re stuck. So don’t send anything after a POST before you have its answer.')}

<h3>13. A line end from a stranger</h3>
<p>After logging in, you send people back to the page where they came from. Its address is in the request, and you write it into a field: <code>Location: /page</code>. What if there’s a line end in that address?</p>
${o.pre[8]}
<p>One value has turned into two fields, and the second one says that the user is an admin. It’s the shell and the bar in the variable, turned the other way round: something that’s only data got read as part of the language.</p>
<p>Where do you stop that? Not in every place where you write a field. You’ll forget one. Let there be only <i>one</i> function in the whole program that turns a response into bytes. Only that one writes line ends, and it refuses any value that has one in it.</p>

<h3>14. The silent one</h3>
<p>Now real connections. The simplest server takes one client, serves him, and takes the next. Then somebody connects and doesn’t say anything. Your program’s waiting for him. And behind him everybody else is waiting too. One person who says nothing has shut down your website.</p>
<p>So either everybody gets a thread of his own, or one thread keeps an eye on all of them and works where something’s just arrived. You know both from the last modules, and you can choose.</p>
<p>But whichever you take, set limits. Somebody sends one byte every five seconds. He’s never silent! If you start counting from zero after each byte, he can stay all day, and with a few hundred friends he fills up the whole place. The attack is called Slowloris, after a cute animal that moves very slowly. So count the time for the <i>whole</i> request and not the pause between two bytes.</p>
<p>And limit how many may be there at once. When it’s full, say so quickly, with a 503. And be sure to count people <i>out</i> again, on every possible way out of your code. If you forget one, the server runs beautifully for a week, and then it doesn’t let anyone in any more.</p>

<h3>15. Saying goodbye</h3>
<p>Somebody starts to send you 3 megabytes, and your limit’s one. You send a 413, “too large”, and hang up. What does he see?</p>
<p>“Connection lost.” Not your 413. He was still sending. Your system got bytes for a connection that wasn’t there any more, and answered with a hard “no”. And when his system gets that, it throws away whatever it had received and nobody had read yet, and that was your polite explanation. So he tries again.</p>
<p>The right way is to stop <i>talking</i>, and to go on <i>listening</i> for a moment, and throw away what comes. Only then hang up. It’s how you’d do it on the phone.</p>
<p>There’s also a way to ask first. A client can send only the head, with <code>Expect: 100-continue</code>, and wait for you to say “go on” or “too large”. You have to answer right away, though. If you wait for the body, and he’s waiting for your answer, you’re both going to wait for a long time.</p>

<h3>16. Not on the internet, please</h3>
<p>I compared the lab with the real standards. Two of its rules were wrong, and I’ve corrected them. Some differences are left, and each would be a nice exercise when everything else passes. A PUT could send back the new mark. An error could explain itself in the body. A method that nobody knows should get a 501. And there are no dates anywhere.</p>
<p>The checks are quite mean. There are 600 streams of random requests, cut at random places, a list of paths that try to escape, and clients that are slow, or silent, or disappear in the middle of a word. And then two come that weren’t written for this course, Python’s own client and curl.</p>
<p>Even so, don’t put this server on the internet. It doesn’t do encryption, it holds whole files in memory, and between checking a path and opening the file, somebody could swap a link. A real one has been attacked for twenty years by people with more imagination than I have. Show it on your own machine, and say that in the README. It’ll make a better impression than if you hadn’t known.</p>
${more(`${a('https://www.rfc-editor.org/rfc/rfc9112.html', 'RFC 9112')} has the bytes, and ${a('https://www.rfc-editor.org/rfc/rfc9110.html', 'RFC 9110')} what they mean. The chapter about methods is easier to read than you’d expect.`)}

<h3>17. Things to try</h3>
<p>Be a browser. Start your server, type <code>nc localhost 8000</code>, and write a GET by hand, with an empty line at the end. Then do it very, very slowly.</p>
<p>Open the network tools in your own browser, go to some site that you like, and look for a 304, a compressed file, and a redirect. They’re all there.</p>
<p>Take the time limit out of your server, and open 300 silent connections with a small program. When does it stop answering?</p>
<p>Say a Content-Length that’s one too large. What does the browser do? And one too small?</p>
<p>And a friend wants to log people out with a link, <code>GET /logout</code>. Tell him in five sentences what’s going to happen.</p>

<h3>18. Saying it out loud</h3>
${ask('What happens when I type an address into the browser and press Enter?', 'It takes the address apart into host and path. It looks up the host’s number with DNS, unless it still has it. It opens a TCP connection to port 443, and with TLS the two agree on a key. Then it sends a GET with the path and some fields. A proxy may be in the way and choose a server. The server finds the file or calculates the page, and sends a status, fields and the body. The browser reads the HTML, finds pictures, styles and scripts in it, and fetches those over the same connection. Then it draws.', 'Where could it get slow? Which of these steps are skipped the second time? (N9 does the DNS part.)')}
${ask('What does idempotent mean, and why do you care?', 'Doing something twice has the same effect as doing it once. I care because networks lose answers. Then the client doesn’t know whether it worked, and the only safe thing is to try again, and that’s only safe if it’s idempotent. GET, PUT and DELETE should be. For a POST, such as a payment, the client sends a key along, and the server remembers which ones it has done.', 'How long do you keep those keys? What if the two attempts arrive at the same moment?')}
${ask('How would you protect a server from slow clients?', 'With a limit for the time of a whole request, not for the pause between bytes. With a largest size for the head and the body. And with a limit for the number of connections, in total and for each address. Each connection should cost little, so that holding one open doesn’t block a thread. In practice I’d put a proxy like nginx in front that reads the whole request before it bothers my program.', 'What does your server do when it’s full? Why is refusing quickly better than letting people wait?')}`,
project: { name: 'tinyhttpd', goal: 'A web server from sockets that your own browser uses.', stages: [
 ['l2', 'hello, browser', `<p>A server waits for a connection, reads, and answers. Save this as <code>hello.py</code>, start it, and open <code>http://localhost:8000</code> in your browser.</p>${c(`import socket
s = socket.create_server(
    ('127.0.0.1', 8000))
while True:
    c, who = s.accept()
    print(c.recv(4000).decode('latin-1'))
    body = b'Hello from my own server'
    c.sendall(
        b'HTTP/1.1 200 OK\\r\\n'
        b'Content-Length: %d\\r\\n'
        b'Connection: close\\r\\n\\r\\n'
        % len(body) + body)
    c.close()`)}<p>Look at what your browser has to say. It sends a lot more than you’d think. How many requests come for a single page? And what’s it asking for the second time?</p>`, ['My browser shows the text.', 'I can explain every line of what it sent, or I’ve looked it up.']],
 ['N5-2', 'a page with a picture', '<p>Put in the reader and the files from the lab, and serve a folder with a page, a style sheet and a picture. Then try to get out of it. <code>curl --path-as-is http://localhost:8000/../secret.txt</code>, and then with <code>%2e%2e</code>. Be as nasty as you can think of, and turn each try into a test.</p>', ['The page appears with its picture.', 'Five tries to leave the folder are refused, and they’re tests now.']],
 ['N5-4', 'a crowd', '<p>How many requests can it do in a second, with 1, 10 and 100 clients at once? There are tools for that, <code>ab</code> and <code>wrk</code>, or write a small client with threads. Then open fifty connections that don’t say a word, and see whether your page still comes.</p><p>Only ever do this to your own server, on your own machine.</p>', ['I have a table with the three numbers.', 'The silent ones don’t stop the others.']],
 ['l17', 'the page about itself', '<p>Write the README as a web page too, serve it with your own server, and take a picture of it for GitHub. Say what it can’t do. HTTPS is at the top of that list.</p><p>And practice the question. “What happens when you type an address and press Enter?” You can now tell it as somebody who’s been on the other side.</p>', ['The README, the tests on GitHub, and one commit for each stage.', 'I answered the question out loud, with what I’ve seen in my own server.']]] },
tasks: {
'N5-1': { title: 'Lab, part 1: the reader', task: 'Bytes come in, in pieces of any size, and requests come out. If something can be understood in two ways, you refuse it.</p><p>Here’s the test that finds nearly everything. Take one complete request and feed it in, one letter at a time. Your reader has to say “not yet” each time, until the last one. Write that test before you write the reader. Start with requests that have no body.',
  hints: ['If there’s no <code>\\r\\n</code> in the first <code>max_head</code> + 2 bytes, what do you know?', 'For each number in there, write down the exact form before you call <code>int</code>.'],
  done: ['6 of 6 for part 1. (It runs in the browser.)', 'I drew the states, with an arrow for each way out of them, and also the errors.'] },
'N5-2': { title: 'Lab, part 2: the folder', task: 'A folder turns into a website. Everybody may read what’s in it, and nobody anything else.</p><p>At first only this: if the file’s there, 200, and if not, 404. Then write five nasty paths on paper, and make a test out of each before you go on. Then write down the order in which everything has to be looked at, and hang it up beside your screen.',
  hints: ['<code>os.path.realpath</code> follows links. Which two results do you compare?', 'If a condition does something else for one method than for another, make a small table.'],
  done: ['6 of 6 for part 2. (It runs in the browser.)', 'I have a list of the paths that were refused, and which step caught each of them.'] },
'N5-3': { title: 'Lab, part 3: the line', task: 'Several requests come along one line. You answer them in order, and you decide when to hang up.</p><p>Take two requests, cut the bytes into three pieces at odd places, and write down after which piece you can answer which. Then the code.',
  hints: ['One <code>receive</code> may have no request in it, or five. What kind of loop is that?', 'Build the whole response in one function. Which three cases leave out the body there?', 'For “go on”: what has to be true of the reader at that moment, and how do you make sure that you only say it once?'],
  done: ['7 of 7 for part 3. (It runs in the browser.)', 'I wrote out the bytes for two requests in one piece, a HEAD and then a GET, by hand.'] },
'N5-4': { title: 'Lab, part 4: everybody at once', task: 'Now real connections, and many of them. One’s slow, one says nothing, and one disappears in the middle. None of them may disturb the others.</p><p>Start with one client, and open your own page in the browser. Enjoy that for a minute. Then write a client that connects and keeps quiet, and see what your server does now.',
  hints: ['If everyone has a thread of his own: what may block, and for how long?', 'Work out the moment at which the time’s up, and get each waiting time from that.', 'Where in your code is somebody counted out? Is there any way past that line?', 'What does <code>shutdown(SHUT_WR)</code> tell the other side, and what can still come in?'],
  done: ['7 of 7 for part 4, and part 3 still passes.', 'I saw a page from my own server in a real browser, and its requests in the browser’s tools.'] },
'N5-5': { title: 'With a pencil', task: 'Twelve questions about bytes, ranges, and trips there and back. A line end has two bytes, and that’s what gets forgotten every time.</p><p>So to start with: <code>GET / HTTP/1.1</code> has 14 characters. With its line end it’s 16 bytes.',
  hints: ['For a range, both ends count.'],
  done: ['I got all 12 in the end, and wrote a line about each one that I had wrong.'] },
'N5-6': { title: 'Somebody in front', task: 'Your server becomes one of three, and in front of them stands a proxy that takes all the connections from the internet and spreads the requests. Suddenly two programs read each request. What changes? Write a page before anyone sets it up.</p><p>Draw them, and send one request through in your head. At each field, ask: who believes this, and who could have written it?',
  hints: ['Whose connection is it now?', 'Which decisions of your server were based on the address of the client?'],
  done: ['I wrote it before any setup, and marked it afterwards.'] }
}
});
}
}
