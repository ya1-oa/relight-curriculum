// Part 5, rewritten from the first line to the last (CP-0043): N3 a shell, N4 Git's object store, N8 grep.
// Only why and lesson are replaced; the sections keep their subject and number, because path.js and project.js refer to them.
{
const { more, a, run, ask, tryit, talk, work, tb } = GROW, W = 'https://en.wikipedia.org/wiki/', sh = t => `<pre>\n${t}\n</pre>`;

/* ---------- N3 ---------- */
Object.assign(window.RES.N3, {
why: `A shell is the program that reads what you type in a terminal, such as <code>ls -l</code>, and starts other programs for you. In this module you write one. Afterwards you know what happens between pressing Enter and seeing the result, and that is one of the most frequent questions about operating systems in interviews. The order of the work follows CodeCrafters’ <i>Build your own Shell</i>. The explanation of the system calls follows chapter 1 of MIT’s xv6 book.`,
lesson: `
<h3>1. One line, five steps</h3>
<p>Type this into a terminal:</p>${sh(`x='|'
echo a $x cat`)}
<p>A bar normally connects two programs. So does this start <code>cat</code>? No. It prints <code>a | cat</code>. To understand why, you have to know in which order a shell works.</p>
<p>A shell is a loop: read a line, do what it says, read the next one. For each line it takes the same five steps:</p>
<ol><li><b>Cut</b> the line into words and special signs such as <code>|</code> and <code>&gt;</code>. The special signs are called <b>operators</b>.</li><li><b>Group</b> them: which words belong to which program, and how are the programs connected?</li><li><b>Replace</b> variables by their values.</li><li><b>Start</b> the programs.</li><li><b>Wait</b> until they have finished, and remember if it went well.</li></ol>
<p>The bar in our example is inside the variable. It appears in step 3. But the shell looked for operators in steps 1 and 2, and it doesn’t go back. So the bar is ordinary text.</p>
<p>That order protects you. Suppose the shell replaced variables first and looked for operators afterwards. Then the content of a variable, perhaps a file name that somebody else has chosen, could start a program. B6 has the same mistake with databases, where it is called SQL injection: something that should be <b>data</b> is read as if it were a <b>command</b>.</p>
${tryit('What does this print: y="a > f", then echo $y? Is a file f written?', 'It prints a > f. No file is written, because the sign > came out of a variable in step 3, and that is too late for an operator.')}

<h3>2. Words</h3>
<p>Step 1 looks easy: cut at the blanks. But then you couldn’t name a file <code>my notes.txt</code>. So there must be a way to say “this blank doesn’t count”. That is what quotes are for. A shell has three kinds:</p>
${tb(['You write', 'What still has a special meaning inside'], ["<code>'...'</code>", 'nothing at all'], ['<code>"..."</code>', 'the dollar sign, and a backslash before <code>"</code>, <code>\\</code>, <code>$</code> or a backquote'], ['<code>\\c</code>', 'nothing: it is the character c itself'])}
<p>One thing surprises most people. Quotes <b>don’t</b> begin or end a word. Only blanks and operators do. So this is a single word:</p>${sh(`a'b c'"d"      gives   ab cd`)}
<p>How do you program that? Go through the line one character at a time, and remember where you are: outside of quotes, inside single ones, or inside double ones. What a character means depends on this. You met such a machine with states in F1b.</p>
${run('Which words come out? Then try it with a quote that is never closed.', `
def words(line):
    out, word, where = [], None, 'outside'
    for c in line:
        if where == 'single':
            if c == "'": where = 'outside'
            else: word += c
        elif where == 'double':
            if c == '"': where = 'outside'
            else: word += c
        elif c == ' ':
            if word is not None:
                out.append(word)
            word = None
        else:
            word = word or ''
            if c == "'": where = 'single'
            elif c == '"': where = 'double'
            else: word += c
    if word is not None: out.append(word)
    return out

print(words('''a'b c'"d"  e'''))
print(words("echo '' end"))
`)}
<p>Look at the second result. The two quotes with nothing between them make an <b>empty word</b>, and it counts. That is why the program tells “no word has begun” (<code>None</code>) from “a word has begun and is still empty”.</p>
<p>This small version forgets something that your shell will need. In step 3 the dollar sign in <code>"$x"</code> has to be replaced, and the one in <code>'$x'</code> must stay. After cutting, both look like <code>$x</code>. So in the lab a word isn’t just a text. It is a list of pieces, and each piece remembers how it was quoted.</p>
${tryit('How many words are these, and which: one\\ two "three  four"five', "Two. The first is “one two”, because the backslash takes the meaning from the blank. The second is “three  fourfive” with both blanks, because the closing quote doesn’t end a word.")}

<h3>3. Variables and splitting</h3>
<p>Now step 3. You have a file called <code>my file</code>, with a blank in its name:</p>${sh(`x="my file"
rm $x          tries to delete  my  and  file
rm "$x"        deletes  my file`)}
<p>Without quotes, the shell cuts the value <b>again</b> at its blanks. So <code>rm</code> receives two names, and in the worst case it deletes the wrong file. With double quotes, the value stays in one piece. This is why experienced people write <code>"$x"</code> nearly always.</p>
<p>What if there is text directly before or after the variable? Take a value that ends with a blank, and the word <code>a$x'b'</code>:</p>${sh(`x="1 2 "
a$x'b'`)}
<ol><li>The a stands directly before the 1. So the first word is <code>a1</code>.</li><li>After the blank comes 2, a word of its own.</li><li>The blank at the end of the value finishes the 2. So <code>b</code> begins a new word.</li></ol><p>The result is three words: <code>a1</code>, <code>2</code>, <code>b</code>.</p>
<p>And if a variable is empty or doesn’t exist? Without quotes nothing is left, and the word disappears: the program gets no argument. With quotes, <code>"$none"</code>, it gets one empty argument.</p>
${run('How many arguments does the program get in each case?', `
def split(before, value, after):
    text = before + value + after
    return text.split()

print(split('', 'my file', ''))
print(split('a', '1 2 ', 'b'))
print(split('', '', ''))
# with double quotes, no cutting:
print(['a' + '1 2 ' + 'b'])
`)}
${tryit('A script contains: if [ $name = admin ]. What happens if name is empty?', 'After the replacement the line is [ = admin ]. The first word has disappeared, and the test complains about its arguments. With "$name" it is [ "" = admin ], which is simply false.')}

<h3>4. fork, exec and wait</h3>
<p>Step 4 starts a program. A program that is running is called a <b>process</b>. On Unix systems such as Linux and macOS, you start one with two calls to the operating system.</p>
<p><b>fork</b> makes a copy of the process that calls it. Afterwards there are two of them, with the same variables and at the same line of the program. The original is called the <b>parent</b>, and the copy the <b>child</b>. How does each know which one it is? By the result of fork: the child gets 0, and the parent gets the number of its child.</p>
<p><b>exec</b> throws away the program that is running in the present process, and puts another one in its place. If it works, it never returns, since there is nothing left to return to.</p>
<p>Together: the shell copies itself, and the copy turns into the program that you want.</p>${sh(`pid = fork()
if pid == 0:                    # I am the child
    exec("/bin/ls", ["ls", "-l"])
    exit(127)                   # only reached if exec failed
status = waitpid(pid)           # I am the parent`)}
<p>Follow it with two fingers, one for each process. At the first line there is one finger. After it there are two. The child’s finger goes into the <code>if</code> and becomes <code>ls</code>. The parent’s finger jumps over it and stops at <b>waitpid</b>, which waits until this child has ended.</p>
<p><b>Which file?</b> exec wants to know the exact file, such as <code>/bin/ls</code>. You typed only <code>ls</code>. The shell looks through a list of folders, one after the other, and takes the first file with that name that may be executed. The list is in the variable <code>PATH</code>. Look at yours with <code>echo $PATH</code>.</p>
<p><b>How did it go?</b> Every program leaves a small number when it ends, its <b>exit status</b>. 0 means that all went well. You see the last one with <code>echo $?</code>. Some numbers come from the shell itself:</p>
${tb(['Status', 'Meaning'], ['127', 'there is no program with this name'], ['126', 'the file exists, but it can’t be executed'], ['128 + n', 'the program was stopped by signal number n'])}
<p>(A <b>signal</b> is a short message from the system to a process, such as “stop”. Ctrl-C sends number 2, so a program that ends this way has the status 130.)</p>
${tryit('A program calls fork twice in a row, without looking at the results. How many processes are there afterwards?', 'Four. After the first fork there are two, and both of them run the second one. After three forks it would be eight.')}
${more(`${a('https://github.com/mit-pdos/xv6-riscv-book', 'the xv6 book')}, chapter 1, explains the same calls with a tiny Unix.`)}

<h3>5. Between fork and exec</h3>
<p>Why two calls, when nearly everybody wants both? Because of what you can do <b>in between</b>. The child is already a process of its own, but it still runs your code. There it can prepare things, and the parent isn’t disturbed.</p>
<p>What would you prepare? For example where the output goes. <code>ls &gt; f</code> writes into the file f, and <code>ls</code> knows nothing about it. Here is how.</p>
<p>A process doesn’t refer to open files by name. It uses small numbers, called <b>file descriptors</b>. Three are always there: 0 is the input, 1 the output, 2 the messages about errors. Behind each number stands an entry in a table: “1 is the terminal”. Every process has its own table. fork copies it, and exec leaves it as it is.</p>
<p>So for <code>ls &gt; f</code>: fork; in the child, open f and let the entry 1 refer to it; exec. <code>ls</code> writes to number 1, as always, and the text lands in the file.</p>
<p>The call <b>dup2(a, b)</b> changes an entry: “from now on, b refers to what a refers to <b>at this moment</b>”. With that you can understand a line which surprises nearly everybody. <code>2&gt;&amp;1</code> means dup2(1, 2): send the errors where the output goes.</p>
${run('In which of the two lines do the errors land in the file?', `
def follow(steps):
    table = {1: 'terminal',
             2: 'terminal'}
    for step in steps:
        if step == '>f':
            table[1] = 'file f'
        if step == '2>&1':
            table[2] = table[1]
        print('  ', step.ljust(5), table)

print('prog >f 2>&1')
follow(['>f', '2>&1'])
print('prog 2>&1 >f')
follow(['2>&1', '>f'])
`)}
<p>In the second line, 2 is connected to where 1 goes <b>now</b>, and that is still the terminal. Afterwards only 1 is moved. The steps are carried out from left to right.</p>
<p><b>One more detail: who remembers the position?</b> A file that is open has a position, the place where the next byte will be written. Two entries made by dup2 or by fork share <b>one</b> position. If you open the file twice, there are two positions. Let a program write <code>hello</code> to 1 and then <code>abc</code> to 2:</p>
${tb(['Written', 'Positions', 'In the file'], ['<code>&gt;f 2&gt;&amp;1</code>', 'one, shared', '<code>helloabc</code>'], ['<code>&gt;f 2&gt;f</code>', 'two, both begin at 0', '<code>abclo</code>'])}
<p>In the second case, abc is written over the beginning of hello.</p>
${tryit('How would you throw away the errors of a program and keep its output? (The file /dev/null swallows everything.)', 'prog 2>/dev/null. Only entry 2 is changed, and 1 still goes to the terminal. If both should disappear: prog >/dev/null 2>&1, in this order.')}

<h3>6. What the shell must do itself</h3>
<p>Try to write <code>cd</code> as a program of its own. The shell forks, the child becomes <code>cd</code>, changes its folder, and ends. Then the shell goes on, in the <b>old</b> folder. Nothing has happened, because the present folder belongs to each process separately.</p>
<p>So <code>cd</code> has to run inside the shell, without a fork. The same holds for <code>export</code>, which changes the shell’s variables, and for <code>exit</code>. Such commands are called <b>built-in</b>.</p>
<p>That causes a new problem. What about <code>cd /tmp &gt; f</code>, or <code>pwd &gt; f</code> if you built in <code>pwd</code>? In a child, you simply change the table, and it disappears together with the child. In the shell the change would stay, and from then on <b>all</b> output of your shell would go into f.</p>
<p>So: make a copy of the old entry with <code>dup</code>, change it, run the command, and put the copy back. Also if the command fails. That is the part that people forget.</p>
${tryit('Why isn’t echo necessarily built in, although most shells have it?', 'It changes nothing in the shell. It could be an ordinary program, and there is one, /bin/echo. It is built in only because that is faster: no fork and no exec.')}

<h3>7. Pipelines</h3>
<p><code>ls | wc -l</code> counts files: the output of the first program is the input of the second. Between them is a <b>pipe</b>, a small store inside the operating system with two ends. What is written into one end can be read from the other.</p>
<p>The call <code>pipe()</code> gives you two new descriptors, one for each end. For <code>a | b</code>:</p>
<ol><li>Make the pipe.</li><li>Fork the first child. Connect its 1 to the end for writing, and exec a.</li><li>Fork the second child. Connect its 0 to the end for reading, and exec b.</li><li>In the shell, close both ends. Then wait for both children.</li></ol>
<p>Each step hides a mistake. You will probably make all three once.</p>
<p><b>Mistake 1: the shell keeps an end open.</b> How does b learn that no more is coming? It gets “end of file” when the pipe is empty <b>and nobody can write to it any more</b>. The shell itself has a copy of the writing end. If it doesn’t close it, somebody could still write. So b waits for ever, although a ended long ago. If your shell hangs after a pipeline, look for this first.</p>
<p><b>Mistake 2: waiting too early.</b> A pipe holds a limited amount, 65,536 bytes on the Linux where we tested this. Suppose that you start a, wait for it, and then start b. With a short output that works. With a longer one, a fills the pipe and stops until somebody reads. But the reader hasn’t been started, because the shell is waiting for a. All three wait for each other. So start <b>all</b> programs first, and only then wait.</p>
<p><b>Mistake 3: the reader goes away.</b> <code>yes</code> prints y for ever. <code>yes | head -n 1</code> ends at once. Why? <code>head</code> ends after one line. When <code>yes</code> writes the next time, there is no reader any more. The system sends it a signal called <b>SIGPIPE</b>, and that ends it. In your shell this must keep working. Python makes it harder, as section 9 shows.</p>
${run('The pipe holds 4 pieces, and the first program wants to write 6. What happens if the shell waits for it first?', `
def pipeline(pieces, room, together):
    pipe = got = 0
    written = 0
    for tick in range(50):
        moved = False
        if written < pieces and pipe < room:
            written += 1; pipe += 1
            moved = True
        a_ended = written == pieces
        if (together or a_ended) and pipe:
            pipe -= 1; got += 1
            moved = True
        if got == pieces: return 'done'
        if not moved:
            return f'stuck after {written}'

print('start both:', pipeline(6, 4, True))
print('wait first:', pipeline(6, 4, False))
print('short text:', pipeline(3, 4, False))
`)}
${tryit('What is the exit status of false | true?', '0. A pipeline has the status of its last program. (false is a program that only ends with status 1, and true with 0.) So a mistake in the first program is easily overlooked.')}

<h3>8. Conditions and jobs</h3>
<p><code>make &amp;&amp; ./game</code> starts the game only if building it went well. <code>&amp;&amp;</code> looks at the status: 0 means “go on”. <code>||</code> is the opposite, and goes on if something failed: <code>ping server || echo no answer</code>.</p>
<p>In most programming languages “and” is stronger than “or”. In a shell, the two are <b>equal</b>, and the line is read from left to right. Go through <code>true || echo a &amp;&amp; echo b</code>:</p>
<ol><li><code>true</code> has the status 0.</li><li><code>||</code> goes on only after a failure. So <code>echo a</code> is skipped, and the status stays 0.</li><li><code>&amp;&amp;</code> goes on, since the status is 0. b is printed.</li></ol>
<p>With <code>&amp;</code> at the end, as in <code>sleep 10 &amp;</code>, the shell doesn’t wait. The program is now a <b>background job</b>, and you can go on typing. For your shell this is simple: fork, and don’t call waitpid. But two things follow.</p>
<p><b>The dead child.</b> When a child has ended, the system keeps its number and its status until the parent asks for them. Until then it is called a <b>zombie</b>. It uses no memory to speak of, but it takes a place in the table of processes. So your shell must ask some time. <code>waitpid</code> with the option <code>WNOHANG</code> asks without waiting: if the child is still running, it returns at once.</p>
<p><b>The wrong child.</b> You have a job in the background and start another program in front. Which one ends first? A plain <code>wait()</code> returns when <b>any</b> child ends. If the background job is quicker, your shell believes that the program in front has finished, and takes the wrong status. So always wait for the number that you mean.</p>
${tryit('What does false && echo a || echo b print?', 'b. false has the status 1, so && skips echo a, and the status stays 1. Then || goes on.')}

<h3>9. What Python adds</h3>
<p>The lab is in Python, and Python has functions for all these calls: <code>os.fork</code>, <code>os.execv</code>, <code>os.waitpid</code>, <code>os.pipe</code>, <code>os.dup2</code>. But Python also does a few things by itself that a C program doesn’t. Four of them matter here.</p>
<ul><li><b>It closes descriptors for you.</b> New ones are closed at exec, unless you say otherwise. (Those made by <code>os.dup2</code> stay open.) This hides mistake 1 from above, but only in the children. The copies in your shell are still open.</li>
<li><b>It ignores SIGPIPE.</b> And a signal that is ignored stays ignored after exec. So <code>yes</code> doesn’t end silently. It complains about a broken pipe. Put this into the child before exec: <code>signal.signal(signal.SIGPIPE, signal.SIG_DFL)</code>.</li>
<li><b>print collects text.</b> It keeps it in memory and writes larger pieces. If something is still waiting there when you fork, both processes have it, and both write it. You see a line twice. Use <code>os.write</code>, or <code>sys.stdout.flush()</code> before the fork.</li>
<li><b>sys.exit tidies up.</b> In a child, that would run the clean-up of your whole shell a second time. Leave a child with <code>os._exit(status)</code>.</li></ul>
${tryit('Your shell prints its greeting twice, but only if the output goes into a file. Why not on the terminal?', 'On a terminal, Python writes after every line, so nothing is waiting at the fork. Into a file it writes only when enough has been collected. The greeting is still waiting, the fork copies it, and both processes write it.')}

<h3>10. How you know it is right</h3>
<p>There is a perfect judge for a shell: another shell. The checks for parts 3 and 4 run the same script in yours and in bash, in two folders that begin alike. Then they compare the output, the status and all files. If you don’t believe a check, type the script into bash and look.</p>
<p>This way of testing works whenever a trusted program exists that does the same: your sort against Python’s, your database against SQLite. You will use it in every module of this part.</p>
<p>What your shell can’t do after the lab: loops and <code>if</code>, functions, patterns such as <code>*.txt</code>, completing names with Tab, and a history that survives the end. It also doesn’t handle Ctrl-C correctly yet. That should stop the program in front and not the shell. You plan this in the written exercise, and then you build it.</p>

${work([
 '<b>See the system calls.</b> On Linux, run <code>strace -f -e trace=process,pipe2,dup2,close bash -c "ls | wc -l"</code>. Find the forks, the pipe and the two execs. (Newer systems call fork “clone”.)',
 '<b>Make a zombie.</b> In Python, fork a child that ends at once, and let the parent sleep for 30 seconds. Look at it with <code>ps</code> in another terminal. What does it show?',
 '<b>How large is a pipe?</b> Write single bytes into a pipe that nobody reads, and count. Set <code>os.set_blocking(w, False)</code>, so that you get an error in place of waiting for ever.',
 '<b>Leave out a close.</b> In your finished shell, remove the line that closes the writing end. Predict which pipelines still work.'], [
 'Draw the tables of all three processes for <code>ls | wc -l &gt; n</code>: at the start, after the forks, and just before each exec.',
 'Write down five lines in which quotes change the result. Ask a friend to predict them.',
 'Explain on half a page why <code>sudo echo x &gt; /etc/file</code> fails, although sudo may do everything. (Who opens the file?)'])}
${talk(
 ask('What happens when you type ls | wc -l and press Enter?', 'The shell cuts the line into words, finds the bar, and makes a pipe. Then it forks twice. The first child connects its output to the writing end and replaces itself by ls. The second connects its input to the reading end and becomes wc. The shell closes both ends, or wc would never see the end of the input, and waits for the two. The status is that of wc.', 'What if ls writes more than the pipe holds? Why must the shell close its copies?'),
 ask('Why are fork and exec two calls?', 'Because between them the child still runs my code. There it can change where its input and output go, its folder or its user, with ordinary calls. One call for everything would need a parameter for each of these things. The price is that fork has to copy the process. In practice the memory is only copied when somebody writes to it.', 'What does the child share with the parent after fork? (The open files with their positions, but not the memory.)'),
 ask('What is a zombie process, and is it a problem?', 'A child that has ended, but whose parent hasn’t asked for its status yet. It uses no processor and hardly any memory, but it keeps a number in the table of processes. One is harmless. A server that makes thousands of them can’t start new processes at some time. The parent has to call waitpid.', 'What happens to children whose parent ends first?'))}
`});
/* ---------- N4 ---------- */
Object.assign(window.RES.N4, {
why: `Git looks complicated because of its many commands. What it stores is simple: a dictionary, in which the key is computed from the value. In F1 you computed some of these keys. Here you write the objects to disk so that the real Git accepts them, you read the packed form that travels over the network, and in the end you clone a repository from a server. The order follows CodeCrafters’ <i>Build your own Git</i>, and the formats come from Git’s own documentation.`,
lesson: `
<h3>1. A dictionary on disk</h3>
<p>Make a new folder, run <code>git init</code> in it, and then:</p>${sh(`$ printf 'hello world' | git hash-object -w --stdin
95d09f2b10159347eece71399a7e2e907ea3df4f`)}
<p>You gave Git some bytes and it gave you a long number back. That is the <b>id</b> under which it has stored them. Ask for them again:</p>${sh(`$ git cat-file -p 95d09f2b
hello world`)}
<p>These are the two operations on which everything in Git rests. <b>Write:</b> a content goes in, an id comes out. <b>Read:</b> an id goes in, the content comes out.</p>
<p>The id isn’t chosen by anybody. It is computed from the content with a function called SHA-1, which turns any number of bytes into 20 bytes, written as 40 digits in base 16. The same content always gives the same id. Change one letter, and the id is completely different.</p>
<p>Git doesn’t hash the bare content. It puts a short <b>header</b> in front: the type of the object, a blank, the length, and a zero byte. For a file, the type is <code>blob</code>:</p>
${run('Do you get the id from above? Then change one letter of the content.', `
import hashlib, zlib
content = b'hello world'
n = str(len(content)).encode()
data = b'blob ' + n + bytes(1) + content
id = hashlib.sha1(data).hexdigest()
print(id)
print('folder', id[:2], 'file', id[2:])
small = zlib.compress(data)
print(len(data), 'bytes,',
      len(small), 'compressed')
`)}
<p>The bytes are then compressed with zlib and written into a file whose name is the id. The first two digits become a folder: <code>.git/objects/95/d09f2b…</code>. Some file systems get slow when one folder has very many files, and this divides them among 256 folders. An object in a file of its own is called a <b>loose object</b>.</p>
<p>Notice the order: first the hash, then the compression. zlib has several levels, and two versions of it may compress the same content differently. If the id were computed from the compressed bytes, the same file could have two ids. (Did you see that 19 bytes became 27? Compression has a small cost of its own, and pays only for larger contents.)</p>
${tryit('Two files in different folders have the same content. How many blobs does Git store? Where are the names?', 'One. The content is the same, so the id is the same. The blob doesn’t contain a name. The names stand in the folders that refer to it, which is the subject of section 3.')}

<h3>2. What the id gives you</h3>
<p>Naming things by their content has three pleasant consequences.</p>
<ul><li><b>Nothing is stored twice.</b> Before you write, look if the file exists. If so, you are done.</li><li><b>Damage is noticed.</b> Read an object, hash it again, compare. If one bit on the disk has changed, the id no longer fits.</li><li><b>Nothing is ever overwritten.</b> A changed content has another id and lands in another file. So two programs that write at the same time don’t destroy each other’s data.</li></ul>
<p>There is one way to spoil this. You are writing an object, and the computer stops in the middle. Now half a file lies there, under its final name. Next time your program sees that the file exists, and believes that there is nothing to do. The damage stays.</p>
<p>The repair is a habit worth having everywhere: <b>write to a temporary name, and rename at the end.</b> Within one file system, renaming happens in a single step. Either the complete file is there or none. C3 and R5 do the same with their files. They also call <code>sync</code>, which waits until the data is really on the disk, so that it survives a power cut. This lab leaves that out.</p>
${tryit('Why must the temporary file be on the same file system as the final one?', 'Because only there a rename is a change of a name. Between two file systems the data has to be copied, and a copy can stop in the middle.')}

<h3>3. Trees</h3>
<p>A blob has no name and no place. Those are in a second kind of object, the <b>tree</b>. A tree is the content of one folder: a list of entries, each with a mode, a name and an id. An entry can refer to a blob, or to another tree for a folder inside. Look at one of your own repositories:</p>${sh(`$ git cat-file -p HEAD^{tree}
100644 blob 95d09f2b...    hello.txt
100755 blob 3b18e512...    run.sh
040000 tree 8a2f0c11...    src`)}
<p>(The ids are shortened and invented.) The <b>mode</b> says what it is: 100644 an ordinary file, 100755 one that may be executed, 40000 a folder (Git shows it with a 0 in front, but stores it without).</p>
<p>On disk an entry looks like this: the mode, a blank, the name, a zero byte, and then the id as <b>20 raw bytes</b>. The 40 digits are only for people. The next entry follows directly, with nothing in between.</p>
<p>How do you read that? The obvious idea is to split at the zero bytes. It fails, because the raw id may contain a zero byte itself. So do it step by step: go to the next zero, and you have mode and name. Then take exactly 20 bytes. Then the next entry begins.</p>
<p><b>The order.</b> The entries have to be sorted, or the same folder could have several ids. They are sorted by their bytes, with one trap: a folder is compared as if its name ended with a slash.</p>
${run('a is a folder, the others are files. Where does it stand?', `
entries = [('a', 'tree'), ('a-b', 'blob'),
           ('a.b', 'blob'), ('a0', 'blob')]

def key(e):
    name, kind = e
    if kind == 'tree': name += '/'
    return name.encode()

print('plain:', sorted(e[0]
                       for e in entries))
print('git:  ', [e[0] for e in
                 sorted(entries, key=key)])
`)}
<p>In ASCII, <code>-</code> is 45, <code>.</code> is 46, <code>/</code> is 47 and <code>0</code> is 48. So <code>a/</code> comes after <code>a.b</code>. If you sort in the ordinary way, everything looks fine at first. But your tree has another id than Git’s, and <code>git fsck</code>, the command that checks a repository, complains.</p>
<p>Git remembers little about a file: its content, its name, if it may be executed, and if it is a symbolic link. (Such a link is a file that only names another place. Git stores that path as a blob.) It doesn’t store the owner or the date. And an empty folder can’t be stored, since nothing would refer to it.</p>
${tryit('You change one letter in src/lib/x.py. Which objects are new?', 'The blob of x.py, the trees of lib, of src and of the outermost folder, since each contains the id of the one below, and the commit. Everything else is used again.')}

<h3>4. Commits and references</h3>
<p>The third kind of object is the <b>commit</b>. It is ordinary text, and you can read it with <code>git cat-file -p HEAD</code>:</p>${sh(`tree 8a2f0c11...
parent 41c0d9e7...
author Ana &lt;ana@example.com&gt; 1700000000 +0100
committer Ana &lt;ana@example.com&gt; 1700000000 +0100

Make the lamp brighter`)}
<p>It names one tree, and so the state of the <b>whole</b> project. It doesn’t store what has changed. When Git shows you a difference, it compares two trees at that moment. The line <code>parent</code> names the commit before it. The first commit has none, and a merge has two.</p>
<p>So all three kinds of objects never change. Then how can a branch move? A branch isn’t an object. It is a small file, for example <code>.git/refs/heads/main</code>, that contains the id of one commit. A name for a commit is called a <b>reference</b>. And <code>.git/HEAD</code> says where you are. Usually it contains <code>ref: refs/heads/main</code>, which means “wherever main is”.</p>
<p>To commit is therefore: write some blobs, trees and one commit, and at the end change one file with 40 digits in it. If HEAD contains an id directly, your new commits don’t move any branch. That is the <b>detached HEAD</b> from Git’s frightening message.</p>
<p><b>Walking through history.</b> For <code>git log</code> you start at one commit and follow the parents. With merges there are several ways to the same commit. If you don’t remember where you have been, you visit it again and again:</p>
${run('18 merges in a row: how many visits with memory, and how many without?', `
# each step: one commit splits in two
# branches, which are merged again
parents = {'m0': []}
for i in range(1, 19):
    parents[f'a{i}'] = [f'm{i-1}']
    parents[f'b{i}'] = [f'm{i-1}']
    parents[f'm{i}'] = [f'a{i}', f'b{i}']

seen, todo = set(), ['m18']
while todo:
    c = todo.pop()
    if c not in seen:
        seen.add(c)
        todo += parents[c]
print('commits:', len(seen))
ways = {'m0': 1}
for i in range(1, 19):
    ways[f'm{i}'] = 2 * ways[f'm{i-1}']
print('ways to the first:', ways['m18'])
`)}
<p>55 commits, and 262,144 ways. So keep a set of what you have seen. And if every commit should be printed <b>before</b> its parents, count for each commit how many children it has. Take one with the count 0, print it, and subtract 1 from its parents. That is the sorting of tasks from F4.</p>
${tryit('You delete a branch right after committing to it. Is the commit gone?', 'No. Only the small file with the name is deleted. The commit is still in the dictionary, but nothing refers to it any more. If you know its id, you can give it a new name. Git keeps a list of where HEAD has been (git reflog) for exactly this case. After some weeks, objects without a name are thrown away.')}

<h3>5. Trees from strangers</h3>
<p>You clone a repository from the internet and check it out. That means: your program writes files whose names <b>somebody else</b> has chosen. What if an entry of a tree has the name <code>../../.bashrc</code>?</p>
<p>Written without thinking, this would replace a file in your home folder, and what it contains runs the next time you open a terminal. Other names are just as bad:</p>
<ul><li><code>.git</code>, with a file <code>config</code> in it. Git’s configuration can name programs that Git runs. So whoever writes this file runs code on your machine.</li><li><code>.GiT</code>. On systems that don’t distinguish capitals, that is the same folder.</li><li>A symbolic link <code>s</code> that leads to another place, and in the same tree a folder <code>s</code> with files. First the link is made, and then the files are written <b>through</b> it, out of your folder.</li></ul>
<p>So check <b>all</b> names in the whole tree before you write the first file. Not each one just before writing it, or half of the project is already there when you find the bad one.</p>
<p>Notice what does not help: the hash. It is correct for this tree. A hash says that the data is exactly what its author wrote. It doesn’t say that the author means well.</p>
${tryit('Which of these names would you refuse as the name of one entry: a, "..", "a/b", "", ".gitignore"?', '“..”, “a/b” and the empty one. An entry names one thing in one folder, so a slash has no place in it. “.gitignore” is an ordinary file and must be allowed: compare with .git exactly, and not with the beginning.')}

<h3>6. Packs</h3>
<p>Loose objects have a weakness. Each version of a file is stored completely. We took a file of 89 KB and changed one line in each of 50 commits. That made 150 loose objects with 2.48 MB. Then we ran <code>git gc</code>, which tidies up, and it was 0.12 MB: a twentieth.</p>
<p>The difference is a <b>pack</b>. That is one file with many objects, and some of them are stored only as differences to others. Packs are also what a server sends you. The file is built like this:</p>
${tb(['Part', 'Content'], ['beginning', 'the four letters <code>PACK</code>, the version (2) and the number of objects, 4 bytes each'], ['each object', 'its type and size, then the compressed content'], ['end', 'the SHA-1 of everything before'])}
<p><b>Type and size in as few bytes as possible.</b> Most objects are small, and a fixed field of 8 bytes for the size would be a waste. So the size takes as many bytes as it needs. The top bit of every byte says: “another one follows”. In the first byte, the next three bits are the type and the last four are the lowest bits of the size. Every further byte has seven more bits.</p>
${run('A blob (type 3) of 11 bytes needs one byte. How many does one of 100,000 bytes need?', `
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
        b = data[i]; i += 1
        size |= (b & 127) << shift
        shift += 7
    return kind, size

for n in (11, 16, 100000):
    h = head(3, n)
    print(n, h.hex(' '), read(h))
`)}
<p><b>Where does an object end?</b> The size that you have just read is the size <b>after</b> unpacking. How many compressed bytes follow isn’t written anywhere. Only the decompressor notices when it is finished. In Python, <code>zlib.decompressobj</code> does that, and puts what was too much into <code>unused_data</code>.</p>
<p>This has a trap for speed. <code>unused_data</code> is a <b>copy</b>. If you always hand over the whole rest of the pack, the whole rest is copied for every object. With 6,000 objects in 3 MB that took 0.83 seconds. Handing over small pieces, it took 0.012. It is the same mistake as in F3: work that looks like one step and is really n.</p>
${tryit('What is the largest size that fits into one byte, and into two?', '4 bits: 15. With a second byte 4 + 7 = 11 bits: 2,047.')}

<h3>7. Deltas</h3>
<p>How do you store “the same as that one, but with another line 7”? As a recipe. A <b>delta</b> builds a new object from an old one, its <b>base</b>, with two kinds of instructions:</p>
<ul><li><b>Copy</b> a range from the base: “from place 0, 12 bytes”.</li><li><b>Insert</b> new bytes that stand in the delta itself, from 1 to 127 of them.</li></ul>
${run('What comes out? Which instruction would you change to get “green”?', `
base = b'The lamp is red. It is warm.'
delta = [('copy', 0, 12),
         ('insert', b'blue'),
         ('copy', 15, 13)]
out = b''
for step in delta:
    if step[0] == 'copy':
        start, n = step[1:]
        out += base[start:start + n]
    else:
        out += step[1]
print(out.decode())
`)}
<p>A file of 89 KB with one changed line needs only three instructions: copy the part before, insert the line, copy the part behind.</p>
<p>In the pack the instructions are bytes. At the beginning stand two sizes, that of the base and that of the result, so that you can check both. Then the instructions. If the top bit of a byte is 0, it is an insert, and the other seven bits are the number of bytes. If it is 1, it is a copy, and the seven bits say <b>which</b> of the following bytes are there: up to four for the start and up to three for the length. A byte that would be 0 is left out. A length of 0 means 65,536.</p>
<p><b>Which base?</b> There are two ways to name it. Type 7 gives the id of the base, 20 bytes. Type 6 says how far back in the same pack it stands, which is shorter.</p>
<p>The distance is written in a number format of its own, and here most people get stuck. As before, the top bit says that another byte follows. But the <b>high</b> bits come first, and at each further byte 1 is added. Why the 1? Without it, 5 could be written as one byte, <code>05</code>, and also as two, <code>80 05</code>. That is a waste. With the 1, the numbers with two bytes begin exactly where one byte ends, at 128.</p>
<p><b>In which order?</b> A base may be a delta itself. And with type 7 it may stand <b>later</b> in the pack. So one pass isn’t enough. Keep a list: “these deltas are waiting for the base X”. When an object is finished, look if somebody has waited for it, build those, and look again for them.</p>
${tryit('Two bytes, 80 00, in the format for distances. Which number is that?', 'The first byte gives 0 and says that another follows. Then (0 + 1) · 128 + 0 = 128. So it is the smallest number with two bytes, right after 127.')}

<h3>8. Cloning</h3>
<p>Now you have everything to copy a repository from a server. It takes two requests over HTTP. You can watch the real Git doing it with <code>GIT_TRACE_PACKET=1 git clone …</code>.</p>
<p>Both sides cut their text into <b>packets</b>. Each begins with its length as 4 digits in base 16, and these 4 digits count as well. So <code>0009done\\n</code> is a packet with 5 characters of content. <code>0000</code> is a separator.</p>
<ol><li><b>What do you have?</b> <code>GET …/info/refs?service=git-upload-pack</code>. The server lists its references: for each an id and a name. The first packet also says what the server is able to do.</li>
<li><b>I want this.</b> <code>POST …/git-upload-pack</code>, with a packet <code>want &lt;id&gt;</code> for each branch, then <code>0000</code>, then <code>done</code>. The server answers <code>NAK</code>, which only means “we have nothing in common”, and then comes a pack.</li></ol>
<p>You ask only for the <b>newest</b> commits. The server follows the parents and trees from there, and sends everything that belongs to them.</p>
<p>Afterwards: unpack all objects, write the references, and check out the tree, with the checks of section 5.</p>
<p><b>And fetching later?</b> You also send <code>have &lt;id&gt;</code> for commits that you own already. The server leaves out what belongs to those. One id is enough to say it, because behind a commit stands its whole history, and an id can’t stand for two different ones.</p>
${tryit('Which 4 digits stand in front of a packet with the content “want ” + 40 digits + a line end?', '5 + 40 + 1 = 46, plus 4 for the digits themselves: 50. In base 16 that is 0032.')}
${more(`${a('https://git-scm.com/book/en/v2/Git-Internals-Git-Objects', 'Pro Git, the chapter on Git’s insides')}, and Git’s own description of ${a('https://git-scm.com/docs/gitformat-pack', 'the pack format')}.`)}

<h3>9. How you know it is right</h3>
<p>Parts 1 to 3 are compared with a second program inside the checker, which makes random folders, histories and packs. Part 4 asks Git itself. It starts a server on your own machine, lets you clone from it, and then runs <code>git fsck</code> and <code>git status</code> on your copy.</p>
<p>So the checks show that Git accepts what you write. They don’t show what happens if two programs change the same branch at the same moment. The real Git makes a lock file for that, and this lab doesn’t.</p>
<p>Three things are left out completely. The <b>index</b> is the list behind <code>git add</code>, the state that the next commit will have. <b>Finding</b> deltas is harder than using them, and is the subject of the written exercise. And pushing is cloning in the other direction, with the question who may do it.</p>

${work([
 '<b>Look inside your own repository.</b> Take any project, and follow the ids by hand with <code>git cat-file -p</code>: from HEAD to the tree, to a folder, to a file.',
 '<b>Damage it.</b> In a copy (never in the original), change one byte of a loose object. What does <code>git fsck</code> say? What does your own reader say?',
 '<b>Count.</b> <code>git count-objects -v</code> before and after <code>git gc</code>, in a project with a long history. How large is the difference?',
 '<b>The worst file.</b> Commit a photo, change one pixel, and commit again. How much do two versions need after <code>git gc</code>? Compare with a text file, and explain it.'], [
 'Draw all objects of a repository with two commits, a folder and two files. The second commit changes one file. Mark what is shared.',
 'Explain on half a page why a commit id also protects all commits before it.',
 'Your renderer is in a repository. Which files of it shouldn’t be, and what would they do to its size in a year?'])}
${talk(
 ask('How does Git store data?', 'As objects that never change, named by the hash of their content. A blob is a file’s content, a tree is a folder with names and ids, a commit names one tree and its parents. So each commit is a complete snapshot, but unchanged files and folders are shared, because their ids are the same. A branch is only a small file with the id of a commit. Later, objects are packed into one file, and similar ones are stored as differences.', 'Then why isn’t a repository huge? What happens to the objects when you change one letter?'),
 ask('What is the difference between merge and rebase, in terms of objects?', 'A merge makes one new commit with two parents, and the old ones stay as they are. A rebase writes each of my commits again on top of another one. The parent is different, so every id is different: they are new commits with the same changes. That is why one shouldn’t rebase what others already have.', 'Are the old commits deleted? (Not at once. Nothing refers to them any more, but the reflog does.)'),
 ask('Why is naming data by its hash useful, also outside of Git?', 'Equal things are stored once, damage is noticed, and a copy anywhere can be checked without trusting who gives it to me. Something that never changes can be cached for ever. Docker images, backups and package managers use it. The price is that I need another place for names that move, and that nothing disappears by itself.', 'What if two contents had the same hash?'))}
`});

/* ---------- N8 ---------- */
Object.assign(window.RES.N8, {
why: `A regular expression, such as <code>ab*c</code>, describes a set of texts. You have used them for searching. Here you build the engine behind them, and you build it twice. The first tries one possibility after another, and some short patterns keep it busy for hours. That has stopped real web servers. The second follows all possibilities at once and is never slow. Around it you write a small <code>grep</code>, in the order of CodeCrafters’ stages. The ideas come from articles by Rob Pike and Brian Kernighan, Ken Thompson, and Russ Cox.`,
lesson: `
<h3>1. A pattern is a small language</h3>
<p>What does <code>ab*|c</code> match? Try some texts: <code>a</code>, <code>ab</code>, <code>abbb</code> and <code>c</code> fit. <code>abab</code> doesn’t. So the star belongs only to the b, and the bar divides everything on its left from everything on its right. With brackets it would be <code>(a(b*))|c</code>.</p>
<p>It is as in arithmetic, where 2 + 3 · 4 means 2 + (3 · 4). The star binds most tightly, then standing one after the other, then the bar. A program has to find these invisible brackets first. The usual way is one rule for each level:</p>${sh(`alt  = cat, then any number of  "|" cat
cat  = any number of  rep
rep  = atom, then perhaps  *  +  ?  or {2,4}
atom = a character, or  "(" alt ")"`)}
<p>Each rule becomes a function, and each calls the one below it. This is called <b>recursive descent</b>. The result is a tree:</p>
${run('Read the tree aloud: “either … or …”. Then try a(b|c)*', `
def parse(p):
    i = 0
    def alt():
        nonlocal i
        t = cat()
        while i < len(p) and p[i] == '|':
            i += 1
            t = ('or', t, cat())
        return t
    def cat():
        parts = []
        while i < len(p) and p[i] not in '|)':
            parts.append(rep())
        return ('seq', *parts)
    def rep():
        nonlocal i
        t = atom()
        while i < len(p) and p[i] == '*':
            i += 1
            t = ('star', t)
        return t
    def atom():
        nonlocal i
        c = p[i]; i += 1
        if c == '(':
            t = alt(); i += 1
            return t
        return c
    return alt()

print(parse('ab*|c'))
`)}
<p>Two details that the lab checks: a <code>cat</code> may be empty, because <code>a|</code> means “an a, or nothing”. And brackets are numbered by where they <b>open</b>, from the left. So take the number before you read what is inside.</p>
${tryit('Put in the invisible brackets: ab|cd*', '(ab)|(c(d*)). The star belongs to the d alone.')}

<h3>2. Trying one way after another</h3>
<p>Now match. For <code>xy</code>: match x, and then y where x has ended. That sounds easy, but x may be able to end in <b>several</b> places. Take <code>a*ab</code> and the text <code>aaab</code>. How many letters should <code>a*</code> take?</p>
${tb(['a* takes', 'what is left', 'does ab fit?'], ['aaa', 'b', 'no'], ['<b>aa</b>', 'ab', '<b>yes</b>'], ['a', 'aab', 'no'], ['nothing', 'aaab', 'no'])}
<p>So it isn’t enough that the function for <code>a*</code> tells you one end. It has to try one, see if the rest of the pattern fits, and if not, try the next. How does it know the rest? You hand it over, as a second argument: <b>a function that says if everything afterwards fits.</b></p>
${run('How often is a character compared with one of the text?', `
count = 0
def match(node, s, i, rest):
    global count
    if isinstance(node, str):
        count += 1
        return (i < len(s) and s[i] == node
                and rest(i + 1))
    kind, *parts = node
    if kind == 'seq':
        if not parts: return rest(i)
        tail = ('seq', *parts[1:])
        return match(parts[0], s, i,
          lambda j: match(tail, s, j, rest))
    if kind == 'or':
        return any(match(x, s, i, rest)
                   for x in parts)
    if kind == 'star':
        again = lambda j: j > i and match(
            node, s, j, rest)
        return match(parts[0], s, i, again) \\
            or rest(i)

p = ('seq', ('star', 'a'), 'a', 'b')
for s in ('aaab', 'aaaa'):
    count = 0
    print(s, match(p, s, 0,
                   lambda j: j == len(s)),
          count, 'comparisons')
`)}
<p>Read the part for the star: try the inside once, and then “the star again”. If that leads nowhere, stop repeating and go on with the rest. Such a function that stands for “everything afterwards” is called a <b>continuation</b>. And because a failure leads back to the last choice, the method is called <b>backtracking</b>.</p>
<p>It can be written even shorter. Rob Pike’s famous matcher, which Brian Kernighan explains in the book <i>Beautiful Code</i>, has about 30 lines of C for a smaller language. You see it in the first stage of the project.</p>
${more(`${a('https://www.cs.princeton.edu/courses/archive/spr10/cos333/beautiful.html', 'Kernighan on Pike’s matcher')}.`)}

<h3>3. Which match?</h3>
<p>Look for <code>a|ab</code> in the text <code>ab</code>. Two answers fit, a and ab. Which one should your program show? There are two traditions:</p>
<ul><li><b>The first in order.</b> Take what backtracking finds first. The left side of the bar comes first, so the answer is <code>a</code>. Perl, Python, JavaScript and Go do this.</li><li><b>The longest.</b> The answer is <code>ab</code>. The classic Unix tools such as <code>grep</code> do this.</li></ul>
<p>So the same pattern can give different results in Python and in grep. Try it: <code>re.search('a|ab', 'ab')</code>, and <code>echo ab | grep -oE 'a|ab'</code>.</p>
<p>This lab uses the first rule. Then the order of trying is a part of the <b>result</b>, and not only a matter of speed. A star is <b>greedy</b>: it prefers another round. With a question mark behind it, <code>*?</code>, it is <b>reluctant</b> and prefers to stop.</p>
${run('What does each one find: the greedy, the reluctant, and the bar?', `
import re
s = '[one] and [two]'
print(re.search(r'\\[.*\\]', s).group())
print(re.search(r'\\[.*?\\]', s).group())
print(re.search('a|ab', 'ab').group())
`)}
<p>Greedy goes to the last bracket, reluctant to the first. This is the most common surprise with patterns.</p>
${tryit('What does (a|ab)(c|bcd) find in abcd, by the first rule?', 'a first. Then c doesn’t fit at b, but bcd does. So the match is abcd, with the groups a and bcd. The second way, ab and c, is never tried.')}

<h3>4. Two traps of repetition</h3>
<p><b>Rounds in which nothing happens.</b> Take <code>(a*)*</code> and the text <code>b</code>. The inner star matches no letters, and that is a success. The outer star can repeat that success, again and again, without moving. Your program hangs, or stops with too many calls. So a further round counts only if it has <b>used up at least one character</b>. In the program above that is the small condition <code>j &gt; i</code>.</p>
<p><b>Groups that must be forgotten.</b> Brackets also remember what they matched, for example to replace a text later. Suppose that a group has stored its place, and then this attempt fails. The next attempt must not see it. So when you go back, restore the old value. Otherwise a group shows a text from an attempt that was given up.</p>
${tryit('Remove the condition j > i in your head. For which patterns does the program still end?', 'For all in which the inside of every star needs at least one character, such as (ab)*. It hangs only if the inside can be empty: (a*)*, (a|)*, ()*.')}

<h3>5. How slow can it get?</h3>
<p>Write n times <code>a?</code> and then n times <code>a</code>, and match it with n letters a. For n = 3 that is <code>a?a?a?aaa</code> and <code>aaa</code>. There is one solution: every <code>a?</code> takes nothing. But each of them <b>prefers</b> to take a letter. So this solution is the last one that is tried.</p>
${run('What happens to the time when n grows by 2? Predict it for n = 40.', `
import re, time
for n in (14, 16, 18, 20):
    p = 'a?' * n + 'a' * n
    t = time.perf_counter()
    re.fullmatch(p, 'a' * n)
    ms = (time.perf_counter() - t) * 1000
    print(n, round(ms, 1), 'ms')
`)}
<p>Two more letters, four times the time. Python’s own <code>re</code> is a backtracker. We counted the comparisons in a correct solution of the lab, and beside it those of the second method, which comes next:</p>
${tb(['n', 'One after the other', 'All at once'], ['5', '111', '40'], ['10', '6,143', '155'], ['15', '278,527', '345'], ['20', '11,534,335', '610'])}
<p>The first column follows (n + 2) · 2<sup>n − 1</sup> − 1, and the second n(3n + 1)/2.</p>
<p>Nobody writes such a pattern on purpose. But <code>(a+)+b</code> looks harmless, and it has the same illness. Give it 30 letters a without a b. How can they be divided among the rounds? In half a billion ways, and all are tried before it says no.</p>
<p>Now think of a web form that checks an address with a pattern. A stranger sends one line that was made for it, and a processor of your server is busy for hours. This attack has a name, <b>ReDoS</b>: denial of service by regular expression.</p>
${tryit('Which of these are dangerous: (ab)*c, (a*)*c, (a|aa)*c, a*b*c?', 'The second and the third. In both, the same row of letters can be divided among the rounds in very many ways. (ab)*c can be read in one way only. a*b*c can be read in one way too, because a and b are different.')}

<h3>6. All ways at once</h3>
<p>What does the backtracker do again and again? It stands at the same place of the text and at the same place of the pattern, having come there by different ways. But what happens <b>from there on</b> doesn’t depend on the way. So there are only as many different situations as places in the pattern times places in the text. For n = 20 that is some hundreds, and not 11 million.</p>
<p><b>Remedy 1: a memory.</b> Note every situation that has been tried. If you come there again, the first attempt has failed, so turn back at once. For n = 15, the 278,527 comparisons became 240, with the same result. This is the idea of dynamic programming from F4. The price is the memory: 40 places in the pattern and a text of a million characters need 40 million notes.</p>
<p><b>Remedy 2: go through the text only once,</b> and keep a list of <b>all</b> places in the pattern where you could be. This needs no large memory, and it is the method of this part.</p>
<p>First translate the pattern into a small program. Four instructions are enough:</p>
${tb(['Instruction', 'Meaning'], ['<code>char c</code>', 'if the next character is c, go on behind it'], ['<code>jmp x</code>', 'go on at line x'], ['<code>split x, y</code>', 'go on at x <b>and</b> at y'], ['<code>match</code>', 'the pattern fits'])}
<p>For <code>a*b</code>:</p>${sh(`0  split 1, 3
1  char a
2  jmp 0
3  char b
4  match`)}
<p>Follow it by hand with the text <code>aab</code>. You begin at 0. Splits and jumps cost no character, so follow them at once: you could be at 1 or at 3. Now an a comes. Line 1 accepts it and goes to 2, and from there over 0 to 1 and 3. Line 3 wants a b and drops out. So the list is 1 and 3 again. After the b, line 3 leads to 4: it fits.</p>
${run('The list is printed after each character. Can it ever be longer than the program?', `
prog = [('split', 1, 3), ('char', 'a'),
        ('jmp', 0), ('char', 'b'),
        ('match',)]

def add(lst, pc):
    if pc in lst: return
    op = prog[pc]
    if op[0] == 'jmp':
        add(lst, op[1])
    elif op[0] == 'split':
        add(lst, op[1]); add(lst, op[2])
    else:
        lst.append(pc)

def run(text):
    now = []; add(now, 0)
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
<p>The line <code>if pc in lst: return</code> is the most important one. Each place stands in the list <b>at most once</b>. So the list is never longer than the program, and the work is at most the length of the pattern times the length of the text. (To be safe, the lab also marks the splits and jumps that were visited. Otherwise <code>(a*)*</code> would run in a circle. The small program above doesn’t.)</p>
<p>The other forms are translated in the same way:</p>${sh(`x*    L1: split L2, L3      x|y   L1: split L2, L3
      L2: x                       L2: x
          jmp L1                      jmp L4
      L3:                         L3: y
                                  L4:`)}
<p><code>x+</code> is x followed by <code>x*</code>, or shorter: x, then a split that leads back or on. <code>x{2,4}</code> becomes two copies and two optional ones. Such a machine, which can be in several places at once, is called a <b>nondeterministic automaton</b>. The method was published by Ken Thompson in 1968. His article mentions almost by the way that the list must not take a place twice. We counted what happens without this for <code>a*a*a*a*a*a*</code> after ten letters: 4,368 entries, and with it 6.</p>
${more(`${a('https://swtch.com/~rsc/regexp/regexp1.html', 'Russ Cox, Regular Expression Matching Can Be Simple And Fast')}, the article that made this known again, and ${a('https://swtch.com/~rsc/regexp/regexp2.html', 'the second part')} with these instructions.`)}

<h3>7. Keeping the order</h3>
<p>Now you know quickly <b>if</b> a pattern fits. But which part of the text did it match? You want the same answer as the backtracker. For that, the list needs an <b>order</b>: what the backtracker would try first stands first. Each entry in the list is called a <b>thread</b>, as if several searches ran side by side.</p>
<ul><li>A <code>split x, y</code> adds everything behind x first, and then everything behind y. For a reluctant star, exchange the two.</li><li>If two threads meet at the same place, the first one stays. It is preferred.</li><li>If a thread reaches <code>match</code>, note the result, and throw away all threads <b>behind</b> it. They are less preferred. Those in front go on, because they may still find something better.</li><li>To begin anywhere in the text, add a new thread at each position, at the <b>end</b> of the list. An earlier beginning is preferred. Stop adding once something was found.</li></ul>
<p>Play it with <code>a|ab</code> on <code>ab</code>: after the a, the first thread has reached <code>match</code>. The second one waits for a b, but it stands behind. It is thrown away, and the answer is a, as in Python.</p>
<p><b>Groups.</b> Each thread carries its own list of positions. An instruction <code>save k</code> notes the present position at place k. When a thread splits, both have the same notes at first. Then one of them writes, and the other must not see it. So make a copy before you write. Forgetting this copy is the typical mistake of this part.</p>
${tryit('For a*? on the text aaa: which thread stands first at the beginning, and what is the match?', 'The one that stops, so it reaches match at once, and the other is thrown away. The match is empty.')}

<h3>8. Looking up instead of computing</h3>
<p><code>grep</code> only wants to know if a line fits. Then the order doesn’t matter, and the list becomes a <b>set</b> of places. Watch what happens with <code>a*b</code>: after each a, the set is {1, 3} again. You compute the same step each time.</p>
<p>So remember it: “from the set {1, 3}, with an a, to {1, 3}”. Next time it is one look into a dictionary. Every set that occurs becomes a <b>state</b>, and the remembered steps form a <b>deterministic automaton</b>: it is always in exactly one state. After a short time nearly every character costs only one lookup.</p>
<p>Couldn’t you compute all states in advance? Not always. Take the pattern “an a, and then exactly k more letters, up to the end”. The machine has to remember for each of the last k + 1 letters if it was an a. We counted 8 states for k = 2, and 512 for k = 8. That is 2<sup>k + 1</sup>. For k = 40 there isn’t enough memory in the world.</p>
<p>So compute a state <b>only when you need it</b>. A text with n characters needs at most n of them besides the first. If the memory gets full, throw all states away and go on from the present one. The library RE2, by Russ Cox, does this. If it happens too often, it goes back to the list method.</p>
${tryit('How many states does a*b need, if the whole text has to fit?', 'Three. {1, 3} at the start and after each a; {4} after the b; and the empty set, when nothing fits any more. From the empty set nothing leads out, so a program can stop there.')}

<h3>9. Which engine for which question?</h3>
<p>You now have three engines. The stored automaton is the fastest, but it knows only yes or no, or where a match <b>ends</b>. The list method knows everything and is slower. How do you combine them? RE2 asks in steps, and often stops after the first:</p>
<ol><li><b>Is there a match at all?</b> If every match begins with the same letter, first search for that letter with a fast library function. Then the automaton runs. Most lines don’t fit, and are done.</li><li><b>Where does it end?</b> The automaton can say that too, if its states keep the order.</li><li><b>Where does it begin?</b> Turn the pattern round, <code>ab*c</code> becomes <code>cb*a</code>, and read backwards from the end.</li><li><b>What did the groups match?</b> Only now the slower engine runs, and only on the short piece that was found.</li></ol>
<p>This is a pattern for design that you will see again: first the cheap question that settles most cases, then the expensive one for the few that are left. The filter in front of a table in E1 is the same idea.</p>
<p>It has a price. In measurements that Cox published in 2010, RE2 needed 2 to 4 times as long as the backtracker PCRE to prepare a pattern, and was 4 to 7 times slower on a tiny text with a difficult pattern. On long texts it was faster, and it was never extremely slow.</p>
${tryit('Your program checks a million short lines with the same pattern. What should it do only once?', 'Translate the pattern. And it should keep the states of the automaton from one line to the next, because the same ones occur again.')}

<h3>10. What no automaton can do</h3>
<p>Some engines know <code>\\1</code>: “here again what the first group matched”. With <code>^(a*)b\\1$</code> you can ask if the same number of letters a stands on both sides of the b. Can your automaton do that?</p>
<p>Suppose that it could, with 100 states. Feed it one a, two, three, up to 101 letters. There are more texts than states. So two of them, say 5 and 17 letters, end in the <b>same</b> state. From there it behaves the same for both. Now comes a b and five letters a. For the first the answer must be yes, and for the second no. But it gives the same one. So no such automaton exists, whatever the number of states.</p>
<p>That is why Go and RE2 don’t have <code>\\1</code>. Russ Cox adds that matching with such references is NP-complete (F4), so nobody knows a method that is always fast. Your <code>grep</code> in the lab looks at the pattern first, and takes the slow engine only if there is a reference in it.</p>
${tryit('Can an automaton check if brackets are balanced, such as (()())?', 'No, for the same reason. It would have to remember how many are open, and there is no limit to that number. For a fixed depth, such as at most 3, it can.')}

<h3>11. How you know it is right</h3>
<p>The checks make thousands of random patterns and compare your match and all groups with Python’s <code>re</code>. In parts 2 and 3 you also have two engines that work in completely different ways. If they agree on 10,000 random cases, a mistake in one of them is unlikely. For the speed, the text counts how often it is read, so the check doesn’t depend on your machine.</p>
<p>One thing is left out of the comparison: groups in rounds that match nothing, because engines differ there. The lab also doesn’t do capitals and small letters alike, <code>\\b</code> for the edge of a word, looking ahead, and characters that consist of several code points (S1).</p>

${work([
 '<b>Break the most important line.</b> In the program of section 6, remove <code>if pc in lst: return</code>, and write the program for <code>a*a*a*b</code>. How long does the list get after 10 letters?',
 '<b>Attack Python.</b> Measure <code>re.match("(a+)+b", "a" * n)</code> for n = 18, 20, 22, 24. Do it only on your own machine.',
 '<b>Look for danger.</b> Search a project of yours, or its libraries, for patterns with a star inside a star. Can you make one of them slow?',
 '<b>Three engines, one text.</b> Take a large text file and one pattern, and measure Python’s re, your engine and grep.'], [
 'Write the small program (split, jmp, char, match) for <code>(ab|c)*d</code> on paper, and follow it with the text <code>abcd</code>.',
 'Write ten patterns that you could need at work, such as a date or a number with a point. For each, one text that should fit and one that shouldn’t.',
 'Explain to somebody who doesn’t program why trying everything can take hours, although the text has only 30 letters.'])}
${talk(
 ask('How does a regular expression engine work?', 'The pattern is read into a tree. Then there are two families. A backtracker tries one way, and goes back to the last choice if it fails. It is simple and can do references, but may need exponential time. An automaton keeps all possible places at once, and needs at most pattern times text. By storing these sets as states, it gets down to one lookup for each character.', 'Which of the two does your language use? What can only the first do?'),
 ask('A single request keeps your web server busy for minutes. The profile shows a regular expression. What do you do?', 'First stop it: a limit for the length of the input and for the time. Then find the pattern. Usually it has a repetition inside a repetition, so that the same text can be divided in many ways. I rewrite it so that there is only one way, or I use an engine with a guarantee, such as RE2. And I add the bad input as a test.', 'Why don’t your tests find that? (They use inputs that fit, or fail early.)'),
 ask('How would you test a program like this?', 'Compare it with another one that does the same: random patterns and random texts against Python’s re, with a fixed seed. When they differ, I make the example smaller automatically. In addition a few cases by hand: an empty pattern, an empty text, a match at the very end. For the speed I count steps, not seconds, so that the test is the same everywhere.', 'What do you do if the trusted program is wrong?'))}
`});
}
