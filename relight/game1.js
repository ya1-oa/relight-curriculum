// Games and the last steps, written from the first line to the last (CP-0046): K1 quests, K4 buildings, J1 Unity, J2 Unreal, J3 Roblox, J4 games over a network, Z2 open source, D0 the test.
{
const { more, a, run, js, sh, code, ask, tryit, talk, work, tb } = GROW, eq = t => `<div class="scroll eq"><span>${t}</span></div>`;

/* ---------- K1 ---------- */
Object.assign(window.RES.K1, {
why: `In your Minecraft world “Petals &amp; Peril” there are quests that go on although nobody is there: “You have spoken with Bramble!”, and there is no Bramble far and wide. Where does that come from? Usually the program believes a note (“is present: yes”) in place of looking. In this module you build a quest system that <b>looks</b>, that finds dead ends before a player does, and that gives a reward exactly once, even if the server crashes at the worst moment. The ideas are from 6.042J, chapter 5, and 6.033, lectures 15 and 16. You build it as a simulation in JavaScript. We haven’t checked the code of the game itself.`,
lesson: `
<h3>1. A quest is a state machine</h3>
<p>“Find the herbalist.” “Bring her three sage.” “Done.” These are <b>states</b>, and you go from one to the next when something happens (P4). But not always: only if a <b>condition</b> is fulfilled, the <b>guard</b>. “Speak with her” counts only if she is really there.</p>
<p>And now you can <b>prove</b> something, as in F2a. Say: “Whoever is past the first state has spoken with her while she was present.” It is true at the start. If each transition keeps it true, it is always true. So go through the list. One transition with a weak guard, and you have found the bug, by reading.</p>

<h3>2. Ask the world</h3>
<p>There are two kinds of knowledge, and they look the same:</p>
<ul><li><b>What was:</b> “the player has finished step 2.” Only your notes know that. Store it.</li><li><b>What is:</b> “she is alive, 3 blocks away, and the player has 3 sage in his bag.” Only the <b>world</b> knows that. Never store it. Ask, each time.</li></ul>
${js('Bramble has died. Which of the two versions gives the quest away?', `
const world = { mobs: { bramble:
    { alive: true, x: 3 } }, player: { x: 0,
    bag: { sage: 3 } } };
const notes = { present: true };  // written
                                  // earlier
const byNote = () => notes.present;
const byWorld = w => {
  const m = w.mobs.bramble;
  if (!m) return 'no idea';    // not loaded
  return m.alive &&
    Math.abs(m.x - w.player.x) <= 5;
};
console.log(byNote(), byWorld(world));
world.mobs.bramble.alive = false;
console.log(byNote(), byWorld(world));
delete world.mobs.bramble;
console.log(byNote(), byWorld(world));
`)}
<p>Look at the third case. If her area isn’t loaded, the answer isn’t “no” but “<b>no idea</b>”. Then nothing at all should happen, neither success nor “she is dead”.</p>
<p>An event is only a claim, too. “The player has entered the grove” perhaps arrives a second late, and he has long been elsewhere. So check the place again. And “has spoken” must say <b>with whom</b>. Otherwise a chat with a villager near Bramble counts as well.</p>

<h3>3. Problems you can find without playing</h3>
<p>A quest is a graph (F4). So a program can examine it before anyone plays:</p>
${js('Three mistakes are in this quest. Can you find them first?', `
const quest = { start: 'find', end: ['done'],
  go: { find: ['gather'],
        gather: ['return', 'lost'],
        return: ['done', 'rewrad'],
        lost: [], secret: ['done'],
        done: [] } };
const names = Object.keys(quest.go);
const reach = (from, next) => {
  const seen = new Set(from), todo = [...from];
  while (todo.length)
    for (const s of next(todo.pop()))
      if (!seen.has(s)) {
        seen.add(s); todo.push(s); }
  return seen;
};
const fwd = reach([quest.start],
  s => quest.go[s] ?? []);
const back = reach(quest.end, s =>
  names.filter(n => quest.go[n].includes(s)));
console.log('missing  :', [...fwd]
  .filter(s => !quest.go[s]));
console.log('never    :', names
  .filter(s => !fwd.has(s)));
console.log('dead end :', names
  .filter(s => !back.has(s)));
`)}
<p>A typing error, a state that nobody ever sees, and one from which there is no way to the end. The last one is the nastiest: the player notices it after three hours. You find it by searching <b>backwards</b> from the end.</p>
<p>What this check doesn’t see: a transition that exists and is still impossible, for example because nowhere in the game is there any sage.</p>

<h3>4. Exactly once</h3>
<p>At the end two things happen: the quest goes on, and there is a reward. The server crashes exactly in between:</p>
${tb(['Order', 'After the crash'], ['first save, then give', 'the reward is <b>lost</b>'], ['first give, then save', 'the step repeats, and there is a <b>second</b> reward'])}
<p>So no order is right! The solution is the one from C3: first write down what you <b>intend</b>, in a single step. Then do it. Then cross it out. After a crash, look at the note and finish it. And so that a gift which was already made isn’t given again, each has a <b>name</b>, and the bag remembers the names:</p>
${js('The server crashes at every possible place. How many coins are there each time?', `
const play = crashAt => {
  const disk = { state: 'return', plan: null };
  const bag = { coins: 0, seen: [] };
  let n = 0;
  const step = f => {
    if (n++ === crashAt) throw 'crash';
    f();
  };
  const finish = () => {
    if (!disk.plan) return;
    const { name, coins } = disk.plan;
    step(() => {
      if (bag.seen.includes(name)) return;
      bag.seen.push(name);
      bag.coins += coins;
    });
    step(() => { disk.plan = null; });
  };
  const talk = id => {
    if (disk.state !== 'return') return;
    step(() => {          // ONE write
      disk.state = 'done';
      disk.plan = { name: id + '/herbs',
                    coins: 10 };
    });
    finish();
  };
  try { talk('ev17') } catch {}
  crashAt = -1;           // restart
  finish(); talk('ev17');
  return disk.state + ' ' + bag.coins;
};
for (let c = 0; c < 4; c++)
  console.log('crash at', c, play(c));
`)}
<p>Always 10. An action that may be repeated without a further effect is called <b>idempotent</b> (B1). The note alone isn’t enough, and the names alone aren’t either. Together they give “exactly once”.</p>
<p>By the way: the name must be made of <b>facts</b> (event and quest), and never of the clock or of chance. Otherwise the same gift gets another name after the restart.</p>
${tryit('The bag keeps growing with all these names. When may one forget a name?', 'When the event can’t come again: its plan is crossed out, and the sender knows that it arrived. In practice one deletes them after a time that is much longer than any repetition, for example a day.')}

${work([
 '<b>Take away the names.</b> Remove the line with seen. At which crash are there 20 coins?',
 '<b>Divide the one write</b> into two steps, with room for a crash in between. What happens now?',
 '<b>Examine a quest of your own</b> from the mod pack: write it as a graph, and let the program check it.',
 '<b>Random crashes.</b> 10,000 games with crashes at random places, also several in a row. Is the number of coins always right?'], [
 'Take five sentences from your quests. For each: is it something that was, or something that is?',
 'Write the invariant of a quest in one sentence, and check each transition against it.',
 'Where in daily life is there an action that may safely be done twice? And one that may not?'])}
${talk(
 ask('Design a quest system.', 'Each quest is data: states, transitions with guards, rewards. A checker finds missing, unreachable and dead-end states before the release. The engine takes events, asks the world for everything that is true now, and stores only what has happened. Progress and planned rewards are written in one step, and each reward has a name, so it is given once, also after a crash. Designers can add quests without a programmer.', 'What if a designer changes a quest while players are in the middle of it?'),
 ask('How do you make sure that a reward is given exactly once?', 'Two things together. An atomic record of the new state and what is still to be given. And the receiver ignores a gift whose name it already knows. After a crash I read the record and finish it. If I only save first, rewards get lost; if I only give first, they are given twice.', 'How does a bank do that between two systems?'),
 ask('A quest sometimes goes on without the character being there. How do you find the bug?', 'I look at the guard of this transition: does it ask the world, or read a stored flag? A flag was true at some time. Then I write a test in which the character dies or is unloaded between the two moments. And I say what should happen when the area isn’t loaded: nothing, because we know nothing.', 'How do you repair players who already have wrong progress?'))}
`});

/* ---------- K4 ---------- */
Object.assign(window.RES.K4, {
why: `Your mod pack builds a whole house with 300 commands. Sometimes there is only half of it. The area wasn’t loaded, or the server was restarted, or a second house was put on top. Databases have had exactly this problem since the seventies, and they have solved it (B3, R5). In this module you use their solution for houses: in the end a building stands complete, or everything is as before. That is also one of the best examples to explain write-ahead logging in an interview.`,
lesson: `
<h3>1. Three ways to get half a house</h3>
<ul><li><b>Silent failure.</b> A command into an area that isn’t loaded does nothing and <b>says nothing</b>. Whoever counts commands thinks that he is finished.</li><li><b>Interruption.</b> The server stops, and what was still to be done was only in memory.</li><li><b>Interference.</b> Someone builds a second house over the first.</li></ul>
${js('Five commands sent, five counted. How many blocks are really there?', `
const world = new Map(), loaded = x => x < 3;
const place = (x, b) => {
  if (loaded(x)) world.set(x, b); // else silence
};
const plan = [[0, 'wall'], [1, 'door'],
  [2, 'wall'], [3, 'wall'], [4, 'roof']];
let sent = 0;
for (const [x, b] of plan) { place(x, b); sent++ }
console.log('sent', sent, 'of', plan.length);
const right = plan.filter(([x, b]) =>
  world.get(x) === b).length;
console.log('there', right);
`)}
<p>In the lab you have a small world in which you can stop the server at every place you like. Whether these three are really the causes in your game, you will see there afterwards.</p>

<h3>2. Atomic, from parts that aren’t</h3>
<p><b>Atomic</b> means: completely, or not at all. Nobody can place 300 blocks in a single moment, so other players will see the house grow. What we can promise is the <b>end</b>: in the end it is complete, or everything is as before.</p>
<p>For a file there is a simple trick: write a new one beside it, and then exchange the names in one step (R5). For a piece of ground there is no such trick, since it has no name that one could redirect. So we need the second method, a log.</p>

<h3>3. Write-ahead logging</h3>
<p>The rule is only one sentence: <b>write down what you are going to do before you do it.</b> For a house, there are three kinds of entries:</p>
<ol><li><b>Request:</b> each place, and what should be there. From now on the house will be built, whatever happens.</li><li><b>Old value:</b> what was there before, written down <b>before</b> it is overwritten. The world will forget it in a moment.</li><li><b>Done:</b> everything has been checked.</li></ol>
${js('Change the order: first paint, then log the old value. Which crash destroys the sign?', `
const LOG_FIRST = true;
const build = (disk, world, tick) => {
  const job = disk.want;
  if (!job || disk.done) return;
  for (const i of [0, 1]) {
    if (world[i] === job[i]) continue;
    const log = () => {
      if (disk.old[i] === undefined)
        disk.old[i] = world[i]; };
    const paint = () => { world[i] = job[i]; };
    for (const f of LOG_FIRST ? [log, paint]
                              : [paint, log]) {
      tick(); f();
    }
  }
  tick(); disk.done = true;
};
const undo = (disk, world) =>
  disk.old.forEach((v, i) => {
    if (v !== undefined) world[i] = v; });
for (let crash = 0; crash < 6; crash++) {
  const world = ['A', 'B'];
  const disk = { want: ['X', 'Y'], old: [] };
  let n = 0;
  const tick = () => {
    if (n++ === crash) throw 'crash'; };
  try { build(disk, world, tick) } catch {}
  const half = world.join('');
  undo(disk, world);          // cancelled
  console.log('crash', crash, half,
    '-> undone:', world.join(''));
}
`)}
<p>With the right order, AB comes back every time. With the wrong one, there is a crash after which XB stays: the X is painted, and nobody has written down that there was an A.</p>
<p>After a restart one reads the log from the beginning, and builds on where something is missing (<b>redo</b>). If the house was cancelled, one puts the old blocks back (<b>undo</b>). Both may be repeated as often as you like, since placing the same block twice changes nothing.</p>
${tryit('After a restart you log an old value again, without checking whether there is one already. What goes wrong?', 'Perhaps your own new block is already there. Then you write it down as the “old” one, and the real one is lost. That is what the line with undefined in the program is for.')}

<h3>4. Look, don’t count</h3>
<p>A block is right if the <b>world</b> says so. So in every round, compare the plan with the world and work on the difference. This one rule covers four cases at once: blocks from before the crash, blocks that somebody has broken, silent failures, and areas that aren’t loaded.</p>
<p>For the last ones the answer is “no idea” (K1). So wait. You may write “done” only when you have <b>seen</b> every place. And a house that is waiting mustn’t hold up the others.</p>

<h3>5. Isolation</h3>
<p>Two houses at the same time should end as if one had been built after the other. The simplest way: each place belongs to at most <b>one</b> house, from the request on. Whoever wants a place that is taken is refused <b>immediately</b>, before a single block is placed.</p>
<p>And when is it free again? Not when somebody presses “cancel”, but only when the last old block is back. Otherwise the next house would write down the wall of the first one as “old ground”, and undo later puts a wall in the middle of a meadow. In databases this rule is called <b>strict locking</b> (B3).</p>
${more(`${a('https://web.mit.edu/6.033/www/', 'the page of 6.033')}, and in this course <a href="#res-B3">B3</a> and <a href="#res-R5">R5</a>, where the same is done for databases.`)}

${work([
 '<b>The wrong order.</b> Set LOG_FIRST to false. Which crash is the bad one? Draw the state at this moment.',
 '<b>A crash during undo.</b> Extend the program so that undo can also be interrupted. Does repeating it help?',
 '<b>A vandal.</b> Let a random block disappear in each round. Does your builder finish in the end? What if two disappear?',
 '<b>Count the log.</b> How many entries does a house of 300 blocks make? And a thousand houses?'], [
 'Write the states of a building as a table: requested, building, done, being undone, gone. Which events are allowed where?',
 'When may the beginning of the log be deleted? Write down the condition in one sentence.',
 'Find an example in your home of something that was started, interrupted and never undone. What would the log have said?'])}
${talk(
 ask('Explain write-ahead logging with an example.', 'My game places a house of 300 blocks, and the server may stop at any moment. So I first write the whole plan into a log. Before each block I note what was there. After a restart I read the log, compare with the world and place what is missing, or put back the old blocks if it was cancelled. Both can be repeated without harm. The order is decisive: first the log, then the world. Databases do the same with pages.', 'What if the log itself is cut off in the middle of an entry?'),
 ask('What does atomic mean, and how do you get it?', 'Everything or nothing, also after a crash. For a file: write a new one, sync it, and rename it, because renaming is atomic. For something that is changed in place: a log with new and old values. Atomic doesn’t mean that nobody sees anything in between. For that one needs isolation, for example a lock on each place until everything is finished.', 'Which of the four letters of ACID are which?'),
 ask('How did you test this?', 'With a simulated world in which I can stop the server after every single step. For each plan, the test goes through all possible crashes, also crashes during the recovery, and checks: is it complete, or as before? In addition random runs with areas that load and unload. So I tested thousands of crashes in a second, which in the real game would take years.', 'What did that test find?'))}
`});

/* ---------- J1 ---------- */
Object.assign(window.RES.J1, {
why: `Unity gives you the picture, the physics and the sound. You write only what should happen. That sounds easy, and still most Unity projects end as a heap of scripts in which everything depends on everything. The questions behind it are always the same: does this belong in every picture or in every step? In which part? Is it code or data? Here you learn to answer them. The reasons come from Gregory’s book, sections 8.5 and 16.2. What the buttons are called depends on the version; Unity’s own lessons are linked.`,
lesson: `
<h3>Two loops</h3>
<p>Unity calls your scripts at two different speeds. <code>Update</code> runs once for each <b>picture</b>, so perhaps 30 or 144 times a second. <code>FixedUpdate</code> runs in <b>equal steps</b>, usually 50 times a second. You built this yourself in G5. So:</p>
<ul><li><b>Forces and physics</b> into <code>FixedUpdate</code>.</li><li><b>Pressed keys</b> are asked for in <code>Update</code>. A press is visible for one picture only. With 144 pictures and 50 steps, most pictures have no step, and the press would be lost. So remember it, and use it in the next step.</li><li>Everything in <code>Update</code> that moves is multiplied by the time since the last picture.</li></ul>
<p>There is also a mistake that looks right and that one finds in many tutorials:</p>
${run('Friction: speed times 0.9 in every picture. What is left after one second, on a slow and on a fast computer?', `
from math import exp, log
for fps in (30, 60, 144):
    dt, v, w = 1 / fps, 1.0, 1.0
    k = -log(.05)       # 5% after 1 second
    for _ in range(fps):
        v *= .9
        w *= exp(-k * dt)
    print(f'{fps:3} pictures/s:',
          f'{v:.6f}  {w:.6f}')
`)}
<p>On the slow computer the figure slides on, and on the fast one it sticks to the floor. With e to the power of −k · dt, it is the same everywhere.</p>

<h3>Parts instead of family trees</h3>
<p>How do you arrange all the things in a game? At first everybody thinks of families: vehicle, below that car and boat. Then somebody wants an amphibious car. Where does it belong? In the end the topmost class can do everything, and nobody understands it any more.</p>
<p>Unity does it differently. A thing is an empty box into which you put <b>components</b>: it can be seen, it can be pushed, it can be opened. The amphibious car simply has both kinds of driving. And how does the sword find out if it can harm what it hits? It asks for an ability, and not for a class:</p>${code(`public interface IDamageable { void TakeDamage(int amount); }

void OnTriggerEnter(Collider other) {
    if (other.TryGetComponent<IDamageable>(out var target))
        target.TakeDamage(data.damage);
}   // a person, a barrel, a door: the sword needn't know`)}

<h3>Numbers belong in assets</h3>
<p>How long does a spell take, how much does it cost, how strong is it? If these numbers stand in the code, a programmer has to come for every change. In Unity there is the <code>ScriptableObject</code> for that: a file with numbers which one can change in the editor.</p>${code(`[CreateAssetMenu(menuName = "Hall/Ability")]
public class AbilityData : ScriptableObject {
    public float cooldown = 2f;
    public int cost = 10, damage = 25;
}`)}
<p>Beware: a hundred figures share <b>one</b> such file. If one of them changes it while playing, it changes for all (P1), and in the editor even permanently. So only read. What changes, such as the time that is left, belongs to the figure.</p>
${tryit('Where do these belong: greatest health, present health, name of the monster?', 'Greatest health and name in the asset, because they are the same for all of this kind. Present health in the component of each one.')}

<h3>The rule and the show</h3>
<p>“Who was hit, and how hard?” is a <b>rule</b>. “It crashes, and the camera shakes” is the <b>show</b>. Keep them apart. The rule is an ordinary C# class that knows nothing about Unity. It says when something happened, and whoever wants to can listen:</p>${code(`public class Health {
    public int Now { get; private set; }
    public event Action<int> Changed;
    public Health(int max) { Now = max; }
    public bool Damage(int n) {
        if (n <= 0 || Now == 0) return false;
        Now = Math.Max(0, Now - n);
        Changed?.Invoke(Now);
        return true;
    }
}`)}
<p>You can test that in a second, without starting a scene. A server that draws nothing can use it. And you may exchange the sound without touching the rule. Look out for the opposite: a guard who decides by the <b>brightness of the lamp</b> whether he sees you. Then the show has become a rule, and it depends on how fast the computer is.</p>

<h3>Memory</h3>
<p>C# tidies up by itself, and for that it stops for a moment now and then. If you make a new object for every spark, it has to do that often, and the game jerks. The remedy is a <b>pool</b> (H1): finished sparks are put aside and used again. The danger: a used spark still has its old colour and speed. So reset everything when you <b>take it out</b>. And do this only where the profiler shows that it is necessary.</p>
${more(`${a('https://learn.unity.com/pathways', 'Unity Learn')}, begin with “Unity Essentials”, and ${a('https://docs.unity3d.com/Manual/execution-order.html', 'the order in which Unity calls your functions')}.`)}

${work([
 '<b>Lose key presses.</b> Ask for the jump in FixedUpdate, set the picture rate to 144, and press 50 times. How many jumps?',
 '<b>The friction mistake</b> in your own project: limit the picture rate to 20 and then to 120. Does the figure behave the same?',
 '<b>Change an asset while playing.</b> Is the change still there after you stop?',
 '<b>1,000 sparks,</b> once new and once from a pool. Look at the profiler for both.'], [
 'Divide ten things from a game that you know into rule and show.',
 'Draw a door as a box with components. Then a magic door that also talks.',
 'Which numbers of your game would a designer want to change? Make a list.'])}
${talk(
 ask('What is the difference between Update and FixedUpdate?', 'Update runs once for each picture, at a changing rate, and FixedUpdate in equal steps. Physics goes into the second, so that it is equal on all machines. Input is read in the first, since a press lasts one picture, and stored for the next step. What moves in Update is multiplied by the time that has passed. Friction as a constant factor in each picture is a classic mistake.', 'How do you get smooth movement if the physics runs only 50 times a second?'),
 ask('Why components and not inheritance?', 'Because things in games get their abilities in every combination. With inheritance, shared code moves up until the base class can do everything. With components I put abilities together, and they find each other through interfaces, such as “can be damaged”. A designer can do that without programming. The price is that one can’t see all connections in the code.', 'How do two components of one object talk to each other?'),
 ask('How do you keep a Unity project testable?', 'The rules are ordinary C# classes without Unity: health, abilities, inventory. They get time and chance from outside, and report changes through events. The components are thin and connect them with the scene. So nearly everything is tested in milliseconds, and the scene only by a few slow tests.', 'What would you test in the scene itself?'))}
`});

/* ---------- J2 ---------- */
Object.assign(window.RES.J2, {
why: `Unreal is the engine behind many large games, and it is programmed in C++. But it isn’t quite the C++ that you know from X1. Unreal has a layer of its own on top: classes that can describe themselves, objects that are cleaned up by themselves, and things that exist on several computers at the same time. Whoever doesn’t know these three rules looks for the strangest bugs for days. The details are from Epic’s documentation. They change with the version, so look things up in the linked pages.`,
lesson: `
<h3>Classes that describe themselves</h3>
<p>The editor shows you a lamp with a slider for its brightness. How does it know that the class has such a number? C++ can’t say that while the program is running. So you <b>mark</b> it, and a tool reads the marks before compiling:</p>${code(`UCLASS()
class ALamp : public AActor {
    GENERATED_BODY()
public:
    UPROPERTY(EditAnywhere, meta = (ClampMin = "0", ClampMax = "100"))
    float Brightness = 40.f;

    UFUNCTION(BlueprintCallable)
    void Toggle();
private:
    UPROPERTY()                  // looks superfluous, is vital
    TObjectPtr<AActor> LastUser;
};`)}
<p>The last mark is the most important one. Unreal cleans up its objects itself. For that it goes from the important ones along all <b>marked</b> pointers, and whatever it doesn’t reach is deleted. A pointer without <code>UPROPERTY</code> isn’t seen. So the object is deleted while you still hold it:</p>
${run('Which object disappears, although somebody still points to it?', `
objects = {'world': [('lamp', True)],
  'lamp': [('user', False),   # not marked!
           ('light', True)],
  'user': [], 'light': [], 'old bench': []}
def collect(roots):
    alive, todo = set(), list(roots)
    while todo:
        o = todo.pop()
        if o in alive: continue
        alive.add(o)
        todo += [t for t, marked in objects[o]
                 if marked]
    return alive
alive = collect(['world'])
for o in objects:
    print(o.ljust(10),
          'stays' if o in alive else 'DELETED')
print('lamp still points to:',
      [t for t, _ in objects['lamp']])
`)}
<p>This is a search in a graph (F4). The bug is so nasty because the cleaning runs only now and then. In your short test everything is fine, and with the player it crashes after twenty minutes. So two worlds live side by side: ordinary C++ objects follow the rules of X1, and Unreal’s own objects live as long as they can be reached. Never put one of those into a <code>unique_ptr</code>.</p>

<h3>Actors on several machines</h3>
<p>Everything in a level is an <b>actor</b>. In a network game, <b>each</b> player has his own copy of each one, and a further one is on the <b>server</b>. Only the server’s is true. What you mark with <code>Replicated</code> is sent from the server to all. If a client changes his own copy, it changes only for him, until the next message from the server.</p>
<p>And note: what is sent is the <b>state</b>, and not what has happened. If health falls from 100 to 50 and rises to 80 before the next message, everybody else sees only 80. If each hit should be shown, it needs a message of its own.</p>
${tryit('A player joins later. Which of the two does he get to know: the doors that are open, or the explosion of a minute ago?', 'The open doors, if “open” is state. The explosion was a message, and it is past. So everything that must be right for latecomers has to be state.')}

<h3>Calls across the network</h3>
${tb(['Kind', 'called by', 'runs on'], ['<b>Server</b>', 'the client to whom the actor belongs', 'the server'], ['<b>Client</b>', 'the server', 'the client to whom it belongs'], ['<b>NetMulticast</b>', 'the server', 'the server and all clients'])}
<p>The word “belongs” is the trap. A client may call the server only through an actor that is <b>his</b>, for example his figure. A door belongs to nobody, so the call through the door simply does nothing, without an error. So he calls through his figure: “I want to open <b>this</b> door.”</p>
<p>And everything that comes from there is a claim by a stranger (B1). Does the door exist? Is the player near it, by the positions <b>of the server</b>? Is he alive?</p>

<h3>What goes where</h3>
<p>On the <b>server</b>: health, bags, whether a shot has hit. On each <b>client</b>: sparks, noise, shaking. His own movement is shown at once and corrected if the server disagrees (J4). Let us go through a door:</p>${code(`UPROPERTY(ReplicatedUsing = OnRep_Open)
bool bOpen = false;

// 1. client: my figure asks       ServerInteract(Door)
// 2. server: checks, then         bOpen = true;  OnRep_Open();
// 3. clients: value arrives  ->   OnRep_Open() plays the movement`)}
<p>Look at step 2. The server calls <code>OnRep_Open</code> <b>itself</b>. By itself the function runs only where a value <b>arrives</b>, and with the server nothing arrives. If you forget that, the door opens for everybody except the one who is hosting the game. You will hear this complaint one day, and then you will know at once.</p>

<h3>Getting models in</h3>
<p>Unreal counts in <b>centimetres</b>, glTF in metres (G3). So first bring in a cube of one metre, and look if it is 100 units wide. Only then the whole kit. That takes a minute and saves an evening.</p>

<h3>Measuring</h3>
<p>The processor and the graphics card work side by side, and the <b>slower</b> one decides. If the card needs 20 ms and the processor 8, you may improve the processor as much as you like, and nothing changes. So look first which one it is (<code>stat unit</code>). Measure from a fixed place, and in a <b>finished build</b>. In the editor you measure the editor as well.</p>
${more(`${a('https://dev.epicgames.com/documentation/en-us/unreal-engine/networking-and-multiplayer-in-unreal-engine', 'Epic on networking')}, and ${a('https://dev.epicgames.com/documentation/en-us/unreal-engine/unreal-object-handling-in-unreal-engine', 'on its objects')}.`)}

${work([
 '<b>Leave out UPROPERTY</b> at a pointer in a test project, and force the cleaning in the console (obj gc). What happens?',
 '<b>Call through the door.</b> Make a Server function on an actor that doesn’t belong to the client. Do you find any message in the log?',
 '<b>Join late.</b> Open the door with one player, then let a second join. Then do the same with a multicast in place of state.',
 '<b>Which one is slower?</b> Halve the resolution. If the time doesn’t change, the card wasn’t the limit.'], [
 'For ten things from a shooting game: server, client, or both?',
 'Write the four checks that the server makes before it opens a door.',
 'Explain replication with a teacher at the board and pupils who copy.'])}
${talk(
 ask('Explain authority and replication in Unreal.', 'Each machine has a copy of the actors, and the server’s is the true one. Marked properties are copied from the server to the clients when they change. Clients send requests as Server calls through an actor that they own, and the server checks them. What matters for the game is state, so that latecomers get it. Effects are played locally, triggered by the change of state.', 'Why does a door open for everyone but the host?'),
 ask('Why does a UObject pointer need UPROPERTY?', 'The garbage collector follows only marked pointers. Without the mark it doesn’t see that I still need the object, deletes it, and my pointer dangles. It shows up late, since the collector runs seldom. For pointers that shouldn’t keep something alive there is a weak pointer, which becomes empty.', 'What is the difference to shared_ptr?'),
 ask('How do you find out why a scene is slow?', 'In a packaged build, from a fixed camera, I look whether game thread, render thread or GPU takes longest, since only the longest counts. Then into this one with a profiler: too many draw calls, expensive materials, a tick on every actor. I change one thing and measure again. As a quick test for the GPU I reduce the resolution.', 'What would you do about 5,000 actors with a tick each?'))}
`});

/* ---------- J3 ---------- */
Object.assign(window.RES.J3, {
why: `In Roblox, part of your game runs on the player’s own device, and he may change it. Not the honest ones, but one is enough. Roblox’s own documentation starts from there: whatever a client can trigger on the server will be abused. That makes it the best school for a question that every web service has as well: whom do I believe what? Here you use B6 for a game. The sources are Roblox’s pages on security and on storing data.`,
lesson: `
<h3>Luau</h3>
<p>You write in <b>Luau</b>, a relative of the language Lua. There is only one structure, the <b>table</b>. It is a list, a dictionary and an object at once. And as in Python, two names can mean the same table (P1).</p>${code(`--!strict
type Lamp = { on: boolean, charge: number }

local function toggle(lamp: Lamp): boolean
    if not lamp.on and lamp.charge <= 0 then
        return false
    end
    lamp.on = not lamp.on
    return true
end
return { toggle = toggle }`)}
<p>With <code>--!strict</code> at the top, a tool checks the types while you write. As in TypeScript, nothing of that is left at run time (P3). Put your rules into a <b>ModuleScript</b>, as here. Then server, client and tests can all use them.</p>

<h3>The boundary</h3>
<p>Server scripts run on Roblox’s computers, and LocalScripts on the player’s. They talk through <b>remotes</b>. A cheater can fire any remote, with any arguments, as often as he likes. So the server checks in four layers:</p>
<ol><li><b>Kind:</b> is it a number at all?</li><li><b>Value:</b> is it a sensible one?</li><li><b>Right:</b> is he alive, near enough, and is it his turn?</li><li><b>Frequency:</b> how often in the last second?</li></ol>
<p>In the second, a trap is waiting that has ruined many games. There is a “number” that is no number, NaN, for example 0/0. And every comparison with it is false:</p>
${run('The cheater sends NaN as the distance. Which check lets him through?', `
nan = float('nan')
def careless(distance):
    if distance > 10: return 'refused'
    return 'HIT'
def careful(distance):
    if not (distance <= 10): return 'refused'
    return 'HIT'
for d in (5, 50, nan):
    print(d, careless(d), careful(d))
`)}
<p>The two look like the same condition. So always write: “if it is <b>not</b> proven to be good, refuse.” Better still, don’t let him send the distance at all. Compute it yourself. The client says “I strike at number 17”, and never “I have hit number 17 for 40 points”.</p>
<p>But be a little generous. He acted on what he <b>saw</b>, and that was up to a fifth of a second old. With 16 studs per second, the opponent has moved on by 3.2 studs since then. Allow this much, and no more.</p>
${tryit('Collecting coins: the client sends CollectCoin(coin), and the server adds coin.Value. What does the cheater send?', 'A table of his own: { Value = 1000000 }. So let him send only a number, look the coin up in your own list, and take the value from there. Best of all without a remote: the server itself notices when somebody touches the coin.')}

<h3>Combat as a table</h3>
<p>Waiting, winding up, striking, recovering, stunned. You know this from P4: a table with states, events and times. It lives on the <b>server</b>. The client shows the movement at once, and breaks it off if the server says no.</p>
${js('Can one strike twice as fast by pressing twice as fast?', `
const T = {        // state: [lasts ms, then]
  idle:    [Infinity, 'idle'],
  windup:  [200, 'active'],
  active:  [100, 'recover'],
  recover: [300, 'idle'],
  stunned: [500, 'idle'] };
class Fighter {
  s = 'idle'; since = 0; hits = 0;
  at(now) {
    while (now - this.since >= T[this.s][0]) {
      this.since += T[this.s][0];
      this.s = T[this.s][1];
      if (this.s === 'active') this.hits++;
    }
  }
  press(now) {
    this.at(now);
    if (this.s !== 'idle') return false;
    this.s = 'windup'; this.since = now;
    return true;
  }
}
for (const every of [700, 100, 10]) {
  const f = new Fighter();
  for (let t = 0; t < 6000; t += every)
    f.press(t);
  f.at(7000);
  console.log('press every', every, 'ms:',
              f.hits, 'strikes');
}
`)}

<h3>Saving</h3>
<p>Roblox stores data under a key. Reading, computing and writing is the lost update once more (B3): two servers read 100, both add 10, and in the end there are 110. For this there is <code>UpdateAsync</code>. You hand over a function that makes the new value from the old one, and it is applied to the latest:</p>${code(`store:UpdateAsync("player_" .. id, function(old)
    old = old or { version = 1, coins = 0 }
    old.coins += 10
    return old          -- may be called more than once!
end)`)}
<p>So nothing else may happen inside, no message and no reward.</p>
<p>There is a second, quieter trap. A player leaves server A and is on server B a second later. B loads his data <b>before</b> A has saved. Then A saves, and later B writes over it. One of the two is lost. The remedy is a <b>lock with an end</b>: whoever loads the data writes his name into it, in the same UpdateAsync. Another server waits until it is released, or until it has expired because the first one crashed.</p>
<p>And when a server is shut down, you have a limited time in <code>BindToClose</code>. Save all players <b>at the same time</b>, and not one after the other, or it isn’t enough.</p>
${more(`${a('https://create.roblox.com/docs/scripting/security/security-tactics', 'Roblox on security')}, and ${a('https://create.roblox.com/docs/cloud-services/data-stores', 'on storing data')}.`)}

${work([
 '<b>Be the cheater.</b> In your own game, fire your remotes from the command bar with nonsense: text, NaN, a negative number, a table, a thousand times. Only in your own.',
 '<b>Too strict.</b> Set the tolerance to 0 and play with a simulated delay of 200 ms. How does it feel?',
 '<b>Change servers quickly.</b> Two test servers, one player, and saving that takes three seconds. Does something get lost?',
 '<b>Shut it down</b> with four players. Is everybody’s data there afterwards?'], [
 'For each remote of a game: what may a client want, and what must he never claim?',
 'Write the four layers of checking for “give an item to another player”.',
 'Compare with a web shop: what is the remote, what the distance, what the coin?'])}
${talk(
 ask('How do you protect a game against cheaters?', 'The server decides everything that counts. A client may only say what it wants to do. For each message I check the kind, the value, the right and the frequency, and compute distances and amounts myself. Checks are written so that everything unproven is refused, which also catches NaN. A small tolerance for the delay is necessary. What the client can’t send, it can’t forge.', 'What can’t you prevent in this way?'),
 ask('How do you save player data safely?', 'With an update function that is applied to the latest value, so that two servers don’t overwrite each other. With a lock that has a time limit, so that only one server has a player at a time. A version number in the data, so that old saves can be converted. On shutdown all are saved in parallel. And if loading fails, I don’t save an empty state over the good one.', 'What do you do if the store is down for ten minutes?'),
 ask('How is this related to web security?', 'It is the same boundary. A browser and a game client both belong to the user. The server checks form, meaning, permission and rate, looks prices up itself, and trusts nothing that is sent. Even the race when two requests arrive together is the same, and is solved by the store and not by hope.', 'Give an example from a web shop with the same mistake as the coin.'))}
`});

/* ---------- J4 ---------- */
Object.assign(window.RES.J4, {
why: `You press a key, and your figure runs at once. But the server on which the game really takes place is 50 milliseconds away, and it takes another 50 until its answer arrives. How can it still feel immediate? And how can others move smoothly although their positions come in jerks? You build both here, with small programs, and also the part with the money: loot whose odds are right, and a reward that nobody gets twice. The two tricks with the time were published by Valve and Gabriel Gambetta.`,
lesson: `
<h3>The server decides</h3>
<p>Each client sends only what was pressed, with a number: “17: to the right”. The server computes the game and sends everybody a <b>snapshot</b> 20 times a second: where everything is. If a client says “I hit for 9,000”, nothing happens, since there is no such message.</p>
<p>That is safe, and terribly sluggish. You press, and nothing moves for 100 ms. It feels like walking through honey.</p>

<h3>Prediction and reconciliation</h3>
<p>So your client moves your figure <b>at once</b>, and assumes that the server will agree. It remembers all keys that haven’t been confirmed. Then a snapshot arrives: “after your key number 2 you were at 1.” That is old news. What to do?</p>
<ol><li>Forget all keys up to number 2.</li><li>Go to the place that the server names.</li><li><b>Press all the remaining keys again,</b> in the blink of an eye.</li></ol>
${js('Another player stood in the way at key 2. When does the figure jump, and how far?', `
const step = (x, key, wall) =>
  wall ? x : x + key;
let x = 0, open = [], n = 0;
const show = s => console.log(
  s.padEnd(26), 'x =', x,
  'open:', open.map(k => k.n).join(' '));
const press = key => {
  open.push({ n: ++n, key });
  x = step(x, key);            // at once
  show('press ' + n);
};
const snapshot = (upto, pos) => {
  open = open.filter(k => k.n > upto);
  x = pos;
  for (const k of open) x = step(x, k.key);
  show('server: ' + upto + ' -> ' + pos);
};
// the server knows about a wall at key 2
const truth = [0];
for (let i = 1; i <= 5; i++)
  truth[i] = step(truth[i - 1], 1, i === 2);
press(1); press(1); press(1);
snapshot(1, truth[1]);
press(1);
snapshot(2, truth[2]);
press(1);
snapshot(3, truth[3]);
`)}
<p>If both agree, one sees <b>nothing</b>, because going back and pressing again leads to exactly the same place. If they disagree, the figure jumps by one, and one spreads that over a few pictures.</p>
<p>It works only if client and server have the <b>same</b> function <code>step</code>, with steps of the same length. Now you know why G5 came first.</p>
${tryit('What does one see if one leaves out the third point?', 'At each snapshot the figure jumps back to where it was 100 ms ago, and then forward again. It trembles.')}

<h3>Others are shown in the past</h3>
<p>You don’t know the keys of the other players. You get only their positions, 20 times a second, at irregular intervals, and now and then one is lost. If you simply put them there, they hop. So draw them on purpose a little <b>late</b>, for example 100 ms. Then you nearly always have one position before and one after, and can go smoothly between them:</p>
${run('The snapshot at 150 is lost. Which of the two lines runs smoothly?', `
snaps = [(t, t / 10) for t in
         (0, 50, 100, 200, 250, 300, 350)]
def latest(now):
    return [x for t, x in snaps if t <= now][-1]
def between(now, late=100):
    t = now - late
    for (a, x), (b, y) in zip(snaps, snaps[1:]):
        if a <= t <= b:
            return x + (y - x) * (t - a) / (b - a)
print('time  hopping     100 ms late')
for now in range(100, 351, 25):
    a, b = latest(now), between(now)
    print(f'{now:4}', ' ' * 2
          + ('o' .rjust(int(a / 2) + 1)
             ).ljust(20)
          + 'o'.rjust(int(b / 2) + 1))
`)}
<p>So you see all others where they <b>were</b>. If you shoot at one of them, you aim at the past. To be fair, the server looks up in its own memory what you saw at that moment, and tests the shot there. It is called <b>lag compensation</b>. The one who shoots is happy. The one who is hit perhaps was already behind a wall, and swears. There is no solution that is fair to both, and you must choose.</p>

<h3>Rewards are a database problem</h3>
<p>The dragon is dead, and there is a sword. Two servers report it at the same time, or one reports it twice after a crash. So the reward gets a name that is made of facts: (player, dragon number 88, first place). The database accepts each name only once, in the <b>same transaction</b> in which the sword is entered (B3, K1). The second attempt fails, and that means “already done”.</p>

<h3>Odds you can check</h3>
<p>“Legendary: 1%.” Is that true? If you show odds, you have to test them. Draw many times, count, and compare with what is expected. How large may the difference be? For that there is a number, called <b>chi squared</b>:</p>
${eq('χ² = Σ (counted − expected)² / expected')}
${run('One of the two tables is dishonest. How many draws does it take to notice it?', `
import random
odds = {'common': .79, 'rare': .20,
        'legendary': .01}
def test(real, n, seed):
    rng = random.Random(seed)
    got = rng.choices(list(real),
                      real.values(), k=n)
    return sum((got.count(k) - n * p) ** 2
               / (n * p)
               for k, p in odds.items())
cheat = {'common': .795, 'rare': .20,
         'legendary': .005}
print('draws   honest  dishonest (limit 5.99)')
for n in (100, 1000, 10_000, 100_000):
    print(f'{n:6} {test(odds, n, 5):8.2f}',
          f'{test(cheat, n, 5):9.2f}')
`)}
<p>With three kinds, the limit is 5.99. An honest table is above it by chance in one of twenty tests. So before you accuse anyone, repeat it with another seed. And you see: with 100 draws, nobody notices that the best thing is half as frequent as promised.</p>

<h3>How big is it?</h3>
${run('Four friends, a hundred, a thousand. Which number kills the game?', `
for players in (4, 100, 1000):
    each = players * 20 * 30    # bytes/s
    print(f'{players:5} players: each gets',
          f'{each / 1000:7.1f} KB/s, server',
          f'{each * players / 1e6:7.2f} MB/s')
`)}
<p>With n players there are n × n messages. This is the difference between a game for four friends and a world for thousands. The large one has to send each player only what is <b>near</b> him, divide the world among several servers, and hand people over at the borders. Each of these is a project of its own. So begin with four.</p>
${more(`${a('https://www.gabrielgambetta.com/client-server-game-architecture.html', 'Gabriel Gambetta’s series')}, with a demonstration that you can play with, and ${a('https://developer.valvesoftware.com/wiki/Source_Multiplayer_Networking', 'Valve on its network code')}.`)}

${work([
 '<b>Leave out step 1</b> (forgetting) in the first program. Which key counts twice?',
 '<b>Lose more.</b> Remove two snapshots in a row. How late must you draw now?',
 '<b>How often is an honest table suspected?</b> 1,000 tests with different seeds, and count those above 5.99.',
 '<b>Play with delay.</b> In your own small game, delay every message by 50, 150 and 300 ms. From when on is it annoying, and what first?'], [
 'Play the reconciliation with two people and slips of paper. One is the server, and answers three keys late.',
 'Write the key of a reward for: a daily gift, a boss in a group of four, a code from a magazine.',
 'Compute for your own game: bytes per second for 2, 8 and 32 players.'])}
${talk(
 ask('How do you make an online game feel immediate?', 'The own figure is moved at once by the client, with the same step function as the server. Unconfirmed inputs are kept. When a snapshot comes, I go to the server’s position and apply the remaining inputs again, so nothing is seen if they agree. Other players are drawn a little in the past and interpolated. For shots the server looks up what the shooter saw. The server still decides everything.', 'What is unfair about lag compensation?'),
 ask('How do you prevent a reward from being given twice?', 'It gets a key made of facts, such as player, encounter and place. The key is unique in the database and is inserted in the same transaction as the item. A second report fails at the key, and I treat that as done. So messages may be repeated freely, which is necessary, because after a crash nobody knows if the first one arrived.', 'What if the item and the key are in two different databases?'),
 ask('How does the design change from 4 to 1,000 players?', 'The traffic grows with the square if all see all. So each gets only what is near, less often for distant things, and only changes. One server isn’t enough for the computing, so the world is divided, with a handover at the borders. Friends, trade and storage become services of their own. I would say clearly that a prototype for four proves none of this.', 'Which number would you measure first?'))}
`});

/* ---------- Z2 ---------- */
Object.assign(window.RES.Z2, {
why: `Nearly all the code that runs on your computer was written by people whom you don’t know, and you may use it. Why, actually? And under which conditions? And how can you give something back, so that the owner of the project is pleased and not annoyed? A small, clean contribution to a known project often impresses employers more than ten projects of your own, because strangers have checked it. This module isn’t legal advice. It shows you the rules that every programmer should know.`,
lesson: `
<h3>No licence means no permission</h3>
<p>You find a great piece of code on GitHub, without a file <code>LICENSE</code>. May you use it? <b>No.</b> Code belongs to the one who wrote it, from the first line on. That you may read it doesn’t mean that you may copy it. Only a licence permits that, and it has conditions:</p>
${tb(['Kind', 'Examples', 'What you must do'], ['<b>permissive</b>', 'MIT, BSD, Apache 2.0', 'keep the notice with the name; otherwise nearly everything is allowed'], ['<b>copyleft</b>', 'GPL', 'if you pass on a program that contains it, you must also give its source, under the same licence'], ['<b>also over the network</b>', 'AGPL', 'as the GPL, but also if others only use it through a website'], ['<b>source available</b>', 'various', 'read it closely; often you mayn’t offer a competing service'])}
<p>Often everything depends on whether you <b>pass it on</b>. A tool under the GPL on your own server obliges you to nothing. Building it into an app that you sell does.</p>
<p>For your own projects: without a licence, nobody may use them. For things to show, MIT is a common choice.</p>
${tryit('An answer on Stack Overflow has 20 useful lines. May you copy them?', 'They stand under a licence, CC BY-SA, which demands the name of the author and has conditions for passing on. For a few ordinary lines hardly anyone will argue. But the clean way is: understand it, write it yourself, and put the link in a comment.')}

<h3>Expressions</h3>
<p>Packages say their licence in a short form, for example <code>MIT OR Apache-2.0</code>. With OR, you may choose. With AND, both hold. And AND binds more tightly than OR, as × before +. Let a program decide for you:</p>
${run('MIT and Zlib are permitted. What about the third one? Read it from left to right first.', `
import re
def allowed(text, ok):
    toks = re.findall(r'[\\w.+-]+|[()]', text)
    def either():
        v = both()
        while toks and toks[0] == 'OR':
            toks.pop(0); w = both(); v = v or w
        return v
    def both():
        v = one()
        while toks and toks[0] == 'AND':
            toks.pop(0); w = one(); v = v and w
        return v
    def one():
        t = toks.pop(0)
        if t == '(':
            v = either(); toks.pop(0)
            return v
        return t in ok
    return either()
ok = {'MIT', 'Zlib'}
for e in ('MIT OR Apache-2.0',
          'GPL-3.0-only AND MIT',
          'MIT OR GPL-3.0-only AND Zlib',
          '(MIT OR GPL-3.0-only) AND Zlib',
          'Apache-2.0'):
    print(allowed(e, ok), e)
`)}
<p>It is the small parser from X3, with two levels. But what a package says about itself is only a claim. Single files inside may come from elsewhere.</p>

<h3>Reporting a fault</h3>
<p>You find a mistake in a library. The person who will read your report does this in his spare time. Give him everything so that he can see it in ten seconds:</p>
<ol><li>The <b>smallest</b> program that shows it (B5, making small).</li><li>Exact version, system, and the command.</li><li>What happened, word for word.</li><li>What you expected, and <b>why</b>: the sentence in the documentation.</li></ol>
<p>The fourth is the one that is nearly always missing. And while you are looking for the sentence, you sometimes discover that it isn’t a mistake at all. Compare:</p>
${run('Is this a mistake in Python? Look it up before you report it.', `
from bisect import bisect_left, insort
a = [(1, 'x'), (5, 'y')]
key = lambda t: t[0]
insort(a, (3, 'z'), key=key)
print(a)
try:
    bisect_left(a, (3, 'z'), key=key)
except TypeError as e:
    print('TypeError:', e)
print(bisect_left(a, 3, key=key))
`)}
<p>The two functions treat the key differently: insort applies it to the new thing, and bisect_left doesn’t. This is <b>written in the documentation</b>. So “bisect is broken!!” would be wrong. “Could you add an example that shows this? I expected …” is a useful request that has a chance.</p>
<p>Before that, search among the old reports, also the closed ones. And never put in real data of customers. Make up some that fail in the same way.</p>

<h3>Changing someone else’s code</h3>
<p>This order works with nearly every project:</p>
<ol><li>Read <code>CONTRIBUTING</code>. It says how they want it.</li><li>Run the tests <b>before</b> you change anything. If two fail already, they aren’t yours.</li><li>Make <b>one</b> change. No tidying up along the way, no new formatting.</li><li>A test that fails without your change and passes with it.</li><li>Their style, also if you find yours better.</li></ol>
<p>For anything larger than a repair, ask first. The most frequent disappointment is a week of work that nobody wanted. Think of the other side: they must check your change, and they must <b>live with it</b> afterwards for years. A small one with a test makes both easy.</p>
<p>A good beginning: a mistake in the documentation that cost you time yourself. You understand it, and nobody else has reported it.</p>

<h3>Credit</h3>
<p>If you copy code whose licence permits it, its notice comes along, with the address and the exact version in a comment. If you may only read it: close it, write your own from what you have understood, and still name the source. That costs nothing, and everyone who checks your work will trust you more. This course does the same: at each lesson stands what it was written from.</p>
${more(`${a('https://choosealicense.com/', 'choose a licence')}, by GitHub, ${a('https://opensource.guide/how-to-contribute/', 'how to contribute')}, and ${a('https://goodfirstissue.dev/', 'tasks for beginners')} in many projects.`)}

${work([
 '<b>Look through your own project.</b> List the licences of all libraries that it uses (pip-licenses, cargo-deny, license-checker). Does one of them surprise you?',
 '<b>Break the parser.</b> Turn AND and OR round in order of strength. Which of the five results changes?',
 '<b>Make it small.</b> Take a closed report from a large project, and shorten its example until nothing more can be left out.',
 '<b>Read ten pull requests</b> of a project you like: five accepted and five refused. What is the difference?'], [
 'Decide which licence your own projects should have, and write one sentence about why.',
 'Rewrite a bad bug report as a good one.',
 'Find three places in your repositories where a source is missing, and add it.'])}
${talk(
 ask('Which licences do you know, and what is the difference?', 'MIT and BSD: nearly everything is allowed, the notice must stay. Apache 2.0 is similar, and also covers patents. GPL: whoever passes on a program containing it must offer the source under the GPL. AGPL extends that to use over a network. No licence means no permission. I am no lawyer, so for a product I would check the list of dependencies automatically and ask when in doubt.', 'May a company use a GPL tool internally?'),
 ask('Tell me about a contribution to an open project.', 'I would tell which problem I myself had, how I reduced it to a few lines, and that I first looked whether it was intended. Then the change: one thing, a test that failed before, their style. What did the review say, and what did I learn from it? If it was refused, I tell that as well, and why they were right or not.', 'How did you find your way in the unknown code?'),
 ask('How do you write a good bug report?', 'So that a stranger can see the problem in ten seconds: a minimal example, exact versions, the command, the output, and what I expected with the reason. Before that I search old reports and read the documentation. No real data. And I stay friendly, because somebody is doing this in the evening.', 'What do you do if nobody answers?'))}
`});

/* ---------- D0 ---------- */
Object.assign(window.RES.D0, {
why: `You have built a lot. What can you do <b>alone</b>, with an empty file, a clock and nobody to ask? An interview is nothing else. In this module you find out, in 45 minutes, honestly and without help. Then you know exactly what to practise, and don’t have to go through “everything once more”. Do it now, and again after a few weeks with other problems. You can also do it at the very beginning of the course, to see what is still missing. The comparison is worth a lot.`,
lesson: `
<h3>Recognising is not doing</h3>
<p>You read a solution and nod: clear, I know that. Then you sit in front of an empty file, and nothing comes. Everyone knows this feeling. These are in fact <b>three</b> different abilities:</p>
${tb(['You can', 'How one finds out'], ['<b>explain</b> it', '“How does an index make a query faster?”'], ['<b>do</b> it, from an empty file', '“Write it.”'], ['<b>see</b> that it fits here', '“Which of these 10,000 changes broke the build?”'])}
<p>In the third question nobody says “binary search”. You have to notice it yourself. None of the three comes from the others by itself. So one tests them separately, and one practises them separately.</p>
${run('The third kind. Which idea do you need? Solve it before you read the second half.', `
# 10,000 changes. From some point on, the
# build is broken. A test takes 10 minutes.
BROKEN_SINCE = 7134
tests = 0
def broken(n):
    global tests
    tests += 1
    return n >= BROKEN_SINCE

good, bad = 0, 10_000
while bad - good > 1:
    mid = (good + bad) // 2
    if broken(mid): bad = mid
    else: good = mid
print('first broken:', bad)
print(tests, 'tests, about',
      round(tests / 6, 1), 'hours')
`)}

<h3>The 45 minutes</h3>
<p>An ordinary editor, without completion and without an AI. A clock. Paper. Something that records your voice.</p>
<ol><li><b>10 minutes explaining</b> (exercise D0-1). Aloud, as if someone sat there who asks questions.</li><li><b>20 minutes writing</b> (D0-2). First say your plan, and then type. For each test, say what it is for.</li><li><b>10 minutes checking.</b> Run it. Then read your code as if somebody else had written it.</li><li><b>5 minutes writing down</b> what was missing. Then stop, also if you would like to go on.</li></ol>
<p>Afterwards listen to the recording, with the sheet beside you. Mark each place where you got stuck, and each sentence that you couldn’t have defended. That is unpleasant. Everyone finds it unpleasant, and hardly anyone does it. That is why it helps so much.</p>
${tryit('Shall I look something up if I get stuck?', 'Not in these 45 minutes. As soon as you look something up, you no longer measure what you wanted to know. Write down what you would have looked up. That is already your first result.')}

<h3>What kind of gap?</h3>
<p>“I must learn databases” helps nobody. Write one line for each place where you got stuck: what happened, what would have been right, and <b>which kind</b> it was:</p>
${tb(['Kind', 'Sign', 'What helps'], ['<b>concept</b>', 'I didn’t know what it is', 'read, close the book, explain it'], ['<b>mathematics</b>', 'I got the calculation wrong', 'problems by hand'], ['<b>language</b>', 'I knew what, but not how to write it', 'many small programs'], ['<b>algorithm</b>', 'I didn’t find the way', 'small cases on paper first'], ['<b>tracing</b>', 'I thought that my code did something else', 'run code by hand, line by line'], ['<b>searching for bugs</b>', 'I saw that it is wrong, and didn’t find why', 'the method from B5'])}
<p>Then practise the kind that appears <b>most often</b>. Someone who can’t trace doesn’t get better by reading another chapter.</p>
<p>An example. Someone writes a sum over a list, and it fails for the empty list. A minute earlier he had said “one mustn’t forget the base case”. So the concept is there. He simply didn’t go through his code with the smallest case. Kind: tracing. His remedy isn’t a book about recursion, but ten small functions, each gone through on paper, beginning with the empty input.</p>

<h3>Marking an explanation</h3>
<p>How good was your answer? “Quite good” is no measurement. Give 0, 1 or 2 points for each of four things, and when in doubt the lower number:</p>
${tb(['', '0', '1', '2'], ['<b>How it works</b>', '“it is faster”', 'names the parts', 'says how the result comes about'], ['<b>Example</b>', 'none', 'a general one', 'a real one, with numbers'], ['<b>Cost</b>', 'none', '“needs memory”', 'says who pays, and when'], ['<b>When it fails</b>', 'nothing', '“sometimes”', 'names a case, and the reason'])}
<p>You know these four from the end of every module: how it works, an example with numbers, what it costs, and when it fails. Most people get 2 for the first and 0 for the last. That is where you can stand out.</p>

${work([
 '<b>The empty file.</b> Choose three labs from this course, and write the core of each again in 20 minutes. Which one has disappeared the most?',
 '<b>Listen to yourself.</b> Mark a recorded answer with the four points. Then let somebody else mark it. How far apart are you?',
 '<b>Hide the name.</b> Let somebody read you ten problems. Say only which idea would fit, without solving them.',
 '<b>Again after two weeks,</b> with other problems. Compare the lists of gaps.'], [
 'Write the exact sentence that you couldn’t finish. Not the subject, the sentence.',
 'Look at your gaps: which kind appears most often? Plan three times 20 minutes for it.',
 'Explain an index, a race condition and a closure, one minute each, and mark yourself.'])}
${talk(
 ask('Tell me about a project that you are proud of.', 'Four minutes at most. For whom was it, and what was the problem? One decision, with the alternative that I rejected and the reason. The greatest risk, and how I tested it. One number. What I still don’t know, or would do differently. I say which parts I wrote and which not. Then I stop and let them ask.', 'What was your own part exactly? What broke?'),
 ask('An endpoint has become slow. What do you do?', 'I ask since when, and for whom: all, or some? Then I look where the time goes: my code, the database, a foreign service, or waiting. I form several explanations, and for each a measurement that could refute it. For example: more data without an index shows in the query plan; a full pool shows as waiting before the query; a large answer shows in the bytes. I change one thing at a time.', 'It is slow only at nine in the morning. Which explanation gets more likely?'),
 ask('What do you do if you don’t know something?', 'I say so, and then what I do know nearby, and how I would find out. “I haven’t used Kafka. I know that a log with positions is behind it, from a small one that I built. I would first look up what is guaranteed about the order.” Guessing with a confident voice is the worst answer, because the next question reveals it.', 'Then find out now: how would you begin?'))}
`});
}
