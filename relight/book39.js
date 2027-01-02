// The cloud, W5: infrastructure as code (CP-0059). Written from Terraform's own documents for developers (architecture, planning behaviors, resource instance change lifecycle, destroying) and its pages on state and locking.
{
const { run, runjs, more, a, ask, box, c, tab } = window.BOOKKIT;
NEWREF('tfcore', 'Terraform, the architecture of its core, planning, and destroying', 'https://github.com/hashicorp/terraform/blob/main/docs/architecture.md', 'Documentation', 'architecture.md in full, then planning-behaviors.md and destroying.md in the same folder. They’re written for people who work on Terraform.');
NEWREF('tfstate', 'Terraform, Purpose of Terraform State', 'https://developer.hashicorp.com/terraform/language/state/purpose', 'Documentation', 'In full. It answers the question whether one could do without.');
window.NEWMOD('W5', {
 level: 'L15', title: 'Infrastructure as code', track: 'Cloud', reads: ['tfcore', 'tfstate', 'cdk'],
 gate: ['All checks in the page pass.', 'You have read a plan that would have destroyed something, and you noticed.'],
 viva: { q: '', points: ['Declarative: the end is described, and the tool finds the steps', 'References between resources make a graph; independent ones are made side by side, and deletion goes the other way', 'State maps the names in the code to the ids in the cloud, and keeps the dependencies for what has been deleted from the code', 'Create, update, replace, delete; a replacement is a deletion, and for a database that matters', 'Remote state with a lock; the state holds secrets', 'Drift: the real world differs from the state; refresh shows it, and then somebody has to decide', 'Small states, a plan in the pull request, and the same plan applied'] },
 ex: {
  'W5-1': { code: { contract: `<code>waves(resources)</code>. <code>resources</code> is an object from names to <code>{props, dependsOn}</code>. A resource needs another one if a text anywhere in its <code>props</code> (also deep inside lists and objects) contains <code>\${name.something}</code>, and if the name is in the list <code>dependsOn</code>, which may be missing. Names consist of letters, digits, <code>_</code> and <code>-</code>. Return a list of waves: in the first are all that need nothing, in the next all that only need those before, and so on, so that each comes as early as possible. In a wave the names are sorted. If a name is needed that doesn’t exist, throw an <code>Error</code> whose message contains that name. If they need each other in a circle, throw an <code>Error</code> whose message contains <code>circle</code>.`,
   stub: `function waves(resources) {\n  return [Object.keys(resources).sort()];\n}\n`,
   tests: [
    ['One after the other', () => JSON.stringify(waves({ app: { props: { net: '${subnet.id}' } }, subnet: { props: { vpc: '${vpc.id}' } }, vpc: { props: { cidr: '10.0.0.0/16' } } })) === '[["vpc"],["subnet"],["app"]]'],
    ['Side by side', () => JSON.stringify(waves({ b: { props: {} }, a: { props: {} }, c: { props: { x: 'from ${a.id} to ${b.arn}' } }, d: { props: { x: '${a.id}' } } })) === '[["a","b"],["c","d"]]'],
    ['Deep inside', () => JSON.stringify(waves({ 'my-db': { props: {} }, role_1: { props: {} }, app: { props: { env: [{ name: 'DB', value: 'pg://${my-db.host}/x' }], n: 3, off: null, role: { arn: '${role_1.arn}' } } } })) === '[["my-db","role_1"],["app"]]'],
    ['“This one first, please”', () => JSON.stringify(waves({ a: { props: {}, dependsOn: ['z'] }, z: { props: {} } })) === '[["z"],["a"]]'],
    ['There’s no such thing', () => { try { waves({ a: { props: { x: '${ghost.id}' } } }); return false } catch (e) { return e instanceof Error && e.message.includes('ghost') } }],
    ['In a circle', () => { for (const r of [{ a: { props: { x: '${b.id}' } }, b: { props: { x: '${a.id}' } }, c: { props: {} } }, { a: { props: { x: '${a.id}' } } }]) try { waves(r); return false } catch (e) { if (!/circle/.test(e.message)) return false } return true }]] } },
  'W5-2': { code: { contract: `<code>plan(config, state, forceNew)</code>. <code>config</code> maps names to <code>{type, props}</code>: what there should be. <code>state</code> maps names to <code>{type, id, props}</code>: what’s written in the notebook. <code>forceNew</code> maps a type to the list of those properties that can’t be changed while the thing exists. Return a list, sorted by name, of <code>{name, action, changed}</code>. <code>'create'</code>: only in the config. <code>'delete'</code>: only in the state. <code>'update'</code>: some properties differ, and all of them can be changed. <code>'replace'</code>: at least one of them can’t, or the type’s another one. What’s the same isn’t listed. <code>changed</code> is the sorted list of the properties that differ, including those that only one side has; if the type differs it’s <code>['type']</code>, and for create and delete it’s empty. Values can be lists and objects. The order of the keys in an object doesn’t matter, and the order in a list does.`,
   stub: `function plan(config, state, forceNew) {\n  return Object.keys(config).sort().map(name => ({ name, action: 'create', changed: [] }));\n}\n`,
   tests: [
    ['New, gone, the same', () => JSON.stringify(plan({ b: { type: 't', props: { x: 1 } }, a: { type: 't', props: {} } }, { b: { type: 't', id: '1', props: { x: 1 } }, z: { type: 't', id: '2', props: {} } }, {})) === '[{"name":"a","action":"create","changed":[]},{"name":"z","action":"delete","changed":[]}]'],
    ['Changed', () => { const r = plan({ a: { type: 't', props: { y: 2, x: 1, n: 5 } } }, { a: { type: 't', id: '1', props: { x: 0, y: 2, old: 3 } } }, { t: ['y'] }); return r.length === 1 && r[0].action === 'update' && r[0].changed.join() === 'n,old,x' }],
    ['That can’t be changed', () => { const r = plan({ db: { type: 'db', props: { size: 20, subnet: 'b' } } }, { db: { type: 'db', id: '1', props: { size: 10, subnet: 'a' } } }, { db: ['subnet', 'engine'] }); return r[0].action === 'replace' && r[0].changed.join() === 'size,subnet' }],
    ['It’s become something else', () => { const r = plan({ a: { type: 'queue', props: { x: 1 } } }, { a: { type: 'topic', id: '1', props: { x: 2 } } }, {}); return r[0].action === 'replace' && r[0].changed.join() === 'type' }],
    ['The order of keys and of lists', () => plan({ a: { type: 't', props: { o: { p: 1, q: [1, { r: 2, s: 3 }] } } } }, { a: { type: 't', id: '1', props: { o: { q: [1, { s: 3, r: 2 }], p: 1 } } } }, {}).length === 0 && plan({ a: { type: 't', props: { l: [1, 2] } } }, { a: { type: 't', id: '1', props: { l: [2, 1] } } }, {})[0].action === 'update']] } },
  'W5-3': { code: { contract: `<code>apply(config, state, cloud, save)</code>. <code>config</code> maps names to <code>{type, props}</code>, and a property may be the text <code>\${name.attr}</code> (the whole text, and only directly in <code>props</code>). <code>state</code> maps names to <code>{type, props, attrs, needs}</code>, and you change it in place. First go through the config so that whatever’s needed comes first, alphabetically where there’s a choice. Replace references by the value from <code>attrs</code> in the state. If the name isn’t in the state, call <code>cloud.create(type, props)</code>, which returns the <code>attrs</code>, and at least an <code>id</code> is in there; if the props differ from those in the state, call <code>cloud.update(type, attrs.id, props)</code>, which returns the new <code>attrs</code>; otherwise do nothing. Store the props <i>with the values put in</i>, and in <code>needs</code> the sorted names that it refers to. Afterward remove what’s in the state and not in the config, with <code>cloud.remove(type, attrs.id)</code>, and each only when nothing that’s still in the state needs it, alphabetically where there’s a choice. Call <code>save()</code> after <i>every</i> single change of the state. If the cloud throws, let it through: what’s been done is in the notebook, and the next call goes on from there.`,
   stub: `function apply(config, state, cloud, save) {\n  for (const name of Object.keys(config)) {\n    const { type, props } = config[name];\n    state[name] = { type, props, attrs: cloud.create(type, props), needs: [] };\n  }\n  save();\n}\n`,
   tests: [
    ['First what’s needed', () => { const log = []; let n = 0; const cloud = { create: (t, p) => { log.push(t + JSON.stringify(p)); return { id: 'i' + ++n, arn: 'arn' + n } } }; const s = {}; let saves = 0; apply({ app: { type: 'app', props: { net: '${net.id}', size: 2 } }, net: { type: 'net', props: { cidr: 'x' } } }, s, cloud, () => saves++); return log.join('|') === 'net{"cidr":"x"}|app{"net":"i1","size":2}' && saves === 2 && s.app.attrs.id === 'i2' && s.app.props.net === 'i1' && s.app.needs.join() === 'net' && s.net.needs.length === 0 }],
    ['A second time, nothing happens', () => { let n = 0, calls = 0; const cloud = { create: () => { calls++; return { id: 'i' + ++n } }, update: () => { calls++; return { id: 'x' } }, remove: () => calls++ }; const s = {}, c = { a: { type: 't', props: {} }, b: { type: 't', props: { x: '${a.id}', l: [1, 2] } } }; let saves = 0; apply(c, s, cloud, () => saves++); apply(c, s, cloud, () => saves++); return calls === 2 && saves === 2 }],
    ['What’s changed is passed on', () => { const log = []; const cloud = { create: (t, p) => ({ id: t, v: 1 }), update: (t, id, p) => { log.push(id + JSON.stringify(p)); return { id, v: 2 } } }; const s = {}; apply({ a: { type: 'A', props: { z: 1 } }, b: { type: 'B', props: { v: '${a.v}' } } }, s, cloud, () => { }); apply({ a: { type: 'A', props: { z: 9 } }, b: { type: 'B', props: { v: '${a.v}' } } }, s, cloud, () => { }); return log.join('|') === 'A{"z":9}|B{"v":2}' }],
    ['Taken away in the opposite order', () => { const log = []; let n = 0; const cloud = { create: () => ({ id: 'i' + ++n }), update: (t, id) => { log.push('update ' + id); return { id } }, remove: (t, id) => log.push(id) }; const s = {}; const one = { type: 't', props: {} }; apply({ a: one, b: { type: 't', props: { x: '${a.id}' } }, c: { type: 't', props: { x: '${b.id}' } }, k: one, keep: { type: 't', props: { x: '${k.id}' } } }, s, cloud, () => { }); const ids = { a: s.a.attrs.id, b: s.b.attrs.id, c: s.c.attrs.id, k: s.k.attrs.id, keep: s.keep.attrs.id }; let saves = 0; apply({ keep: { type: 't', props: { x: 'free' } } }, s, cloud, () => saves++); return log.join() === ['update ' + ids.keep, ids.c, ids.b, ids.a, ids.k].join() && Object.keys(s).join() === 'keep' && saves === 5 }],
    ['It breaks off, anywhere, and nothing’s there twice', () => { const C = { a: { type: 't', props: {} }, b: { type: 't', props: { x: '${a.id}' } }, c: { type: 't', props: { x: '${b.id}' } }, d: { type: 't', props: { x: '${a.id}' } } }; for (let k = 0; k < 9; k++) { const world = new Map(); let n = 0, calls = 0, boom = k; const hit = () => { if (calls++ === boom) { boom = -1; throw new Error('503') } }; const cloud = { create: (t, p) => { hit(); const id = 'i' + ++n; world.set(id, p); return { id } }, update: (t, id, p) => { hit(); world.set(id, p); return { id } }, remove: (t, id) => { hit(); world.delete(id) } }; let disk = '{}', s = {}; const go = c => { for (let i = 0; i < 3; i++) try { s = JSON.parse(disk); apply(c, s, cloud, () => { disk = JSON.stringify(s) }); return } catch (e) { if (e.message !== '503') throw e } }; go(C); if (world.size !== 4) return false; go({ a: C.a }); if (world.size !== 1) return false } return true }]] } },
  'W5-4': { rubric: { given: `<pre>  # aws_security_group.app will be updated in-place
  ~ ingress = [ 443 from 10.0.0.0/8 -> 443 from 0.0.0.0/0 ]

  # aws_db_instance.main must be replaced
-/+ identifier        = "shop" -> "shop-prod" # forces replacement
  ~ allocated_storage = 100 -> 200

  # aws_s3_bucket.uploads will be destroyed
  # (because aws_s3_bucket.uploads is not in configuration)

  # aws_s3_bucket.user_uploads will be created
  + bucket = "shop-user-uploads"

  # aws_ecs_service.api will be updated in-place
  ~ desired_count = 6 -> 2

Plan: 2 to add, 2 to change, 2 to destroy.</pre>`, prompt: 'A colleague writes, “I’ve only given the database more room, and a few things have better names now.” Go through the plan line by line, and say for each what would really happen, and how bad that is. Then say what you’d want changed before you agree, how one gets the same result without losing anything, and what would’ve stopped this if you’d been on vacation.', points: [
    'The database would be deleted and made anew, empty, because of a new name; the additional room alone would’ve been an update', 'The bucket isn’t renamed: one’s deleted, with everything in it or with an error because it isn’t empty, and another one’s made', 'The security group opens the port to the whole internet, and that wasn’t mentioned', 'The service goes from 6 to 2; probably somebody or an autoscaler had changed it by hand, and the code’s out of date', 'Without loss: keep the old identifier; tell Terraform with a moved block or state mv that the resource has a new name, and keep the name of the bucket', 'Splitting: the room for the database in one pull request by itself', 'Protection: prevent_destroy, deletion protection on the database, a check in the pipeline that stops at “destroy” or “replace” of things that hold data, backups that have been tried'] } } }
}, {
why: `Six months ago somebody clicked together a whole system, in an afternoon, in the web console. There are forty things in it. It works. And now you’d like to have exactly the same once more, for testing. Nobody knows how. There’s a setting somewhere that somebody changed at two in the morning, and he’s left the company. So people began to write it down as a program, and the best known tool for that is Terraform. You write what you want to have, and it works out what’s missing and makes it. How does it know that? How does it find the order? What does it remember? You’ll build a small one of your own, in three parts, and after that you’ll read its plans with very different eyes. It follows the notes that Terraform’s makers wrote for each other.`,
order: '1 2 3 W5-1 4 5 W5-2 6 7 8 9 10 W5-3 11 12 13 W5-4 14 v',
lesson: `
<h3>1. Two in the morning</h3>
<p>You click on “create”, and there it is. That’s lovely, and for an afternoon there’s nothing wrong with it. You’ll learn a lot by clicking around.</p>
<p>But then ask yourself a few questions. What do we have? Why’s port 8080 open? Who did that? Could we make the same again, in Frankfurt, by Thursday? And if somebody deletes the wrong thing, how long until it’s back?</p>
<p>The next idea’s a script. “Create the network, create the database, create the service.” And it runs wonderfully, once. And the second time it says, “there’s a network already”, and stops. Or it makes a second one. So you put an <code>if</code> around each line. And then somebody’s changed the size, and it’s there already, but it’s the wrong one. And after a month your script’s longer than your program.</p>

<h3>2. Say what, and not how</h3>
<p>So turn it around. Don’t write what should be <i>done</i>. Write what there should <i>be</i>:</p>
${c(`resource "aws_sqs_queue" "photos" {
  name                       = "photos"
  visibility_timeout_seconds = 300
}

resource "aws_lambda_function" "resize" {
  function_name = "resize"
  environment {
    variables = {
      QUEUE = aws_sqs_queue.photos.url
    }
  }
}`)}
<p>There’s a queue, and it’s called photos. There’s a function. And now the tool looks, and sees that there isn’t one, and makes it. And if you start it again? It looks, and there’s one, and it’s as it should be. So it does nothing. You can start it a hundred times.</p>
<p>It’s the builder with his houses! “What’s different? I’ll do that.” And it’s the thermostat, too. You’ll meet this idea once more in the next module, and after that you’ll see it everywhere.</p>

<h3>3. What has to come first?</h3>
<p>And in which order? You didn’t say. You could’ve written the function at the top and the queue at the bottom, and it would be the same.</p>
<p>But look at the line with <code>QUEUE</code>. The function wants to know the address of the queue. So the queue has to be there before. You’ve said it after all, without noticing. So it draws arrows, from everything that’s mentioned somewhere to whoever mentions it. And you know what that is, and you know how one walks through it.</p>
${run('Six things. What can be made at the same time, and how long does it take then, if each takes the minutes behind it?', `
needs = {'vpc': (1, []),
  'subnet': (1, ['vpc']),
  'queue':  (1, []),
  'db':     (9, ['subnet']),
  'role':   (1, ['queue']),
  'app':    (2, ['subnet', 'db', 'role'])}
ready = {}
def at(x):
    if x not in ready:
        t, before = needs[x]
        ready[x] = t + max(
            [at(b) for b in before] or [0])
    return ready[x]
for x in needs: at(x)
for x, t in sorted(ready.items(),
                   key=lambda p: p[1]):
    print(f'{x:7}ready after {t:3} min')
print('one by one:',
      sum(t for t, b in needs.values()))
`)}
<p>The queue and the network have nothing to do with each other, so it makes them at the same time. And if you draw a circle, where the first needs the second and the second needs the first, it says so before it’s touched anything.</p>
<p>And when it takes things <i>away</i>, it goes through the same drawing backward. First the app, and then the database that it was using.</p>

<h3>4. A little notebook</h3>
<p>There’s something that isn’t so easy. In your text it says “photos”. Out there, there’s a thing with the number <code>i-0abc1234</code>. How does it know that those two belong together?</p>
<p>It writes it down. In a file, and that’s called the <b>state</b>. “What’s called <code>photos</code> here is number so-and-so out there. And this is how it was when I last looked.”</p>
<p>People often ask whether one couldn’t do without that. In the beginning Terraform did! It stuck a label on each thing. But there are things that one can’t stick a label on. And then there’s a second reason, and that’s a nice little riddle. You take the database <i>out</i> of your text. So now it ought to be deleted. And what does the text say about it? Nothing. It isn’t there any more. If it weren’t for the notebook, nobody would know that there ever was one, and nobody would know that the app has to go first.</p>

<h3>5. Three columns</h3>
<p>So there are three things, and if you can keep them apart you’ve understood Terraform. There’s what you’ve <i>written</i>. There’s what’s in the <i>notebook</i>. And there’s what’s <i>really</i> there.</p>
<p>First it goes and looks what’s really there, and brings the notebook up to date. And then it compares that with your text. And now there are only a few cases:</p>
${tab(['Text', 'Notebook', 'What it does', 'Sign'], [['there', 'not there', 'make it', '+'], ['not there', 'there', 'delete it', '−'], ['there', 'there, and the same', 'nothing', ''], ['there', 'there, and something’s different', 'change it', '~'], ['there', 'there, and it can’t be changed', 'delete it, and make a new one', '−/+']])}
<p>And it doesn’t do any of that yet. It shows you. That’s the <b>plan</b>, and it’s the best part of all. You can read what’s going to happen, before it happens. Hardly anything else in our trade’s as polite as that.</p>

<h3>6. Read it to the end</h3>
<p>And that’s why it’s so dangerous to get used to it. There are forty lines, and they’re all harmless, and you type “yes”. And in line 31 there’s a little sign, minus and plus.</p>
<p>Some things can’t be changed while they exist. You can’t move a database to another network. You can’t give it another name. So it’s deleted, and a new one’s made. It has all the right settings. And there’s nothing in it.</p>
<p>It did say so. It says <code>forces replacement</code>, right beside the line that’s to blame.</p>
<p>So always look at the last line first. “2 to add, 2 to change, <b>2 to destroy</b>.” If there’s anything behind “destroy”, find out what, each and every one. And on the things that hold your data you can put a lock: <code>prevent_destroy</code>. Then it refuses, even if you’ve typed “yes”. But the lock’s in your text, too. If you take the whole thing out of the text, you’ve taken out the lock with it, and then it’s deleted after all. So for a database, switch on AWS’s own protection as well.</p>

<h3>7. First the new one, or first the old one?</h3>
<p>If something has to be replaced, there are two ways. Take the old one away and put up the new one. That’s what it does if you don’t say anything. And in between, there’s nothing there, and your visitors are looking at an error.</p>
<p>Or put up the new one first. And then tell everybody who used the old one. And then take the old one away. That’s called <code>create_before_destroy</code>, and it’s usually what you want. But then there are two of them for a moment. And if they’re both called “shop”, it won’t work, because there may only be one of that name. So don’t give things fixed names if you don’t need to.</p>
<p>And it’s catching! If the new app’s made before the old one’s gone, and it needs a new network, then that has to be made before, too. In their notes they draw it, and show that otherwise you’d get a circle.</p>

<h3>8. You only gave it a better name</h3>
<p>You’ve written <code>resource "aws_s3_bucket" "uploads"</code>. And <code>user_uploads</code> would be a nicer name. It’s only the name in your text! Nobody out there knows about it. So you change that one word.</p>
<p>What does the tool see? In the text there’s something called <code>user_uploads</code>, and it isn’t in the notebook. So, make it. And in the notebook there’s something called <code>uploads</code>, and it isn’t in the text. So, delete it.</p>
<p>It isn’t stupid. It just can’t know that you meant the same thing. So you have to tell it:</p>
${c(`moved {
  from = aws_s3_bucket.uploads
  to   = aws_s3_bucket.user_uploads
}`)}
<p>And then the plan says, “nothing to do”. And that’s the plan that you want to see after you’ve tidied up. If you’ve only tidied up, and there’s anything else in there, stop.</p>

<h3>9. Two at the same time</h3>
<p>At first the notebook’s on your computer. And then somebody joins you, and he’s got the text from GitHub, but he hasn’t got the notebook. He starts it, and the tool thinks that there’s nothing there at all. And it makes all of it a second time.</p>
<p>So put it where everybody can get at it. In S3, for instance. And now you both press “go” at ten past three. Both of you read the notebook, both of you change something, and both of you write it back. You know how that story ends by now. So there’s a <b>lock</b> on it. Whoever comes second has to wait.</p>
<p>And if somebody’s computer crashes in the middle of it, the lock stays. There’s a command that takes it away by force, and you’re asked for its number, so that you don’t take away somebody else’s. First ask in the chat whether anybody’s working on it. Always.</p>

<h3>10. It breaks off</h3>
<p>Forty things, and at number 23 it says, “Error: you’ve reached your limit.” And now? Is it all rolled back? No. There’s no such thing here. Twenty-two are there, and the others aren’t.</p>
<p>That sounds bad, and it’s quite harmless, and now you know why. After <i>each</i> one, it’s written into the notebook. So you find out what was wrong, and start it again. Twenty-two are there already, and it goes on with number 23. And if number 23 was half done? Then it’s marked as <b>tainted</b>, and the next time it’s taken away and made anew, because nobody can say what state it’s in.</p>
<p>There’s only one little gap. It’s been made out there, and before it’s in the notebook the power goes. So now there’s one that nobody knows about, and it costs money every month. You know that gap. It was there with the coins, and with the emails, and in the diary. It’s always the same one.</p>

<h3>11. Somebody clicked</h3>
<p>It’s two in the morning, and the site’s down, and somebody turns 2 into 6 in the console. It helps! And he goes back to bed, and nobody writes it into the text.</p>
<p>Three weeks later you change something quite different, and in your plan there’s a line, “6 → 2”. It’s called <b>drift</b>. What’s really there isn’t what’s written. And if you don’t look, you’ve just taken away what kept it alive.</p>
<p>So run a plan every night, just to look, and if it says anything but “no changes”, somebody gets a message. And then a person has to decide which of the two is right. The tool can’t know that.</p>
<p>And if something’s changed on purpose all the time, by the thermostat for instance, then tell it not to look there. <code>ignore_changes</code>.</p>
${box('There are forty things that somebody clicked together. How do you get those into Terraform, without making them again?', 'You write the text for it, and tell it, “this one’s number so-and-so”. That’s called import. And then you run the plan, and go on correcting your text until it says “no changes”. Begin with one.')}

<h3>12. What’s in the notebook?</h3>
<p>Open it, it’s only JSON. Scroll down a bit. And there’s the password of your database. In plain text.</p>
<p>It has to be able to compare, so it writes down everything that it knows. That’s one of the first things that people who break in look for. So never put it into Git. Encrypt it, and let very few people read it. And better still, don’t let it see the password at all. Let AWS make one, and keep it in the store for secrets, and in the text there’s only where to find it.</p>

<h3>13. Not all in one</h3>
<p>And when there are four hundred things in there, a plan takes ten minutes, and everybody’s waiting for the lock. And if you make a mistake with the logo, the database might be gone as well.</p>
<p>So make several notebooks. The network by itself, because it hardly ever changes. The data by itself, with a lock on it. And each service for itself. And then testing and production are the same text with other numbers, in two different accounts.</p>
<p>And then nobody does it from his own computer any more. Somebody opens a pull request, and a machine runs the plan, and puts it underneath as a comment. You read it there, together with the change. And when it’s merged, the machine does it. And it does exactly the plan that you’ve read, and not a fresh one. Because in the hour between, somebody may have clicked.</p>
<p>And CDK, from before? That’s one floor higher. You write Python, and it makes a long list out of it, and AWS’s own tool, CloudFormation, does what Terraform does here. It keeps the notebook for you. All of this is true for that one as well, also the bit about the better name.</p>
${more(`${a('https://github.com/hashicorp/terraform/blob/main/docs/architecture.md', 'How Terraform’s built')}, for the people who work on it, ${a('https://github.com/hashicorp/terraform/blob/main/docs/destroying.md', 'their notes about destroying')}, with the drawings, and ${a('https://developer.hashicorp.com/terraform/language/state/purpose', 'why there has to be a state')}.`)}

<h3>14. Saying it out loud</h3>
${ask('What does Terraform do between plan and apply?', 'It loads the configuration, refreshes the state against the real resources, and builds a graph from the references. For each resource it compares what’s wanted with what’s there, and decides on create, update, replace or delete. That’s the plan, and nothing’s been changed yet. Apply walks a graph made from that plan, does independent things in parallel, fills in values that were unknown before, like a new id, and writes the state after each step. If it fails halfway, a second run continues.', 'Why isn’t it rolled back?')}
${ask('What is the state for, and how do you protect it?', 'It maps the names in the code to real objects, keeps the dependencies for things that have been removed from the code, and caches attributes. Without it, Terraform wouldn’t know what it may delete. I keep it remote, encrypted, versioned, with a lock, and readable by few, because there are secrets in it. And I split it by how often things change and by how bad a mistake would be.', 'Somebody has lost the state file. What now?')}
${ask('How do you change production infrastructure safely?', 'With small changes in a pull request, with the plan in it, and somebody reads the plan and not only the code. A check stops if anything that holds data would be destroyed or replaced, and those resources have deletion protection as well. It goes to staging first, from the same modules. The applied plan is the reviewed one. Nightly, a plan looks for drift. And for a database change I know beforehand how I’d restore it, because I’ve tried.', 'It’s two in the morning and you have to change something by hand. And then?')}`,
project: { name: 'blueprint', goal: 'A small Terraform of your own, which builds something that you can see, and can be interrupted at any moment.', stages: [
 ['W5-1', 'a text and a drawing', '<p>Think up a little language, or take JSON. And the “cloud” is a folder on your disk: a network’s a folder, a server’s a file in it. Read the text, and draw the arrows. Graphviz or Mermaid will make a picture of it.</p>', ['I can see from the picture what’s made first.', 'A circle’s noticed before anything’s been touched.']],
 ['W5-2', 'the plan', '<p>Now the signs, +, ~, −, and −/+. With colors. And then look at it after you’ve changed one word, and see if it’s what you’d expected. Rename something, and be shocked.</p>', ['The last line says how many are made, changed and destroyed.', 'I have a “moved”, and after renaming the plan’s empty.']],
 ['W5-3', 'pull the plug', '<p>And now it really does it. Stop it in the middle, as often as you like. And let two of them run at the same time, and then put the lock on.</p>', ['I stopped it at 20 random moments, and it was always right in the end.', 'The second one waits, and says for whom.']],
 ['l13', 'and the real one', '<p>And then take the real Terraform, and describe something small with it. There’s a provider for Docker, and that runs at home and doesn’t cost anything. Put a plan into a pull request to yourself, and comment on it.</p>', ['There’s a pull request with a plan in it, and I found something in there.', 'I explained the three columns out loud.']]] },
tasks: {
'W5-1': { title: 'What comes first?', task: 'In the text it only says who mentions whom. Find out from that what can be made right away, what comes after that, and so on.</p><p>app mentions subnet and db. db mentions subnet. subnet mentions vpc. And there’s a queue that nobody mentions. Four waves. Which wave is the queue in?',
  hints: ['To find all the names: make one long text out of <code>props</code> with <code>JSON.stringify</code>, and look for the pattern in it.', 'Each round, take all of those whose needs have all been met. If there’s nobody, and some are left, what have you got?'],
  done: ['All checks pass.', 'I know how many at a time the real one makes, and where one can change that.'] },
'W5-2': { title: 'Plus, minus, wave', task: 'You compare the text with the notebook, and say for each thing what has to be done. And if something can’t be changed while it exists, you say that it’ll be destroyed.</p><p>A database has 10 GB in network a. Now it says 20 GB, in network a. What’s the sign? And 20 GB in network b?',
  hints: ['To compare values with each other: sort the keys of every object, also the inner ones, and then compare the texts.', 'The properties that one has to look at are those of both sides together.'],
  done: ['All checks pass.', 'I renamed a resource, and saw with my own plan what would happen.'] },
'W5-3': { title: 'Do it, and remember it', task: 'And now it really happens. First what’s needed, and then the rest. And after each single step it’s in the notebook, so that one can pull the plug at any time.</p><p>Three things, and at the second one the cloud says “error”. What’s in the notebook? And what does the second try do with the first thing?',
  hints: ['For the order, you can use your waves. Put them one behind the other. Or write a small function that first takes care of what’s needed, and then of the thing itself.', 'In the notebook the values have been put in. So compare with the values put in, too.', 'For the deletions: again and again, look for the first one that nobody in the state needs any more.'],
  done: ['All checks pass.', 'I wrote the notebook only at the very end, just to see, and looked at what the last check says.'] },
'W5-4': { title: '“I’ve only tidied up a bit”', task: 'You’re asked to look at a pull request. This is the plan that the machine has put underneath.',
  hints: ['Begin with the last line, and find both of the two that are destroyed.', 'Which of these things did the colleague mention, and which did he not?'],
  done: ['I wrote it before I looked at the list, and marked it afterwards.'] } }
});
}
