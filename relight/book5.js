// F1b as a book (CP-0050). See book1.js.
{
const { run, more, a, ask, OLD, box, c, tab } = window.BOOKKIT;
const o = OLD('F1b');

BOOK('F1b', {
why: `The processor that you built in F1 does one instruction, finishes it, and starts the next. Real ones don’t work like that. They have five or fifteen or two hundred instructions in the air at the same moment, and it’s your code that they’re juggling. In this module you open the same small processor again and look at one thing only, which is time: how long a gate takes, who keeps everybody in step, what happens when an instruction needs a result that isn’t there yet, and what goes wrong when several programs or several cores want the same memory. As you go you’ll write <code>pipeview</code>, which draws it. It follows the second half of MIT’s 6.004, and it needs F1. You don’t have to know any electronics.`,

order: '1 2 3 4 5 6 F1b-1 7 8 9 10 11 F1b-2 12 13 14 15 F1b-3 16 17 18 19 20 21 22 F1b-4 F1b-5 F1b-7 23 24 F1b-6 v',

lesson: `
<h3>1. Does the order matter?</h3>
<p>Here are three instructions. The first fetches a number from memory, the second adds one to it, and the third has nothing to do with either of them.</p>
${o.pre[0]}
<p>You know from F1 that memory is far away. So the second line stands there and waits for <code>a</code>. The third one doesn’t need <code>a</code>. It could have been done in the meantime, if only somebody had put it second.</p>
${o.pre[1]}
<p>Six steps or four, and the results are the same. Read the two programs side by side and you’d say it makes no difference which one you write. It’s a third of the time.</p>
<p>So who puts them in the better order? Sometimes you do, more often the compiler does, and in a big processor the hardware does it by itself while your program runs. To see how any of them can, we’ll have to go back down to the gates once more, because so far I’ve been pretending that they answer at once.</p>

<h3>2. Why there are only two values</h3>
<p>First, though, a question that you may have asked yourself in S1. A wire carries a voltage, and a voltage can be anything. 0.62 volts could simply mean 0.62. Why throw all of that away and use only two values?</p>
${o.pre[2]}
<p>Every station on the way adds a little error. In the first row the errors pile up, and after a hundred stations the number is something else, and there’s nothing in it that tells you what it was. In the second row each station asks itself “was that meant to be a 0 or a 1?” and sends out a fresh one. The error is thrown away before it can grow.</p>
<p>For that to work, each part has to be stricter with what it sends than with what it accepts. Say it takes anything up to 0.8 volts for a 0, and promises never to send more than 0.3. Then half a volt of noise can get in on the way, and nothing happens. That half a volt is called the <b>noise margin</b>. It’s a good rule for programs too: be careful with what you send and patient with what you get.</p>
<p>What kind of part can clean up a voltage like this? A switch. In the usual technique there are two kinds of <b>transistors</b>, and one of them closes when its input is 1, the other when it’s 0. A NAND is four of them, two in a row that pull the output down when both inputs are 1, and two side by side that pull it up otherwise. An AND is a NAND and two more transistors to turn it back round, and that’s why the factory likes NANDs.</p>

<h3>3. The longest way through</h3>
<p>When the output of a gate changes, the wire behind it has to be filled up with charge or emptied. That takes time. Not much, but it’s where all the time in a computer goes. Say one nanosecond for each gate, since that’s easy to count.</p>
<p>Put three gates in a row and the last one can’t be right before the second is, and the second not before the first. Three nanoseconds. Put three side by side and it’s one. So if you want to know how long a circuit takes, don’t count its gates. Look for the longest way from any input to the output, and add up what’s on it. This is the <b>propagation delay</b>, and after that time the answer is certain to be there.</p>
<p>There’s a second number that beginners leave out. After an input has changed, the output goes on showing the <i>old</i> answer for a little while. For how long can you count on that? For as long as the <i>shortest</i> way takes. That one is called the <b>contamination delay</b>, and it seems a strange thing to want to know. In a few pages it’ll break a circuit.</p>

<h3>4. In a row or in a tree</h3>
<p>You have sixteen inputs and want to know whether all of them are 1. Your gates take two inputs each, so you need fifteen, however you do it. You can string them up in a row, each one waiting for the one before. Or you hold a tournament: eight gates in the first round, then four, two, one.</p>
${o.pre[3]}
<p>The same fifteen gates, and four rounds in place of fifteen. With a thousand inputs it’s ten rounds against a thousand. It’s the phone book, upside down.</p>
<p>You can use it whenever it doesn’t matter how you put the brackets. Adding a million numbers with eight helpers: each adds up his pile, then they pair off. It even works for the carry in our adder, which looks hopeless, since every column waits for the one to its right. The trick is to ask each block of columns something that it can answer without waiting. Will you make a carry by yourself, like 7 + 5? Or would you pass one on if it came, like 4 + 5? Every block can say that at once, two neighbors can combine their answers, and so you’re back to a tournament. With 64 bits, the ripple adder from F1 takes 132 gate delays when it’s built from NANDs, and this one takes 23. It’s known as a <b>carry-lookahead</b> adder.</p>

<h3>5. From a table to a circuit</h3>
<p>Up to now you’ve found circuits by being clever. There’s also a way that works without. Write down the table of what you want. For each row that should give a 1, make an AND that’s 1 for exactly this row. Then OR them all together. It’s called a <b>sum of products</b>, and it’s always right.</p>
<p>It’s also larger than it has to be. Say the rows 010 and 011 both give a 1. They only differ in the last place, so the last place doesn’t matter, and one AND will do for both of them: 01–, where the dash means “whatever”. Join rows like that as long as you can. What can’t be joined any further is called a <b>prime implicant</b>, a big name for a small thing. Then pick as few of them as you need to cover every 1.</p>
${box('Try it: a light with two switches is on when exactly one of them is on. Write it as a sum of products.', 'The rows are 01 and 10. So: (not x and y) or (x and not y). They differ in both places, so there’s nothing to join. It’s XOR.')}
<p>You’ll write this in the lab, and it’s a nice little search problem. But the smallest circuit has a flaw, and you’d never find it by looking at the table.</p>

<h3>6. The flicker</h3>
<p>Take the mux from F1. If s is 0, show a, and if s is 1, show b. The smallest sum has two terms, one for each case. Now let a and b both be 1, and switch s over. The output was 1 and should be 1. Watch it happen:</p>
${o.tab[2]}
<p>The first term has already let go and the second hasn’t caught it yet. For a moment nobody’s holding the output up, and it drops to 0. Nothing in the table says so. The table only knows before and after.</p>
<p>You repair it with a third term that the table doesn’t need: “a and b are both 1, whatever s is”. It holds on while the other two change places.</p>
<p>Usually nobody cares, since nobody looks at the output before the time is up. But if you use such a signal to start something, it’ll start twice. You’re going to meet this again, far from any hardware, in P2, when one thread has let go of something and another hasn’t taken it yet. There it’s called a race.</p>

<h3>7. A bit that stays</h3>
<p>Everything so far forgets. Take the inputs away and the answer’s gone. So how do you get gates to remember something?</p>
<p>Take the mux again and lead its output back into its own input a. While s is 0, it shows a, and a is what it’s showing. It holds on to itself. Set s to 1 and it takes the new value from b, set it back, and it holds that. One bit of memory, made of a loop. It’s called a <b>latch</b>.</p>
<p>While s is 1, a latch is an open door. Put ten of them in a row, all opened by the same signal, and a new value runs straight through all ten. You wanted it to go one step. Ships have the same problem on a canal, and they solve it with two gates that are never open at the same time. So put two latches behind each other, one open when the clock is 0 and the other when it’s 1. That pair is a <b>register</b>. It takes in a value at one single moment, when the clock goes from 0 to 1, and shows it until the next time.</p>
<p>That’s what the clock is for. Between two ticks everything may flicker as much as it likes. At the tick, everybody takes a photograph, and it had better be finished.</p>

<h3>8. Two deadlines</h3>
<p>A photograph needs people to stand still, for a moment before the click and for a moment after. For a register these are called the <b>setup time</b> and the <b>hold time</b>. Now look at two registers with some logic between them, and see what has to be true.</p>
<p>The new value has to get there in time. The first register shows it, the logic works on it, and then it has to stand still:</p>
${c(`register + longest way + setup <= one tick`)}
<p>If the register takes 1 ns, the logic 6 and the setup 1, then a tick can’t be shorter than 8 ns. That’s 125 million ticks a second.</p>
<p>And the new value mustn’t get there too <i>early</i>. If the way is very short, it arrives while the next register is still holding its breath over the old one, and the photo is ruined:</p>
${c(`register + shortest way >= hold`)}
<p>Look for the tick in that second line. It isn’t in there. If the first line fails you can run the clock more slowly and sell the chip for less. If the second one fails, no clock in the world will help. Somebody has to put in a few gates that do nothing except waste time. That’s what the strange shortest way was for.</p>

<h3>9. What do you have to remember?</h3>
<p>A lock with a keypad opens when somebody types 1, 3, 3, 7. What does it have to remember? You might say, everything that was typed. It needs far less. It only has to know how much of the code is right so far: nothing, 1, 13, 133, or open. Five situations.</p>
<p>A situation like that is a <b>state</b>. A register holds which one it is, and a bit of logic works out the next from this one and the key that was pressed. It’s called a <b>finite state machine</b>, and you can draw it, with a circle for each state and an arrow for each key.</p>
${o.pre[4]}
<p>This one tells you whether a number of any length can be divided by 3, and it has three states. It doesn’t remember the number. It remembers the only thing about it that matters. Most of the skill is in finding that.</p>
<p>When you draw one, check that every circle has an arrow for every key. If there are two for the same key, you’ve contradicted yourself. If there’s none, then nobody’s decided what should happen, and it’ll happen one day. Do it for the order in your shop as well: what if somebody cancels it after it’s been shipped?</p>

<h3>10. The same thing twice</h3>
<p>Machines that have grown over the years have states that are really the same one under two names. You could leave one out, if you could prove that nobody would ever notice from the outside.</p>
<p>Here’s how you find them. Put all states with the same output into one group. Then look at each group: if, for some key, two of its members go to different groups, they can be told apart, so split them up. Go on until nothing splits any more. Whoever’s still together is the same.</p>
<p>The other way round it’s a question about testing. Two machines, and you want the shortest row of keys that shows that they’re different. The lecture says that if a machine has k states, k keys are enough, because by then you can have reached every one of them. I tried it on 200,000 pairs of machines with three states. Thirty-seven of them were still the same after three keys and showed the difference on the fourth. Getting into a state isn’t the same as noticing that you’re in it. The same goes for your own tests. Having run every line doesn’t mean that you’d have noticed if one was wrong.</p>
<p>One thing no machine can do is decide a photo finish. If somebody presses a button at the very moment of the tick, the register is asked to choose between 0 and 1 for something that’s neither, and it can hang in the middle like a ball on top of a hill. It’ll fall to one side, and nobody can tell you when. Engineers put another register or two behind it and give it time. The chance that it’s still up there gets smaller very quickly, and never quite reaches zero.</p>

<h3>11. Doing the laundry</h3>
<p>Your washing machine takes half an hour and the dryer an hour. The first load is in the dryer. Is the washing machine standing empty? Of course not, you’ve put in the second. You’ve been building pipelines since you moved out.</p>
<p>There are two times to keep apart here. How long does one load take, from the basket to the closet? That’s the <b>latency</b>, an hour and a half. And how often is one finished? That’s the <b>throughput</b>, one every hour. The pipeline didn’t make the first any better. It made the second better.</p>
<p>In a circuit you do it by putting registers in the middle, so that the front half can start on the next job while the back half is still busy with this one. Two parts take 20 ns side by side, and a third takes 25 after them. Without a register you get a result every 45 ns. With one, the clock ticks every 25, since it has to wait for the slowest part, and you get a result at every tick. A single result now takes two ticks, 50 ns. It got a little worse so that everything together could get better.</p>
<p>Can you cut it finer and finer? Each register takes some time too. Cut 20 ns into ten pieces with registers of 1 ns, and a tick is 3 ns. Cut it into forty and it’s 1.5. Four times the trouble, twice the speed, and you’ll never get below 1.</p>
${box('Try it: four loads, washer 30 minutes, dryer 60. How long one after the other, and how long as a pipeline?', '4 · 90 = 360 minutes one after the other. As a pipeline the dryer decides: 30 + 4 · 60 = 270. Buy a second dryer and a new load can start every 30 minutes: 90 + 3 · 30 = 180.')}
<p>There’s one way to get it wrong. On every way from the front to the back there must be the same number of registers. If one way has fewer, a number from the second job meets one from the first. No alarm goes off. The answer is just wrong.</p>

<h3>12. Why your clock says 3 GHz</h3>
<p>In 1995 a processor ticked a hundred million times a second. By 2004 it was three billion. Then it stopped. The laptop that you buy today doesn’t even tick twice as fast. What happened?</p>
<p>It got too hot. Each time a wire goes up and down again, a tiny bit of charge is lost, and it turns into heat:</p>
${c(`power = ticks * wires that change
        * charge per wire * voltage²`)}
<p>A billion ticks, a hundred million wires, a millionth of a billionth of a farad each, and one volt. That makes a hundred watts, on something the size of a fingernail. A light bulb, and you want to put it on your lap.</p>
<p>The voltage counts twice, so for years they simply lowered it a little with each generation, and got their faster clock for free. At some point the transistors no longer closed properly at such low voltages, and it was over.</p>
${box('Try it: lower the voltage and the clock by 20 percent each. How much power is left?', '0.8 · 0.8 · 0.8 = 0.512, about half. So for the power of one fast core you get two slower ones, and together they can do 1.6 times the work, if the work can be divided. That’s why there are eight cores in your phone.')}
<p>So all the speed since then had to come from somewhere else: more work in every tick, and more processors beside each other. The rest of the module is about those two, and about what they ask of you.</p>

<h3>13. What a compiler writes</h3>
<p>Before we put instructions into a pipeline, look at where they come from. How does <code>(a + b) * c</code> turn into them?</p>
<p>The simplest compiler has a pattern for everything. For a sum it says: work out the left side into a register, work out the right side into another, add the two. If the left side is itself a sum, use the pattern again. That’s all. You’ll write one in the lab, and it’s about thirty lines.</p>
<p>What comes out is right, and it’s clumsy, because the pattern for one piece doesn’t know what the piece before it did. It stores a variable in memory and on the next line fetches it back. I counted, for a loop that adds up some squares:</p>
${o.tab[3]}
<p>How do you get from the first row to the second? With a lot of small steps, none of them clever. Work out what’s constant. If a value is still in a register, don’t fetch it again. Throw away what nobody reads. Take out of the loop what’s the same every time round. Do all of that again and again until nothing changes any more. Every step is easy and leaves the meaning alone, and in the end 194 ticks have become 58.</p>
<p>It’s a good way to work on your own programs. Get it right first, however ugly. Then make it better in steps so small that you can check each one.</p>

<h3>14. Five at once</h3>
<p>Now the laundry, with instructions. The work for one is cut into five pieces: fetch it, read the registers, calculate, use the memory, write the result. There are registers in between, so five instructions can be in there at the same time, each at a different station. The tick only has to be as long as the slowest station.</p>
<p>It sounds perfect. Then this comes along: <code>ADD(R1,R2,R3)</code> puts a sum in R3, and the very next instruction, <code>SUB(R3,R4,R5)</code>, wants R3.</p>
${o.tab[5]}
<p>SUB reads its registers in tick 3. ADD writes R3 at the end of tick 5. So SUB gets whatever was in R3 before, and it doesn’t know that anything’s wrong. This is a <b>data hazard</b>.</p>
<p>There are three things you can do about it, and they’re the same three in a database, in a web page, and in an office. You can <b>wait</b>. SUB stands still for three ticks until R3 is there. You can take a <b>shortcut</b>: the sum already exists at the end of tick 3, inside the ALU, and only hasn’t been filed yet. So lay a wire from there straight to SUB, and nobody waits at all. It’s called <b>bypassing</b>. Or you can <b>guess</b>, go ahead, and throw the work away if it was wrong.</p>
<p>The shortcut has a limit, and it’s the program from the first page. A load only has its value after the trip to memory. No wire helps you to something that doesn’t exist yet. If the next instruction needs it, two ticks are lost, and all you can do is find something useful to put in between.</p>

<h3>15. Guessing which way it goes</h3>
<p>The third answer, guessing, is what they do with branches. By the time the processor knows that it should jump, it has already fetched the instruction after the branch. What should it have done, stood still? It guesses “we won’t jump”, carries on, and if it was wrong it throws that one instruction away. One tick lost.</p>
<p>In a big processor with fifteen stations it’d be fifteen, so they put real effort into guessing. They keep notes on every branch, on what it did the last few times. A loop that goes round a thousand times is guessed right 999 times. According to the lecture they’re right more than 95 times in 100. (There’s a famous question on the internet, why it’s faster to go through a sorted array than an unsorted one. It’s this. In the sorted one the branch is easy to guess.)</p>
<p>Add it all up and the time that a program takes is three numbers multiplied:</p>
${c(`instructions
  * ticks for each, on average
  * length of a tick`)}
<p>You and your compiler decide on the first. The people who build the processor decide on the last. The one in the middle you decide together, and most people have never heard of it.</p>
${more(`${a('https://ocw.mit.edu/courses/6-004-computation-structures-spring-2017/pages/c15/', 'MIT’s lecture 15')} has slides that move, one for each hazard.`)}

<h3>16. The address that isn’t real</h3>
<p>So far there’s been one program. On your computer there are a few hundred. Every one of them believes that the whole street belongs to it, and two of them are using house number 4100 at this moment. Why don’t they get in each other’s way?</p>
<p>Because it isn’t the real number. A program only ever uses <b>virtual</b> addresses, and the processor translates each one, every time, on the way to memory. The street is cut into pieces of 4,096 houses, called <b>pages</b>, and for each program there’s a table: “your page 1 is really piece number 3”. Within the page nothing changes.</p>
<p>House 4100 is number 4 on page 1. In my program page 1 is in piece 3, and in yours it’s in piece 812.</p>
${o.pre[5]}
<p>And if you try to read a page that isn’t in your table? You can’t even say where my memory is, let alone read it. That’s what keeps the programs on your computer apart. It isn’t good behavior.</p>

<h3>17. A page that’s out</h3>
<p>The table can also say: that page exists, but it isn’t here right now. In the program on the last page that was “page fault”. The processor stops the instruction in the middle, calls the operating system, and the system gets the page from the disk, writes it into the table, and lets the instruction try again. Your program doesn’t notice a thing, except that this one access took about a hundred thousand times as long.</p>
<p>It’s the cache from F1 with other prices. If there’s no room, the page that wasn’t used for longest has to go. And it had better not happen often. When a computer has too many programs open and the disk light stays on, it’s doing almost nothing but this.</p>
<p>Did you notice the catch? The table is in memory too. So every access would need two, one for the table and one for the thing itself. The processor keeps the last few translations at hand in a tiny cache of their own, the <b>TLB</b>. A program that hops around among thousands of pages keeps missing in there, and gets slow even though its data is in the cache. When you see a performance curve that you can’t explain with the caches, look there.</p>
${more(`${a('#res-C1', 'C1')} has you build these tables, with the trick that makes starting a process cheap.`)}

<h3>18. Who goes first</h3>
<p>Your sound card has to be fed within ten milliseconds or you hear a click. The backup can wait. When several jobs share a processor, some have a <b>deadline</b>, and for those the average is no use to anybody. You need to know the worst that can ever happen.</p>
<p>Give each job a rank, and let a more important one interrupt a less important one. The worst case for a job is when everything arrives at the same moment. Then its time is made of its own work, and all the more important work that comes in while it’s going on:</p>
${c(`w = own work
    + for each more important job:
      (how often it comes during w) * its work`)}
<p>There’s w on both sides. You can’t solve it, but you can sneak up on it. Start with only its own work. See who comes in during that time, and add them. Now it takes longer, so perhaps somebody else comes in. Go round until it stops changing.</p>
${o.pre[6]}
<p>The keyboard has 0.8 ms of work and takes 3.0. Who should be first? The job with the shortest deadline. If any fixed order works at all, that one does. I tried it on 126,000 made-up cases and it held.</p>
<p>But don’t think that you’re safe because the processor isn’t busy all the time. One job needs 7 ms out of every 12, another 3 out of every 9. That’s 92 percent, there’s time to spare, and no fixed order keeps both deadlines. Work it out if you don’t believe it.</p>

<h3>19. The camera and the encoder</h3>
<p>One program makes something and another uses it up. A camera and an encoder, with a shelf between them that holds eight pictures. If the shelf is full, the camera has to wait. If it’s empty, the encoder does. How do they tell each other?</p>
<p>With a counter that one can wait at. <code>wait</code> takes one away, and if it’s 0 it stands there until it isn’t. <code>signal</code> adds one. Edsger Dijkstra thought it up in the sixties and called it a <b>semaphore</b>, after the railway signal. You need two of them here. One counts the pictures on the shelf, and the other counts the free places.</p>
${o.pre[7]}
${o.pre[8]}
<p>With two cameras there’s a third semaphore, so that only one of them has a hand on the shelf at a time. It’s like the key to the bathroom in a café. And now it matters in which order you do things. Suppose that the encoder takes the key first and then waits for a picture. The shelf is empty. The camera has one, but it can’t get in, because the encoder has the key. The encoder’s waiting for the camera, the camera’s waiting for the encoder, and there they stand until somebody turns off the power.</p>
<p>That’s a <b>deadlock</b>. First wait for what you need, and only then take the key. And if you ever need two keys, let everybody take them in the same order.</p>

<h3>20. Two copies of the truth</h3>
<p>Now two processors, each with its own cache. Both have read x and both have a copy that says 5. One of them changes its copy to 6. The other goes on seeing 5, and nothing tells it that this is old news.</p>
<p>So the caches have to talk. The rule they follow is short: any number may read, or one may write. Before I change my copy, I tell everybody else to throw theirs away. If you want x again you have to ask, and then you get my 6.</p>
<p>Shouting to everybody costs time, so each cache writes a letter beside every line, to know when it can keep quiet:</p>
${o.tab[6]}
<p>From the first letters you get the name of the method, <b>MESI</b>. Follow one line through it. A reads x and nobody else has it, so A has an E. A changes it, without a word to anyone, and has an M. B reads x, A hands over the new value, and both have an S. B changes it, so A must throw its copy away: B has an M, A an I.</p>
<p>What’s the E good for? Most data is only ever used by one core, which reads it and then writes it. With the E it can do that without telling anyone. Without it, every first write would mean a shout.</p>

<h3>21. Neighbors who don’t know each other</h3>
<p>Caches don’t move single numbers, they move whole lines of 64 bytes. And that has a consequence that has cost people weeks of their lives.</p>
${o.pre[9]}
<p>Two cores, each adding to a counter of its own. Nobody shares anything. If the two counters happen to lie in the same line, then every time one core writes, the other one’s copy of the line is thrown away, and with it a counter that hadn’t changed. Two misses in one case and two thousand in the other. It’s called <b>false sharing</b>, and on a real machine it can make a program with eight threads slower than the same program with one.</p>
<p>The repair is almost silly. Leave 64 bytes between the counters. Or let each thread count in a variable of its own, and write the result into the shared array once, at the end.</p>
<p>There’s one more thing that several cores do to you. A writes x and then reads y. B writes y and then reads x. Both start at 0. Can both of them read 0? If you go through it by hand, somebody’s write came first, and the other one should have seen it. On real machines both can read 0, because a processor doesn’t like to wait for a write to be finished before it reads something else. X2 goes into it, and shows how you forbid it in the places where it matters.</p>

<h3>22. A thousand cores</h3>
<p>Your program takes 100 seconds. 90 of them can be divided up, 10 can’t. You buy a machine with 16 cores. The 90 seconds become 5.6, the 10 stay 10, and it takes 15.6. That’s six times as fast, for sixteen times the machine. With a million cores, the 90 become nothing and the 10 are still 10. It never gets ten times as fast.</p>
<p>This is <b>Amdahl’s law</b>, after Gene Amdahl, who made the argument at a conference in 1967.</p>
${run('How much faster with 4, 16 and 1000 cores?', `
def gain(divisible, cores):
    alone = 1 - divisible
    shared = divisible / cores
    return 1 / (alone + shared)

for part in (0.90, 0.99, 0.999):
    print(part, [round(gain(part, n), 1)
                 for n in (4, 16, 1000)])
`)}
<p>Look at the last number in each row. With 99 percent divisible, a thousand cores make it 91 times as fast. So before you ask for more machines, find out what the part is that can’t be divided. It’s nearly always the better place to spend a week.</p>

<h3>23. What no program can do</h3>
<p>You’ve seen how far one can get by adding states. How far can one get at all?</p>
<p>A machine with a fixed number of states can’t check whether all the brackets in a text are closed. It would have to count, and there’s no limit to how far. Give it a memory that can grow and it can. And once it has that, something remarkable happens: it can imitate any other machine, if you give it a description of that machine as data. That’s why you could buy one computer and not a different one for each program.</p>
<p>Is there something that it can’t do? There is, and it’s something you’d like to have. Suppose that somebody sells you a function, <code>halts(program, input)</code>, which tells you whether a program will ever finish. Then write this:</p>
${o.pre[10]}
<p>What does <code>odd(odd)</code> do? If it finishes, then <code>halts</code> said that it would, and so it runs forever. If it runs forever, <code>halts</code> said it wouldn’t finish, and so it finishes. It can’t do either. The only way out is that the function you bought doesn’t exist. Alan Turing found this in 1936, before there was a computer to try it on.</p>
<p>So no tool will ever be able to tell you, for every program, whether it finishes, whether a line is ever reached, or whether two programs do the same. The tools that you use have made their peace with it. Some say “I don’t know”. Some raise a false alarm now and then. And some, like the compiler for Rust, forbid programs that they can’t judge, including a few good ones.</p>

<h3>24. Saying it out loud</h3>
${ask('What’s a deadlock, and how do you prevent it?', 'Two or more are waiting for each other in a circle, each holding something that another one needs. With two locks: one thread has A and wants B, the other has B and wants A. I prevent it by always taking locks in the same order, so that no circle can form. I also keep the time in which I hold a lock short, and never wait for something else while I have one. A timeout doesn’t prevent it, but it gets you out.', 'How would you find one in a running system? (Look at what every thread is waiting for.)')}
${ask('We doubled the cores. Why isn’t it twice as fast?', 'There’s a part of the work that can’t be divided, and it takes as long as before. If that’s 10 percent, it can never get more than ten times as fast, whatever we buy. Then there are the costs of sharing: waiting for locks, and cache lines that travel back and forth, sometimes only because two unrelated counters lie next to each other. I’d measure with 1, 2, 4 and 8 threads and see where the curve bends.', 'How would you tell a lock from false sharing? (Move the counters 64 bytes apart. If that helps, it was the line.)')}
${ask('What’s virtual memory good for?', 'Each program gets its own addresses, and the hardware translates them with a table. So programs can’t see each other’s memory, each one can be written as if it were alone, and the pieces can lie anywhere. It also lets the system keep pages on disk that aren’t needed, load a file only when it’s touched, and share one copy of a library between programs. The price is the translation, which is kept cheap by the TLB.', 'What happens at a page fault? Why can a program get slow although it has enough memory?')}`,

project: { name: 'pipeview', goal: 'A tool that draws what a processor does in each clock tick, and why it has to wait.', stages: [
 ['l1', 'nobody waits', `<p>Start with the easy picture. Every instruction begins one tick after the one before it, and nobody has to wait for anything.</p>${run('In which tick is the third one finished?', `
program = ['LD(R1,0,R2)',
           'ADD(R2,R3,R4)',
           'SUB(R5,R6,R7)']
stages = 'FDXMW'
for i, line in enumerate(program):
    row = ['.'] * i + list(stages)
    print(line.ljust(14), ' '.join(row))
print('ticks:', len(program) - 1 + 5)
`)}<p>F fetches, D reads the registers, X calculates, M goes to memory and W writes the result. You’ll find out why it’s cut up like that in a while. For now make it a file, <code>pipeview.py</code>, that reads a program with one instruction on each line.</p>`, ['It draws a file with ten instructions.', 'I can say how many ticks n instructions take if nobody waits.']],
 ['l13', 'who needs whom', '<p>Before your tool can say who has to wait, it has to know who needs what. Write a function that takes <code>ADD(R2,R3,R4)</code> apart: it’s an ADD, it reads R2 and R3, and it writes R4. Careful with <code>LD(R1,0,R2)</code>, which reads only one register, and with a store, which writes none.</p><p>Then print, for each instruction, which earlier one it’s waiting for. No picture yet.</p>', ['It takes an ADD, a load, a store and a branch apart correctly, and there are tests for it.', 'I found all the dependencies in five instructions by hand, and the tool agrees.']],
 ['l15', 'the dashes', '<p>Now the waiting. For each instruction, find the first tick in which it can read its registers. Two things have to be true: whatever it needs has been written, and the instruction before it has moved on, since nobody can overtake. Fill the time in between with dashes.</p><p>Do the three lines from the first stage on paper before you run it. SUB doesn’t need anything from the others, but it’s stuck behind ADD. Compare the number of ticks with part 3 of the lab. If they’re different, look at which tick a register can be read in after it’s been written. That’s a decision, and it should be in your README.</p>', ['The picture of the three lines agrees with the one on my paper.', 'The README says in which tick a written register can be read.', 'For every dash I can name the instruction that causes it.']]] },

tasks: {
'F1b-1': { title: 'Lab, part 1: gates take time', task: 'You get a circuit as a list of gates and work out its longest and shortest way. Then you write the search for the smallest sum of products, and find the places where it flickers.</p><p>A term is a text such as <code>1-0</code>. To find the ones that can’t be joined any more, join every pair that differs in one place, and mark the ones you’ve used. Whatever never got used is one of them. Do the rows 1, 3, 6 and 7 of three bits by hand first. It’s the mux.',
  hints: ['delays: calling yourself is the natural way, and Python gives up at a depth of 1,000. Can you keep your own list of what’s still to do?', 'For the smallest sum, start with the row that the fewest terms cover. One of them has to be in it.', 'If what you’ve got so far is already as large as the best you’ve found, you can stop going down that road.'],
  done: ['4 of 4 for part 1.', 'I did the mux on paper: its table, its three terms, and which one of them stops the flicker.'] },
'F1b-2': { title: 'Lab, part 2: clocks, states and pipelines', task: 'How short can a tick be, and does anything arrive too early? Then the machine with the states that are the same twice, the shortest test that tells two machines apart, and cutting a circuit into a pipeline.</p><p>Draw the lock with 1337 before you start, and give one of its states a twin. Then do the splitting into groups by hand and see the twins stay together.',
  hints: ['smallest: first throw out the states that nobody can reach. Then split groups until their number stays the same.', 'tell_apart: let both machines run side by side. What’s a state of the pair? And which search finds the shortest way?', 'pipeline: put each part as early as it can go. What do you have to know about its inputs, besides which stage they’re in?'],
  done: ['4 of 4 for part 2.', 'I can explain what it means when a value arrives too early, and why a slower clock doesn’t help.', 'I followed two machines with 3 states on paper that need 4 keys to be told apart.'] },
'F1b-3': { title: 'Lab, part 3: a compiler and a pipeline', task: 'First a small compiler that turns a little language into Beta instructions. Then <code>cycles</code>, which says how many ticks a pipeline needs for them. And then <code>reorder</code>, which finds a better order by itself, like the one on the first page.</p><p>Give the compiler two functions, one for expressions and one for statements. The one for expressions is told which register the answer should go in, and may use every register above it. Do <code>(a + b) * c</code> by hand like that first.</p><p>For <code>cycles</code> you don’t need to act out all five stations. For each register, note the first tick in which it can be read, and for each instruction the tick in which it gets to move on.',
  hints: ['The test of a loop is better placed after its body. How do you get into the loop then?', 'Labels have to be different in the whole program, also when one loop is inside another.', 'reorder: what exactly has to stay the same? Write a function that describes it, and compare the two orders with it.'],
  done: ['3 of 3 for part 3.', 'I wrote out what my compiler makes of <code>a = a + 1</code>, and I can say which of those instructions could go if a had just been stored.', 'For a loop of my own I counted the ticks by hand, with and without the shortcut, and <code>cycles</code> agrees.'] },
'F1b-4': { title: 'Lab, part 4: sharing', task: 'Three things in one part. The translation of addresses, with a TLB, page faults, and somebody who has to go when it’s full. The worst time for each job, by sneaking up on it. And the four letters, with several caches that shout at each other.</p><p>One to start with: address 4,100, with pages of 4,096. That’s page 1, number 4. If page 1 is in piece 3, then it’s really 3 · 4,096 + 4 = 12,292.',
  hints: ['VirtualMemory: which two lists are kept in the order of last use? One access moves the page in both.', 'strong_order: stop as soon as a time is longer than its deadline, or it may grow forever.', 'Coherent: on a read miss, what happens to a line that somebody else holds as E?'],
  done: ['3 of 3 for part 4, and <code>python3 check_machlab.py all</code> passes ten times in a row.', 'I ran the two counters through my caches, once on the same line and once on two.', 'I worked out the longest time of all three jobs in the example by hand, with every round.'] },
'F1b-5': { title: 'With a pencil', task: 'Twenty-two questions on time, states, pipelines and sharing. Draw a lot. For the ones about timing, draw the way from register to register and write each number where it belongs. For the pipeline, draw the table with a row for each instruction.</p><p>A small one first. A part takes anything up to 1.0 V for a 0 and sends at most 0.2. So there’s 0.8 V of room for noise.',
  hints: ['For the pipeline, one row for each instruction and one column for each tick.'],
  done: ['I got all 22 in the end, and wrote a line about each one that I had wrong.'] },
'F1b-7': { title: 'For your GitHub: finish pipeview', task: 'You have the picture, and it knows who waits. This is what it should look like:', teach: `
<pre>
$ python3 pipeview.py loop.txt
               1 2 3 4 5 6 7 8 9
LD(R1,0,R2)    F D X M W
ADD(R2,R3,R4)    F - - D X M W
SUB(R5,R6,R7)      F - - D X M W
2 ticks lost: ADD waits for R2
</pre>
<p>In this picture a register can be read in the same tick in which it’s written. LD writes R2 in tick 5, so that’s when ADD can read it, two ticks later than it would have liked.</p>
<p>Now add an option that passes results on early, and one that shows how many ticks it saved. And then the best part: let it try other orders and tell you which one’s shorter. That’s the first page of this module as a tool, and you can put your own loops into it.</p>
<p>If you apply for anything close to performance, games, or systems, bring this along. Say what a hazard is, turn the laptop around, and show them one.</p>`,
  hints: ['For each instruction find the first tick in which all it needs is ready. The whole picture follows from that.', 'Nobody can overtake the one in front.'],
  done: ['It draws five small programs correctly, and I had worked out two of them by hand first.', 'The rules of my processor are in the README: who reads when, who writes when, and when a result can be used.', 'The number of ticks is right, with and without passing results on early.', 'I can explain with a picture of my own why a jump costs time.'] },
'F1b-6': { title: 'Eight threads, and it got slower', task: 'A colleague has a program that counts the words in 8 files. He’s changed it so that 8 threads work at the same time, and each thread adds to its own place in one array of 8 numbers. On 8 cores it’s slower than it was before. He’s about to ask for a machine with a faster clock.</p><p>Write him a page that saves him the money. Tell him what’s probably going on, how he can check it with one small change, what else it could be, and what a faster clock would do for him. Draw the eight counters, eight bytes each, before you start, and draw the 64 bytes around them.',
  hints: ['How many bytes does a line have, and how many does a counter?', 'What would he have to measure to find out that you’re wrong?'],
  done: ['I wrote it first and marked it afterwards.'] }
}
});
}
