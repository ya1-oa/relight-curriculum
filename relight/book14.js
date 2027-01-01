// N3 and N4 as books (CP-0054). See book1.js. The measured numbers come from the older text.
{
const { run, runjs, more, a, ask, OLD, box, c, tab } = window.BOOKKIT;
{
const o = OLD('N3');
BOOK('N3', {
why: `There’s a program that you’ve been talking to since the first day of this course, and it’s the shell. In this project you write your own. It’ll start with a dozen lines that can run <code>ls</code>, and by the end you’ll do an hour of real work in it. People like to ask in interviews what happens between pressing Enter and seeing the output. Most candidates have read the answer somewhere. You’ll have built it, and you’ll also know the three ways in which it can hang. The order of the work comes from CodeCrafters’ “Build your own Shell”, and the system calls are explained after the first chapter of MIT’s book about its small operating system, xv6. You need Linux, a Mac, WSL or Termux for the second half, because a web page can’t start programs.`,
order: '1 2 3 N3-1 4 5 N3-2 6 7 8 9 N3-3 10 11 12 14 13 N3-4 15 16 N3-5 17 N3-6 v',
lesson: `
<h3>1. A bar in a variable</h3>
<p>Type this into a terminal. Before you press Enter the second time, decide what’s going to happen.</p>
${o.pre[0]}
<p>A bar connects two programs. So will it start <code>cat</code>? It doesn’t. It prints <code>a | cat</code>, as if the bar were any old letter.</p>
<p>To see why, you need to know that a shell does its work in steps, one after the other. It cuts the line into words and special signs. It works out which words belong to which program. Then it puts in the variables. Then it starts the programs, and then it waits for them.</p>
<p>The bar in our line comes out of the variable, and that’s step three. Looking for special signs was step one. The shell doesn’t go back and look again. So the bar arrived too late to mean anything.</p>
<p>That’s not an accident, by the way. Suppose that it did look again. Then a file with a bar in its name could start a program. All over the world, whenever some text that should only be <i>data</i> gets read as a <i>command</i>, somebody’s system gets broken into. It’ll come up again with databases, under the name of SQL injection. The cure’s the same, and it’s this order.</p>
${box('What does this do? <code>y="a &gt; f"; echo $y</code> Is there a file f afterwards?', 'It prints <code>a &gt; f</code>, and there’s no file. The sign came out of a variable, and by then it was too late.')}

<h3>2. Cutting a line into words</h3>
<p>The first step sounds easy. Cut at the blanks. And then there’s a file called <code>my notes.txt</code>, and you need a way to say “not this blank”. So there are quotes, and there are three kinds:</p>
${o.tab[0]}
<p>Now something that surprises nearly everyone. Quotes don’t begin a word, and they don’t end one. Only blanks and special signs do. So this is one single word:</p>
${o.pre[1]}
<p>How do you program that? Go through the line one character at a time, and always know where you are: outside, inside single quotes, or inside double ones. What a quote or a blank means depends on that. It’s a machine with three states, and you’ve drawn such things in F1b.</p>
${o.pre[2]}
<p>Look at the last line. Two quotes with nothing between them make an empty word, and it counts. The program has to tell “no word has started yet” from “a word has started, and there’s nothing in it so far”. That’s what the None is for.</p>

<h3>3. Remember the quotes</h3>
<p>There’s a trap in this that only bites you two steps later.</p>
<p>In <code>"$x"</code> the dollar has to be replaced by what’s in the variable. In <code>'$x'</code> it has to stay a dollar. But once you’ve cut the line into words and thrown the quotes away, both look the same: <code>$x</code>. In step three you’d have no way of knowing.</p>
<p>So in your shell a word isn’t simply a text. It’s a list of pieces, and every piece knows how it was quoted. <code>a'b'"$x"</code> has three of them. You’ll be glad of it on the next page but one.</p>
${box('How many words are these, and which? <code>one\\ two "three&nbsp;&nbsp;four"five</code>', 'Two. The first one is “one two”, because the backslash takes the meaning away from the blank. The second is “three&nbsp;&nbsp;fourfive”, with both blanks, because the closing quote doesn’t end a word.')}

<h3>4. The wrong file</h3>
<p>You’ve got a file called <code>my file</code>, and its name is in a variable. You’d like to delete it.</p>
${o.pre[3]}
<p>Without the quotes, the shell puts in the value and then cuts <i>again</i>, at the blanks in the value. <code>rm</code> gets two names, and if there happens to be a file called <code>file</code>, it’s gone now. With double quotes the value stays in one piece. That’s why people who’ve been burned once write <code>"$x"</code> everywhere, all their lives.</p>
<p>And what if there’s nothing in the variable? Without quotes, nothing at all is left, and the word disappears. With quotes, there’s one empty argument.</p>
${run('How many arguments does the program get each time?', `
def split(before, value, after):
    text = before + value + after
    return text.split()

print(split('', 'my file', ''))
print(split('a', '1 2 ', 'b'))
print(split('', '', ''))
# in double quotes there's no cutting:
print(['a' + '1 2 ' + 'b'])
`)}
${box('A script has this line: <code>if [ $name = admin ]</code>. What happens if name is empty?', 'It turns into <code>[ = admin ]</code>. The first word has disappeared, and the test complains about something that nobody wrote. With quotes it’s <code>[ "" = admin ]</code>, and that’s simply false.')}

<h3>5. Glued together</h3>
<p>The second line in that program is worth going through by hand, because your code will have to do it.</p>
<p>The word is <code>a$x'b'</code>, and x is “1 2 ”, with a blank at the end. The a is stuck to the front of the value. So the first word begins with a1. Then there’s a blank in the value, and that ends the word. Then comes a 2. Then another blank, and the 2 is finished too. And the b? It was glued to the variable, but the variable ended with a blank. So the b starts a word of its own. Three words: a1, 2, b.</p>
<p>How do you write that? Keep the word that you’re building, and go through the pieces. Ordinary text gets added to the word. A blank <i>from a value without quotes</i> ends it, if there’s one. A quoted piece starts a word, even when it’s empty. It’s not long once you’ve done this example with a pencil. Without the pencil, it can take a day.</p>

<h3>6. Two of you</h3>
<p>So now you have a list of words, and you want to start a program. On Unix it’s done in two steps, and the first one is rather strange. You make a copy of yourself.</p>
<p>The call is <code>fork</code>. Before it there’s one process, and after it there are two, with the same variables, standing at the same line. The original is called the parent, and the copy is the child. How does each know which one it is? <code>fork</code> gives back a number. The child gets a 0, and the parent gets the number of its child.</p>
<p>The second step is <code>exec</code>. It throws away the program that’s running in this process and puts another one in its place. If it works, it never comes back. There’s nothing left to come back to.</p>
${o.pre[6]}
<p>Put a finger of each hand on the first line. After it, one goes into the <code>if</code> and turns into <code>ls</code>. The other one jumps over it and stands still at <code>waitpid</code> until the first is finished. That’s all a shell does, a few thousand times a day.</p>
<p>And where does <code>/bin/ls</code> come from, when you’ve only typed ls? You know that. It goes through the folders in PATH.</p>
${box('A program calls fork twice in a row and doesn’t look at the results. How many are there?', 'Four. After the first there are two, and both of them run the second one. After three it’d be eight.')}

<h3>7. How did it go?</h3>
<p>A program leaves a number behind when it ends. 0 is fine, and you’ve had that in F1. But some of the numbers that you see don’t come from the program. They come from the shell:</p>
${o.tab[1]}
<p>127 is what you’ve seen most often in your life, without knowing its name. That’s the <code>exit(127)</code> that’s only reached if <code>exec</code> didn’t work. Look at the program on the last page again and you’ll find it.</p>
<p>A <b>signal</b> is a short message from the system to a process. Ctrl-C sends number 2, which means “stop, please”. So a program that you’ve stopped like that has the status 130.</p>

<h3>8. What the gap is for</h3>
<p>Nearly always, when somebody forks, he wants to exec right afterwards. So why are they two calls and not one?</p>
<p>Because of what you can do in between. The child is a process of its own already, and it’s still running <i>your</i> code. You can rearrange things for the program that’s about to take over, and the parent doesn’t notice any of it. For example, where its output goes.</p>
<p>You know the three streams, 0, 1 and 2. A process has a little table, with a line for each: “1 is the terminal”. <code>fork</code> copies the table. <code>exec</code> leaves it alone. So for <code>ls &gt; f</code>, you fork, and in the child you open f and let line 1 point to it. Then you exec. <code>ls</code> writes to number 1, as it’s always done, and has no idea.</p>
<p>The call is <code>dup2(a, b)</code>, and it says: from now on, b points to whatever a is pointing to <i>right now</i>.</p>
${o.pre[7]}
<p>There’s your old friend from F1, and this time you can see the table. In the second version, 2 gets connected to where 1 goes now, and that’s still the terminal.</p>

<h3>9. The one thing no program can do</h3>
<p>You’ve known since F1 why <code>cd</code> has to be built in. Now you can see it happen: the child changes its folder, ends, and the parent’s where it was.</p>
<p>But building something in makes a new problem. What about <code>pwd &gt; f</code>? If a child does it, you change the child’s table, and it’s all gone when the child is. If your shell does it itself, it changes its <i>own</i> table. And then it stays like that. From now on everything that your shell ever prints goes into f. You type, and nothing appears.</p>
<p>So before you change line 1, make a copy of it with <code>dup</code>. Then run the command. Then put the copy back. And do that also if the command fails. That’s the part that people forget, and they only find out when they’ve mistyped something.</p>
${box('How would you throw away a program’s complaints, and keep its output? Everything that goes into <code>/dev/null</code> disappears.', '<code>prog 2&gt;/dev/null</code>. And if both should go: <code>prog &gt;/dev/null 2&gt;&amp;1</code>, in this order.')}

<h3>10. Two programs and a tube</h3>
<p><code>ls | wc -l</code>. What the first one writes, the second one reads. Between them there’s a <b>pipe</b>, and it’s a small piece of memory in the operating system with two ends. What goes in at one end comes out at the other.</p>
<p><code>pipe()</code> gives you two numbers, one for each end. Then fork a child, connect its 1 to the end for writing, and exec <code>ls</code>. Fork another one, connect its 0 to the end for reading, and exec <code>wc</code>. In your shell, close both ends. Then wait for the two.</p>
<p>It’s five steps, and there are three mistakes in there waiting for you. Nearly everybody makes all three. I’ll tell you what they look like, so that you’ll recognize them when they come.</p>

<h3>11. It just hangs</h3>
<p>The first one: <code>ls | wc -l</code> doesn’t end. <code>ls</code> has long gone, and <code>wc</code> is sitting there. What’s it waiting for?</p>
<p>It’s waiting to be told that nothing more is coming. And it’s told that when the pipe is empty and <i>nobody has the writing end open any more</i>. So who still has it? You do. Your shell made the pipe, so it’s got both ends in its table, and if you didn’t close them, then you might still want to write something. <code>wc</code> is very polite, and it’ll wait for you until the end of the world.</p>
<p>The second one only shows up with long output. You start the first program, wait for it, and then start the second. With ten files it works. But a pipe only holds so much, 65,536 bytes on the Linux that I tried it on. So with a lot of output the first program fills up the pipe and has to wait until somebody reads. Who should read? The second program. Which hasn’t been started, since you’re waiting for the first.</p>
${run('The pipe holds 4 pieces, and the first program wants to write 6. What if the shell waits for it first?', `
def pipeline(pieces, room, together):
    pipe = got = written = 0
    for tick in range(50):
        moved = False
        if written < pieces and pipe < room:
            pipe += 1
            written += 1
            moved = True
        reader = together \\
            or written == pieces
        if reader and pipe:
            pipe -= 1
            got += 1
            moved = True
        if got == pieces:
            return 'done'
        if not moved:
            return f'stuck after {written}'

for pieces in (3, 6):
    print(pieces, 'pieces, one after',
          'the other:',
          pipeline(pieces, 4, False))
    print(pieces, 'pieces, together:',
          pipeline(pieces, 4, True))
`)}
<p>So start everybody first, and only then wait.</p>

<h3>12. When the reader leaves</h3>
<p>The third one is the opposite. It doesn’t stop. Try <code>yes</code> in a terminal. It prints y, forever. (Ctrl-C.) Now <code>yes | head -n 1</code>. One y, and it’s over. Who stopped it?</p>
<p><code>head</code> leaves after one line. Then <code>yes</code> writes again, and there’s nobody at the other end. So the system sends it a signal, SIGPIPE, which says that it’s talking to a wall, and that ends it. It has to work like that in your shell as well. And here Python gets in your way, as you’ll see in a moment.</p>
<p>A pipeline has the status of its last program, by the way. <code>false | true</code> gives 0. You remember the log that wasn’t there, and “0 errors”.</p>

<h3>13. And, or, and in the back</h3>
<p><code>make && ./game</code> only starts the game if it could be built. You know that from F1. But there’s one thing about it that’s different from every other language. In Python, “and” binds more strongly than “or”. In a shell they’re equal, and you simply go from left to right. So what does this print?</p>
${c(`true || echo a && echo b`)}
<p><code>true</code> says 0. <code>||</code> only goes on after a failure, so <code>echo a</code> is skipped, and the status is still 0. Then <code>&&</code> goes on, and it prints b. One variable with the last status, and you’re done.</p>
<p>With a <code>&</code> at the end, the shell doesn’t wait. For you that’s easy: fork, and don’t call <code>waitpid</code>. Well, there are two things. When a child ends, the system keeps its number and its status until the parent asks. Until then it’s a <b>zombie</b>, that’s really the word for it. So you have to ask at some point, and there’s a way to ask without waiting. And when you’re waiting for the program in front, wait for <i>that number</i>. A plain <code>wait()</code> comes back when anyone ends. If the one in the back is quicker, you’d think that the one in front was finished.</p>

<h3>14. Python is trying to help</h3>
<p>The lab’s in Python, which has functions for all of these calls. It also does a few things by itself that you didn’t ask for. There are four of them that matter.</p>
<p>It ignores that signal about the wall, and what’s ignored stays ignored after <code>exec</code>. So your <code>yes</code> doesn’t end quietly, it complains about a broken pipe. Put <code>signal.signal(signal.SIGPIPE, signal.SIG_DFL)</code> in the child, before exec.</p>
<p><code>print</code> doesn’t write right away. It collects some text first. If there’s something left in there when you fork, both of you have it, and both write it, and your greeting appears twice. Use <code>os.write</code>, or flush before you fork.</p>
<p><code>sys.exit</code> in a child would do all of your shell’s tidying up a second time. Leave a child with <code>os._exit</code>.</p>
<p>And it closes things for you at exec that you should have closed yourself. That hides the first mistake in the children. It doesn’t hide it in your shell.</p>
${box('The greeting appears twice, but only if the output goes into a file. On the terminal it’s fine. Why?', 'On a terminal Python writes after each line, so there’s nothing left over when you fork. Into a file it writes only when enough has been collected.')}

<h3>15. Ask the other shell</h3>
<p>How do you know that yours is right? You’ve got the perfect judge on your machine. The checks for the last two parts take a script, run it in your shell and in bash, in two folders that start out the same, and compare everything: what was printed, the status, and all the files. If you don’t believe a check, type the script into bash and see for yourself.</p>
<p>It works whenever there’s a program you can trust that does the same as yours. Your sort against Python’s. Your database against SQLite. You’ll do it like this in every project in this part, and it’s a lot less work than writing down hundreds of right answers.</p>
<p>After the lab your shell still can’t do a few things: loops, functions, <code>*.txt</code>, completing a name with Tab. And it doesn’t get Ctrl-C right. It should stop the program in front, and not the shell. You’ll plan that one on paper, and then you’ll build it.</p>

<h3>16. Look underneath</h3>
<p>If you’re on Linux, you can watch a real shell doing all of this:</p>
${c(`strace -f -e trace=process,pipe2,dup2,close \\
  bash -c "ls | wc -l"`)}
<p>Find the two forks (they’re called clone there), the pipe, and both of the execs. Count the closes. It’s like looking under the hood of a car that you’ve just put together yourself.</p>
<p>Make a zombie. Fork a child that ends right away, and let the parent sleep for half a minute. Look at it with <code>ps</code> from another terminal.</p>
<p>And when your shell works, take out the line that closes the writing end, on purpose. Say first which pipelines will still work and which won’t.</p>
<p>Here’s one for the evening. Why does <code>sudo echo x &gt; /etc/file</code> fail, although sudo’s allowed to do anything? Who opens the file?</p>

<h3>17. Saying it out loud</h3>
${ask('What happens when you type ls | wc -l and press Enter?', 'The shell reads the line, cuts it into words and operators, and sees two commands with a pipe between them. It makes the pipe. It forks twice. In the first child, descriptor 1 is connected to the writing end, in the second, 0 to the reading end, and both close the ends they don’t need. Then each calls exec with the file that was found through PATH. The shell closes its own copies of both ends and waits for both children. wc sees the end of its input when nobody has the writing end open any more, and the status of the pipeline is that of wc.', 'What if the shell forgets to close the writing end? What if it waits for ls before it starts wc?')}
${ask('Why are fork and exec two calls?', 'So that something can be done in between. The child still runs the shell’s code, so it can redirect its output, change its folder, close files, set limits, and the parent isn’t touched. Otherwise one call would need a parameter for everything one might ever want to change. Windows did it that way, and the call has ten parameters, one of which is a big structure.', 'Isn’t it wasteful to copy the whole process? (The memory is only copied when somebody writes to it. C1 builds that.)')}
${ask('What’s a zombie process, and is it a problem?', 'A process that has ended, and whose parent hasn’t asked for its status yet. It uses hardly any memory, only an entry in the process table. One is harmless. If a server makes one for each request and never collects them, the table fills up, and then nobody can start anything. The repair is in the parent: call waitpid. If the parent ends, its children are taken over by process 1, which collects them.', 'Can you kill a zombie? (No. It’s dead already.)')}`,
project: { name: 'minish', goal: 'A shell of your own that you can really work in for an hour.', stages: [
 ['l6', 'the smallest one that works', `<p>Open a new folder and type this in. It’s a shell.</p>${c(`import os
while True:
    try: line = input('minish> ')
    except EOFError: break
    words = line.split()
    if not words: continue
    pid = os.fork()
    if pid == 0:
        try: os.execvp(words[0], words)
        except OSError as e:
            print(words[0], e.strerror)
            os._exit(127)
    os.waitpid(pid, 0)`)}<p>Try <code>ls -l</code>. Then <code>cd ..</code>, and then <code>echo "a&nbsp;&nbsp;b"</code>. Two of the three don’t do what you’d like. Write down which, and why. You know all the reasons by now.</p>`, ['It starts programs, and a wrong name gives a message.', 'I can say why <code>cd ..</code> did nothing.']],
 ['l9', 'real words', '<p>Take out the <code>split</code>, and put in your own word cutter and your variables from the lab. Then let bash be the judge. Write twenty lines with quotes, blanks and variables into a file, run it through both shells, and compare the output with <code>diff</code>.</p>', ['The 20 lines give the same output in both.', 'I found a line that’s different and wrote down why.']],
 ['N3-4', 'an hour of work', '<p>Put in the rest: redirects, built-in commands, pipelines, jobs. And then use it. Do an hour of whatever you’d be doing anyway, in your own shell, and write down every moment in which you miss something.</p><p>Repair the three that hurt most. It’ll probably be the arrow keys (Python’s <code>readline</code> does that with two lines), and Ctrl-C, and a third one that I can’t guess.</p>', ['I worked in it for an hour, and I have the list.', 'Three things from the list are repaired, and each has a test.']],
 ['N3-6', 'show it', '<p>Build your plan for Ctrl-C. Then the README: a session of ten lines, a list of what it can’t do, and where you learned it. Let GitHub run the comparison with bash every time you push.</p><p>And practice the story. What happens between Enter and the first line of <code>ls | wc -l</code>? Three minutes, out loud, with nothing in front of you.</p>', ['The tests run on GitHub, and there’s one commit for each stage.', 'I told the story in three minutes.']]] },
tasks: {
'N3-1': { title: 'Lab, part 1: words', task: 'A line comes in, and words come out. <code>echo "a b" c</code> has three words, not four. The quotes hold things together and then they’re gone.</p><p>Take a pencil and go through <code>a\'b c\'d</code> one character at a time. At each one, say where you are. It ends up as one word, <code>ab cd</code>. And remember that you have to keep the pieces, and how each was quoted.',
  hints: ['When does a word begin, at its first letter or at its first quote? What about <code>\'\'</code>?', 'For a digit before a <code>&gt;</code>, ask whether a word has started already, and what comes next.'],
  done: ['4 of 4 for part 1. (This one runs in the browser.)', 'I wrote down the pieces of <code>a\'b c\'"d"\\\\ e</code>, and how each was quoted.'] },
'N3-2': { title: 'Lab, part 2: variables', task: 'Now <code>$name</code> turns into its value, and a value with blanks turns into several words, unless it’s in double quotes.</p><p>Try it in bash first: <code>x="a&nbsp;&nbsp;b"; echo $x; echo "$x"</code>. Two different outputs. Yours has to do the same. And do the example with a1, 2 and b once more without looking.',
  hints: ['Keep the word that you’re building, and a sign for “none has started”. What does a blank from a value do in each case?', 'A quoted piece starts a word, even if it’s empty.'],
  done: ['6 of 6 for part 2. (This one runs in the browser.)', 'I can explain without running it why <code>a$x\'b\'</code> gives three words.'] },
'N3-3': { title: 'Lab, part 3: starting things', task: 'Your shell starts real programs, sends their output into files, and knows <code>cd</code>. From here on you need your own machine.</p><p>Start with one program and nothing else. Fork, exec, wait. Does <code>ls</code> work? Then you’ve got a shell, and everything else gets added to it, one thing at a time: first <code>$?</code>, then <code>&gt;</code>, then the rest.</p><p>Before you write the redirects, make two lists. What has to happen in the child, and what in the shell?',
  hints: ['If one of the random scripts fails, take out lines until it’s as short as it gets. Then run it in bash.', 'Your own messages have to go to number 2, as it is at that moment.'],
  done: ['8 of 8 for part 3.', 'I made the table for <code>err 2&gt;&amp;1 1&gt;&amp;2 3&gt;f</code>, with one row for each step.'] },
'N3-4': { title: 'Lab, part 4: tubes, and, or, and in the back', task: '<code>a | b | c</code>. Three programs run at the same time, and each reads what the one before it writes. And with <code>&amp;</code> something runs in the back while you go on typing.</p><p>Do two programs and one pipe. If it hangs, don’t stare at the code. Draw it: three processes, and for each of them which ends it has open. Somebody’s got a writing end that he doesn’t need. Then carry it over to three programs.',
  hints: ['In a loop, take the reading end of the last pipe along to the next program.', 'On Linux you can look into <code>/proc/PID/fd</code> and see who has what open.', 'A job in the back may have an <code>&amp;&amp;</code> in it. What do you have to fork, if all of it is to run back there?', 'Keep the text of a job from the moment you read the line.'],
  done: ['7 of 7 for part 4, and part 3 still passes.', 'I drew the tables for <code>a | b | c</code>.'] },
'N3-5': { title: 'With a pencil', task: 'Eight questions about arguments, files and processes. You can try most of them in bash afterwards, and I’d like you to do it only afterwards.</p><p>A small one first. <code>x="1 2"; prog $x "$x"</code>. How many arguments? The first turns into two and the second stays one, so three.',
  hints: ['Draw the table with 0, 1 and 2 before you count anything.'],
  done: ['I got all 8 in the end, and wrote a line about each one that I had wrong.'] },
'N3-6': { title: 'Ctrl-C', task: 'While <code>sleep 100 | cat</code> is running in your shell, somebody presses Ctrl-C. Both programs should end, and your shell should go on. Write a page on how you’d do that, before you write any code. Then build it.</p><p>Try it in your shell as it is. Who died, and who’s still alive? Start your page with that.',
  hints: ['Why does your shell get the signal as well?', 'Read the manual pages for <code>setpgid</code> and <code>tcsetpgrp</code>.'],
  done: ['I wrote it before any code, and marked it afterwards.'] }
}
});
}

{
const o = OLD('N4');
BOOK('N4', {
why: `In F1 you found out that Git is a store where each thing’s name is made from its contents. Now you write one. Not something that’s a bit like Git. The real one will read what you’ve written, and it won’t know the difference. Your program will make a commit, and <code>git log</code> will show it. And at the end it’ll copy a whole project from GitHub onto your disk, and for that it has to speak the language that Git’s servers speak, take apart the packed bytes they send, and put the files together again from pieces. The order follows CodeCrafters’ “Build your own Git”, and the formats come from Git’s own documentation.`,
order: '1 2 N4-1 3 4 5 6 N4-2 7 8 9 N4-3 10 N4-4 11 12 N4-5 13 N4-6 v',
lesson: `
<h3>1. In goes a text, out comes a name</h3>
<p>Make an empty folder, run <code>git init</code> in it, and type this:</p>
${o.pre[0]}
<p>You gave it some bytes, and it gave you a name. Ask for them back, and the first few digits are enough:</p>
${o.pre[1]}
<p>That’s all. Everything else that Git does is built out of these two. Put something in and get a name. Give a name and get it back.</p>
<p>How does it get the name? It puts a few characters in front of your text, and hashes the whole thing with SHA-1. In front goes the kind of thing it is, which is “blob” for the contents of a file, then a blank, then the length, then a zero byte.</p>
${o.pre[2]}
<p>It’s the same name as above, and you worked it out yourself. Then the bytes are compressed and written into a file with that name. The first two digits become a folder, so that there aren’t a hundred thousand files in one place.</p>
<p>And did you see that 19 bytes turned into 27 when they were “compressed”? That’s entropy for you. There’s nothing in there that repeats.</p>

<h3>2. Half a file</h3>
<p>It hashes first and compresses afterwards. Why not the other way round? Two versions of the compressor may make different bytes out of the same text. Then the same file would have two names, and the whole idea falls apart.</p>
<p>Names made from contents are a joy to work with. Nothing’s ever stored twice. If a bit flips on the disk, the name doesn’t fit any more, and you notice. And nothing ever gets overwritten, because something else has another name.</p>
<p>There’s just one way to spoil it. You’re in the middle of writing an object, and the computer dies. Now there’s half a file lying there, with its final name. The next time, your program sees that the name exists, says “oh, I’ve got that already”, and goes on. It’ll be broken forever.</p>
<p>So write it under some other name first, and rename it when it’s complete. Renaming happens in one step. Either it’s all there or there’s nothing. Make a habit of it. You’ve done it in <code>fetchmany</code>, and you’ll do it in every database from here on.</p>
${box('The other name has to be on the same disk as the final one. Why?', 'Because only there does renaming just change a name. From one disk to another everything has to be copied, and a copy can stop in the middle.')}

<h3>3. Where are the file names?</h3>
<p>A blob is only contents. It doesn’t know what it’s called. The names are in the second kind of object, the <b>tree</b>, and that’s a folder written down as a list. Look at one of your own projects:</p>
${o.pre[3]}
<p>(I’ve made up the names and shortened them.) Each line has what kind it is, a name, and the hash of a blob, or of another tree if it’s a folder. 100644 is an ordinary file, 100755 is one that can be run.</p>
<p>In the file itself it’s a bit tighter. The mode, a blank, the name, a zero byte, and then the hash, but not as forty letters. It’s the twenty raw bytes. Then comes the next one, right behind it.</p>
<p>How do you read that? Cut it at the zero bytes, you’d think. Try it, and it’ll work nine times out of ten. The tenth time, one of those raw hashes has a zero byte <i>in</i> it. So you have to walk. Go to the next zero, and now you have the mode and the name. Then take exactly twenty. Then you’re at the next one. When you take bytes apart, always know how many you want.</p>

<h3>4. a comes after a.b</h3>
<p>The lines have to be in order, or the same folder could have several names. Sorted by their bytes. And there’s a catch that has cost a lot of people a lot of time.</p>
${o.pre[4]}
<p>A folder gets sorted as if there were a slash behind its name. In ASCII, the minus is 45, the dot 46, the slash 47 and the zero 48. So <code>a/</code> comes after <code>a.b</code> and before <code>a0</code>.</p>
<p>If you sort in the ordinary way everything seems fine, for weeks. Until there’s a folder <code>src</code> beside a file <code>src.txt</code>, and suddenly your tree has a different name from Git’s, and nothing matches. I mention it here because you’d never guess it.</p>
<p>What does Git know about a file? What’s in it, its name, whether it can be run, and whether it’s a symbolic link. That’s all. It doesn’t know when it was changed or who owns it. And it can’t keep an empty folder, because there’d be nothing in the list.</p>
${box('You change one letter in <code>src/lib/x.py</code>. Which objects are new?', 'The blob, the tree of lib, the tree of src and the outermost one, since each of them has the name of the one below in it. And the commit. Everything else is used again.')}

<h3>5. And then one small file moves</h3>
<p>A commit is plain text:</p>
${o.pre[5]}
<p>One tree, which is everything as it was at that moment. The commit before it. Who, when, and the message. There’s nothing in it about what has changed. When Git shows you a difference, it compares two trees, right then, while you’re looking.</p>
<p>So these three never change. And a branch is a little file with a hash in it. Your whole <code>commit</code> command is: write the blobs and the trees that are new, write one commit, and then write forty digits into that little file. In F1 you read about that. Here you’ll do it, and afterwards <code>git log</code> will show your commit as if nothing were special about it.</p>
<p>To show the history, start at one commit and follow the parents. With merges there’s more than one way to the same commit, so remember where you’ve been.</p>
${o.pre[6]}
<p>Fifty-five commits, and a quarter of a million ways to walk through them. If you forget the set <code>seen</code>, it works perfectly on your own small project, and then somebody tries it on a real one.</p>

<h3>6. A file name from a stranger</h3>
<p>Now the other direction, from the store back to your disk. It’s called checkout. You go through the tree and write the files. Harmless?</p>
<p>Somebody else has chosen those names. What if one of them is <code>../../.bashrc</code>? Your program goes up two folders and replaces a file in your home folder, and whatever’s in there runs the next time you open a terminal. Or the name’s <code>.git</code>, with a file called <code>config</code> in it. Git’s settings can name programs that it should run. Or <code>.GiT</code>, on a Mac, where that’s the same folder. Or there’s a link called s that leads somewhere else, and then a folder s with files in it, and you write right through the link.</p>
<p>Git itself has had to be repaired because of names like these. So look at every name in the <i>whole</i> tree before you write the first file. Don’t check each one just before you write it, or half of it is on your disk already when you find the bad one.</p>
<p>And what about the hash? It’s correct! It says that this is exactly what the author wrote. Whether he means well isn’t something a hash can tell you.</p>
${box('Which of these would you refuse as the name of one entry: a, .., a/b, an empty one, .gitignore?', 'The two dots, the one with the slash, and the empty one. An entry names one thing in one folder. <code>.gitignore</code> is fine, so compare with .git exactly, and not just with how it begins.')}

<h3>7. Fifty versions of one file</h3>
<p>I took a file of 89 KB and changed one line in it, fifty times, with a commit each time. That made 150 objects and 2.48 megabytes, since each version’s stored in full. Then I ran <code>git gc</code>, which tidies up, and it was 0.12. A twentieth.</p>
<p>What did it do? It put them all into one file, a <b>pack</b>, where most of them are only written down as differences from another. And a pack is also what a server sends you. So if you want to copy a project, you have to be able to read one.</p>
${o.tab[0]}
<p>Most objects are small, so it’d be a waste to spend eight bytes on the size of each. The size takes as many bytes as it needs. The top bit of each byte says whether another one’s coming. In the first byte, three bits are left for the kind and four for the lowest part of the size. Each further byte has seven more.</p>
${run('A blob (kind 3) with 11 bytes needs one byte for this. How many does one with 100,000 need?', `
def head(kind, size):
    first = kind << 4 | size & 15
    size >>= 4
    out = []
    while size:
        out.append(first | 128)
        first = size & 127
        size >>= 7
    return bytes(out + [first])

def read(data):
    b = data[0]
    kind, size = b >> 4 & 7, b & 15
    shift, i = 4, 1
    while b & 128:
        b = data[i]
        i += 1
        size |= (b & 127) << shift
        shift += 7
    return kind, size, i

for n in (11, 15, 16, 100_000):
    h = head(3, n)
    print(n, h.hex(' '), read(h))
`)}

<h3>8. Where does it end?</h3>
<p>The size that you’ve just read is the size <i>after</i> unpacking. How many packed bytes there are isn’t written anywhere. Only the unpacker notices when it’s done. In Python, <code>zlib.decompressobj</code> does it, and whatever you gave it too much of is in <code>unused_data</code>.</p>
<p>There’s a trap here, and it’s from F3. That <code>unused_data</code> is a copy. If you hand it all the rest of the pack each time, then for every object, all the rest gets copied. With 6,000 objects in 3 MB, it took 0.83 seconds on my machine. Then I handed over small pieces, and it took 0.012.</p>
<p>It looked like one step. It was a loop in disguise, hiding in an argument.</p>

<h3>9. A recipe</h3>
<p>How do you write down “like that one, but with a different line seven”? As a recipe. Take the first twelve bytes of the old one. Then these four new ones. Then the rest of the old one.</p>
${o.pre[8]}
<p>That’s called a <b>delta</b>, and there are only two steps in the whole language: copy a stretch from the old one, or insert something new. For our 89 KB with one line changed, three steps are enough.</p>
<p>In the pack they’re bytes, of course. First come two sizes, what the old one should have and what the new one will have, so that you can check both. Then the steps. If the top bit is 0 it’s an insert, and the rest of the byte is how many. If it’s 1 it’s a copy, and the other seven bits say which of the numbers that follow are really there. Any that would be 0 is left out.</p>
<p>And which one’s “the old one”? Either its name is there, twenty bytes. Or it says “so many bytes back from here”, which is shorter. That distance has a number format of its own, and it’s where everybody gets stuck. The high bits come first, and for each further byte you add 1. Why on earth? Without the 1, five could be written as <code>05</code> and also as <code>80 05</code>, and that’d be a waste. With it, the two-byte numbers begin exactly where the one-byte numbers stop, at 128.</p>
${box('So which number is <code>80 00</code>?', 'The first byte gives 0 and says there’s more. Then (0 + 1) · 128 + 0 = 128, the smallest one with two bytes, right after 127.')}
<p>One more thing. The old one may be a delta itself. And it may come later in the pack. So you can’t do it all in one go. Keep a list of who’s waiting for whom, and each time one gets finished, see who was waiting for it.</p>

<h3>10. Talking to a server</h3>
<p>Now you can copy a project. It takes two questions. You can watch the real Git asking them, with <code>GIT_TRACE_PACKET=1 git clone</code> and an address.</p>
<p>Both sides cut what they say into packets. Each one starts with its length, as four hex digits, and those four count too. So <code>0009done</code> and a line end is a packet with five characters in it. And <code>0000</code> means “that’s it for now”.</p>
<p>The first question is “what have you got?”, and the server lists its branches, each with a name and a hash. The second is “I want this one, and this one. Done.” The server says NAK, which sounds unfriendly and only means “we’ve nothing in common yet”. And then comes a pack.</p>
<p>You only ask for the newest commits. The server goes back from there and sends whatever belongs to them. Then you unpack it, write the little files for the branches, and check out the tree, looking at all the names first.</p>
<p>And next week, when you only want what’s new? Then you also say what you’ve got. One hash is enough for that, because behind a commit is its whole history, and a hash can’t stand for two different ones.</p>
${box('What are the four digits in front of a packet with “want ”, forty digits and a line end?', '5 + 40 + 1 is 46, and 4 for the digits themselves, so 50. In hex that’s 0032.')}
${more(`${a('https://git-scm.com/book/en/v2/Git-Internals-Git-Objects', 'The Git book on its own insides')}, and Git’s description of ${a('https://git-scm.com/docs/gitformat-pack', 'the pack format')}.`)}

<h3>11. Let Git be the judge</h3>
<p>The first three parts of the lab are compared with a second program that makes folders, histories and packs at random. In the last part, Git itself decides. The checker starts a server on your machine, lets you copy something from it, and then runs <code>git fsck</code> on your copy, a command that looks for anything that’s wrong in a repository. If it says nothing, you’ve done it.</p>
<p>So you know that Git accepts what you write. You don’t know what happens when two programs want to move the same branch at the same moment. The real one makes a lock file for that, and yours doesn’t.</p>
<p>Three things are missing altogether. There’s the index, the list behind <code>git add</code>. There’s pushing, which is copying in the other direction, plus the question of who’s allowed to. And there’s <i>finding</i> the recipes. You can read them. Writing them is a good deal harder, and it’s the last exercise.</p>

<h3>12. Look around in your own</h3>
<p>Take any project of yours and follow the names by hand, with <code>git cat-file -p</code>. From HEAD to the tree, to a folder, to a file. It’s three or four steps, and then you’re looking at your own code from the other side.</p>
<p>Then make a <i>copy</i> of a repository, and damage one byte in one of its objects. What does <code>git fsck</code> say? What does yours say?</p>
<p>Count with <code>git count-objects -v</code> before and after <code>git gc</code>, in a project with a long history.</p>
<p>And put in a photo, change one single pixel, and commit it again. How much space do the two versions need after tidying up? Try it with a text as well. If you can explain the difference, you’ll also know why people get angry when somebody commits a video.</p>

<h3>13. Saying it out loud</h3>
${ask('How does Git store data?', 'As objects, and the name of each is a hash of its contents. A blob holds the contents of a file, a tree lists names with the hashes of blobs and other trees, and a commit has one tree, its parents, an author and a message. A branch is a file with the hash of a commit in it. Unchanged files are shared between commits because they have the same hash. First each object is a compressed file of its own, and later they’re put into packs, where many are stored as differences.', 'So does Git store differences or whole files? (Both answers are right. In the model it’s whole states, and on disk, packs use differences to save space.)')}
${ask('What’s the difference between merge and rebase, in terms of objects?', 'A merge makes one new commit with two parents. The old commits stay as they are. A rebase makes a new commit for each of mine, with the same change and a different parent. So they have different hashes, and the old ones are left without a name. That’s why I don’t rebase commits that somebody else has built on.', 'What happens if somebody did it anyway, and you pull?')}
${ask('Why is it useful to name data by its hash, also outside of Git?', 'You get three things for free. The same thing’s stored once. You can check what you’ve received, without trusting whoever sent it. And something with a name like that can be cached forever, since it can’t change. Package managers, container images and backup programs all do it. What you need in addition is some small, changeable thing that says which one is the current one.', 'What if two different contents have the same hash? (For SHA-1 somebody has made such a pair on purpose, in 2017. So new systems use SHA-256.)')}`,
project: { name: 'tinygit', goal: 'A program that writes history which the real Git can read.', stages: [
 ['l2', 'Git agrees with you', `<p>Check one by hand first:</p>${run('The header is “blob 6” and a zero byte. Is it the same name as below?', `
import hashlib
data = b'hello\\n'
head = b'blob %d' % len(data) + bytes(1)
print(hashlib.sha1(head + data)
      .hexdigest())
print('git says:')
print('ce013625030ba8dba906'
      'f756967f9e9ca394464a')
`)}<p>On your machine, <code>echo hello | git hash-object --stdin</code> says the same. Now write <code>tinygit hash FILE</code>, and try it on twenty files against Git. Take an empty one, and a picture.</p>`, ['All 20 names are the same as Git’s.']],
 ['N4-2', 'your first commit', '<p>Take the first two parts of the lab and make three commands out of them: <code>init</code>, <code>commit</code> and <code>log</code>. Then go into a folder that your program has made and call the real Git. <code>git fsck</code>, <code>git log</code>, <code>git checkout</code>.</p><p>Always do this in a new, empty folder, and never in a repository that you still need.</p>', ['<code>git fsck</code> finds nothing wrong.', '<code>git log</code> shows my commits, in the right order.']],
 ['N4-4', 'copy something real', '<p>Take a small public project, one of your own for instance, and copy it with your program. Then copy it with Git as well, and compare the two folders. How many objects came? How many of them were recipes? How many bytes?</p>', ['A <code>diff</code> between the two folders shows nothing.', 'I have a small table with the numbers.']],
 ['l12', 'written by itself', '<p>And now the nicest part. Make the repository of tinygit <i>with tinygit</i>. Its first commits come out of your own program. Then push it with the real Git, since yours can’t, and there they are, on GitHub.</p><p>In the README, draw the kinds of objects, say what’s missing, and mention in the first line who made these commits. People will go and look.</p>', ['The first commits on GitHub were written by my own program.', 'I explained out loud why Git stores whole files, and what a pack does about it.']]] },
tasks: {
'N4-1': { title: 'Lab, part 1: objects', task: 'You write objects so that the real Git can read them, and you read the ones that it has written.</p><p>Have a look at one first. In any repository, <code>git cat-file -p HEAD</code>. Then write the function that puts the header in front and works out the name, and compare it with <code>git hash-object</code>. When that’s right, the others follow.',
  hints: ['To see a real object from the inside: <code>python3 -c "import zlib,sys; print(zlib.decompress(open(sys.argv[1],\'rb\').read()))" FILE</code>', 'Three different things can be wrong with a file that you read. Each one needs its own test.', 'Sort a tree by a key, and let the key be different for folders.'],
  done: ['6 of 6 for part 1. (It runs in the browser.)', 'I wrote down the bytes of a tree with a single file <code>a</code>, before they’re hashed.'] },
'N4-2': { title: 'Lab, part 2: commit, log, checkout', task: 'Store a whole folder, go back through the history, and bring an old state back onto the disk. Those are three commands that you use every day.</p><p>Make a folder with two files and draw the three objects that come out of it. Then write the function that stores a folder, files first.</p><p>For checkout, go through the tree twice. Once to look at all the names, and once to write.',
  hints: ['What should <code>save</code> give back for a folder with nothing in it that can be stored? Decide that first.', '<code>os.path.isdir</code> follows links. So what do you have to ask before it?', 'When may a commit be printed? When all of its children have been. That’s the order with the clothes, from F4.'],
  done: ['8 of 8 for part 2. (It runs in the browser.)', 'I made a list of the names that my checkout refuses, and what each could have done.'] },
'N4-3': { title: 'Lab, part 3: taking a pack apart', task: 'A server doesn’t send you files. It sends “take 12 bytes from the old one, and then these 4 new ones”. Take such a pack apart, until all the objects are lying on the table.</p><p>Read packs without any recipes first, and check that you end up exactly at the checksum. If you’re off by one byte anywhere, you’ll notice it there. Then write out one short recipe on paper, byte by byte, and only then the code for it.',
  hints: ['Write one small function that gives you the next byte, and raises an error at the end. Everything else can use it.', 'Somebody who’s waiting may know the old one by its place or by its name. When an object is finished, it has to answer to both.', 'A list of what’s still to do, and no function that calls itself.'],
  done: ['7 of 7 for part 3. (It runs in the browser.)', 'I worked out by hand how a distance of 300 is written, and a size of 300.'] },
'N4-4': { title: 'Lab, part 4: clone', task: 'The big one. Your program copies a real project from a real server, and the real Git can’t find anything wrong with it.</p><p>Let Git judge what you have so far, before you talk to anybody: <code>git fsck</code> in a folder that your code has written. Only when that says nothing, go on to the server. And print the answer to your first question before you take it apart. It’s quite readable.',
  hints: ['The second answer isn’t only packets. Where does the pack begin?', 'If the server answers with an error, read it. It comes in a packet.', 'An annotated tag is an object of its own. Which hash is in the list for it?'],
  done: ['5 of 5 for part 4.', '<code>python3 vcslab.py clone</code> works with a small public project on GitHub, and <code>git log</code> shows its history.'] },
'N4-5': { title: 'With a pencil', task: 'Eight questions about bytes and names. Write each byte in binary before you decide what its parts mean.</p><p>One to start: a file with 5 bytes gets “blob 5” and a zero in front of it. That’s 7 bytes, so 12 go into the hash.',
  hints: ['The top bit says whether there’s more. What the others mean depends on where you are.'],
  done: ['I got all 8 in the end, and wrote a line about each one that I had wrong.'] },
'N4-6': { title: 'Writing the recipes', task: 'You can read recipes, and you can’t make any. Design the part that turns 10,000 loose objects into one small pack, on one page, before you write any code. How do you find the pieces that two files have in common? And which ones do you compare at all? You can’t compare each of them with every other, that’d be fifty million pairs.</p><p>Take two versions of a text, on two sheets of paper. How do your eyes find the parts that are the same? You spot some striking place, and go left and right from there. Write that down as a method.',
  hints: ['What does a new version of a file usually have in common with the old one, and where?', 'How long may it take to compare two files of 1 MB?'],
  done: ['I wrote it before any code, and marked it afterwards.'] }
}
});
}
}
