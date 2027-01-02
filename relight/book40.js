// The cloud, W6: Kubernetes (CP-0059). Written from the Kubernetes documentation (github.com/kubernetes/website): controllers, scheduler, probes, deployments, resource management, pod life cycle and services.
{
const { run, runjs, more, a, ask, box, c, tab } = window.BOOKKIT;
NEWREF('k8sctl', 'Kubernetes, Controllers', 'https://kubernetes.io/docs/concepts/architecture/controller/', 'Documentation', 'In full. It’s two pages, and it’s the idea that everything else rests on.');
NEWREF('k8sprobe', 'Kubernetes, Liveness, Readiness, and Startup Probes', 'https://kubernetes.io/docs/concepts/workloads/pods/probes/', 'Documentation', 'In full, and the warning in it twice.');
NEWREF('k8sres', 'Kubernetes, Resource Management for Pods and Containers', 'https://kubernetes.io/docs/concepts/configuration/manage-resources-containers/', 'Documentation', 'The first half: requests, limits, and the units.');
window.NEWMOD('W6', {
 level: 'L15', title: 'Kubernetes, from the inside', track: 'Cloud', reads: ['k8sctl', 'k8sprobe', 'k8sres'],
 gate: ['All checks in the page pass.', 'You have run a small cluster on your own computer, and killed things in it until you believed that it puts them back.'],
 viva: { q: '', points: ['A controller compares what’s wanted with what’s there, again and again; it doesn’t rely on having seen each event', 'Deployment, ReplicaSet, Pod: each controller only looks after one kind', 'The scheduler filters and then scores, by requests and not by real use', 'A limit for memory kills, a limit for processor time slows down', 'Startup, liveness, readiness; a liveness probe that checks a dependency restarts everything', 'A Service is a stable name for a changing set of ready pods, found by labels', 'Going away: the signal and the removal from the Service happen at the same time, so go on serving for a moment', 'etcd with Raft holds the state; everybody else talks only to the API server'] },
 ex: {
  'W6-1': { code: { contract: `<code>reconcile(set, pods)</code>. <code>set</code> is <code>{name, replicas}</code>. Each of the <code>pods</code> is <code>{name, owner, phase, ready, deleting}</code>, with a <code>phase</code> of <code>'Pending'</code>, <code>'Running'</code>, <code>'Failed'</code> or <code>'Succeeded'</code>; the last two fields may be missing, and that means no. Only pods whose <code>owner</code> is the name of the set are yours. Your pods that have failed or succeeded don’t count any more, and are removed, unless they’re being deleted already. Pods that are being deleted don’t count, and are left alone. If there are too few of the others, create the missing ones. If there are too many, remove some: first those that are <code>Pending</code>, then running ones that aren’t ready, then ready ones, and within each group the one whose name comes last first. Return <code>{create, remove}</code>, a number and a sorted list of names. Don’t change anything that you’ve been given.`,
   stub: `function reconcile(set, pods) {\n  return { create: set.replicas - pods.length, remove: [] };\n}\n`,
   tests: [
    ['Too few', () => { const r = reconcile({ name: 'a', replicas: 3 }, [{ name: 'x', owner: 'a', phase: 'Running', ready: true }]); return r.create === 2 && r.remove.length === 0 }],
    ['What belongs to others isn’t yours', () => { const r = reconcile({ name: 'a', replicas: 1 }, [{ name: 'x', owner: 'b', phase: 'Running', ready: true }, { name: 'y', owner: 'b', phase: 'Failed' }, { name: 'z', phase: 'Running' }]); return r.create === 1 && r.remove.length === 0 }],
    ['Dead ones and those that are on their way out', () => { const r = reconcile({ name: 'a', replicas: 3 }, [{ name: 'f', owner: 'a', phase: 'Failed' }, { name: 's', owner: 'a', phase: 'Succeeded' }, { name: 'd', owner: 'a', phase: 'Running', ready: true, deleting: true }, { name: 'fd', owner: 'a', phase: 'Failed', deleting: true }, { name: 'p', owner: 'a', phase: 'Pending' }]); return r.create === 2 && r.remove.join() === 'f,s' }],
    ['Too many: who goes?', () => { const P = [{ name: 'r1', owner: 'a', phase: 'Running', ready: true }, { name: 'n1', owner: 'a', phase: 'Running' }, { name: 'p1', owner: 'a', phase: 'Pending' }, { name: 'r2', owner: 'a', phase: 'Running', ready: true }, { name: 'p2', owner: 'a', phase: 'Pending' }, { name: 'n2', owner: 'a', phase: 'Running', ready: false }]; const q = n => { const r = reconcile({ name: 'a', replicas: n }, P); return r.create + ':' + r.remove.join() }; return q(6) === '0:' && q(5) === '0:p2' && q(3) === '0:n2,p1,p2' && q(1) === '0:n1,n2,p1,p2,r2' && q(0) === '0:n1,n2,p1,p2,r1,r2' }],
    ['Again and again, and it always ends well', () => { let s = 9; const rnd = n => (s = s * 16807 % 2147483647) % n; let pods = [], id = 0; for (let t = 0; t < 400; t++) { const calm = t > 380, set = { name: 'a', replicas: t < 200 ? 4 : 7 }; const before = JSON.stringify(pods), r = reconcile(set, pods); if (JSON.stringify(pods) !== before || r.create < 0) return false; for (const n of r.remove) pods.find(p => p.name === n).deleting = true; for (let i = 0; i < r.create; i++) pods.push({ name: 'p' + ++id, owner: 'a', phase: 'Pending' }); pods = pods.filter(p => !(p.deleting && rnd(3) === 0)); for (const p of pods) { if (p.phase === 'Pending' && rnd(2)) p.phase = 'Running'; else if (p.phase === 'Running') { p.ready = true; if (!calm && rnd(15) === 0) p.phase = 'Failed' } } if (pods.length > 60) return false } pods = pods.filter(p => !p.deleting); return pods.length === 7 && pods.every(p => p.phase !== 'Failed') }]] } },
  'W6-2': { code: { contract: `<code>schedule(pod, nodes)</code>. A pod is <code>{app, cpu, mem, selector, tolerates}</code>; <code>selector</code> is an object of labels that the node has to have, and <code>tolerates</code> a list of taints that it puts up with (both may be missing). A node is <code>{name, cpu, mem, labels, taints, pods}</code>; <code>pods</code> are <code>{app, cpu, mem}</code>, what’s been asked for there already. First <b>filter</b>, in this order: a taint that the pod doesn’t tolerate gives the reason <code>'taint'</code>, a label that’s missing or different <code>'label'</code>, too little left <code>'cpu'</code>, and then <code>'mem'</code>. What’s exactly enough is enough. Then <b>score</b> those that are left: the one with the fewest pods of the same <code>app</code> wins; if that’s equal, the one where the scarcer of the two would have the larger part left afterward (the smaller of free cpu / cpu and free mem / mem); if that’s equal too, the name that comes first. Return <code>{node, reasons}</code>: the name or <code>null</code>, and for each node that was filtered out, its name with the first reason.`,
   stub: `function schedule(pod, nodes) {\n  return { node: nodes[0].name, reasons: {} };\n}\n`,
   tests: [
    ['Does it fit?', () => { const n = (name, cpu, mem, pods = []) => ({ name, cpu, mem, labels: {}, taints: [], pods }); const r = schedule({ app: 'x', cpu: 2, mem: 4 }, [n('a', 4, 8, [{ app: 'y', cpu: 3, mem: 1 }]), n('b', 4, 8, [{ app: 'y', cpu: 1, mem: 5 }]), n('c', 2, 4)]); return r.node === 'c' && JSON.stringify(r.reasons) === '{"a":"cpu","b":"mem"}' }],
    ['Nowhere', () => { const r = schedule({ app: 'x', cpu: 9, mem: 9 }, [{ name: 'a', cpu: 1, mem: 1, labels: {}, taints: [], pods: [] }]); return r.node === null && r.reasons.a === 'cpu' && schedule({ app: 'x', cpu: 1, mem: 1 }, []).node === null }],
    ['Not here, please', () => { const N = [{ name: 'gpu', cpu: 99, mem: 99, labels: { kind: 'gpu' }, taints: ['gpu'], pods: [] }, { name: 'n', cpu: 4, mem: 4, labels: { kind: 'plain' }, taints: [], pods: [] }]; const a = schedule({ app: 'x', cpu: 1, mem: 1 }, N), b = schedule({ app: 'x', cpu: 1, mem: 1, tolerates: ['gpu'], selector: { kind: 'gpu' } }, N), d = schedule({ app: 'x', cpu: 1, mem: 1, selector: { kind: 'gpu' } }, N); return a.node === 'n' && a.reasons.gpu === 'taint' && b.node === 'gpu' && b.reasons.n === 'label' && d.node === null && d.reasons.gpu === 'taint' }],
    ['Not all eggs in one basket', () => { const N = ['a', 'b', 'c'].map((name, i) => ({ name, cpu: 10, mem: 10, labels: {}, taints: [], pods: i ? [{ app: 'other', cpu: 5, mem: 5 }] : [] })); const where = []; for (let i = 0; i < 6; i++) { const r = schedule({ app: 'x', cpu: 1, mem: 1 }, N); where.push(r.node); N.find(n => n.name === r.node).pods.push({ app: 'x', cpu: 1, mem: 1 }) } return where.join('') === 'abcabc' }],
    ['The scarcer one counts', () => { const N = [{ name: 'a', cpu: 10, mem: 100, labels: {}, taints: [], pods: [{ app: 'o', cpu: 7, mem: 0 }] }, { name: 'b', cpu: 10, mem: 100, labels: {}, taints: [], pods: [{ app: 'o', cpu: 5, mem: 60 }] }]; return schedule({ app: 'x', cpu: 1, mem: 1 }, N).node === 'b' }]] } },
  'W6-3': { code: { contract: `<code>rollout({replicas, surge, unavailable}, {old, fresh, ready})</code> decides the next step while an old version is being exchanged for a new one. <code>surge</code> and <code>unavailable</code> are percentages of <code>replicas</code>; the first is rounded up and the second down; if both come out as 0, the second counts as 1. <code>old</code> is how many old pods there are (all of them ready), <code>fresh</code> how many new ones, and <code>ready</code> how many of the new ones are ready. Return <code>{start, stop}</code>. Start as many new ones as you may: never more than <code>replicas</code> new ones, and old and new together never more than <code>replicas</code> plus surge. Stop as many old ones as you may: the ready ones, old and new, never fewer than <code>replicas</code> minus unavailable. Both are judged on the numbers that you were given.`,
   stub: `function rollout({ replicas, surge, unavailable }, { old, fresh, ready }) {\n  return { start: replicas, stop: old };\n}\n`,
   tests: [
    ['The first step', () => { const r = rollout({ replicas: 4, surge: 25, unavailable: 25 }, { old: 4, fresh: 0, ready: 0 }); return r.start === 1 && r.stop === 1 }],
    ['Rounded up and rounded down', () => { const r = rollout({ replicas: 10, surge: 25, unavailable: 25 }, { old: 10, fresh: 0, ready: 0 }); return r.start === 3 && r.stop === 2 }],
    ['None too few, or none too many', () => { const a = rollout({ replicas: 4, surge: 50, unavailable: 0 }, { old: 4, fresh: 0, ready: 0 }), b = rollout({ replicas: 4, surge: 0, unavailable: 50 }, { old: 4, fresh: 0, ready: 0 }); return a.start === 2 && a.stop === 0 && b.start === 0 && b.stop === 2 }],
    ['Both nothing would never end', () => { const r = rollout({ replicas: 3, surge: 0, unavailable: 10 }, { old: 3, fresh: 0, ready: 0 }); return r.stop === 1 && r.start === 0 }],
    ['All the way, for many numbers', () => { for (let n = 1; n < 24; n++) for (const surge of [0, 25, 100]) for (const unavailable of [0, 25, 60]) { const S = Math.ceil(n * surge / 100); let U = Math.floor(n * unavailable / 100); if (!S && !U) U = 1; let st = { old: n, fresh: 0, ready: 0 }, i = 0; while ((st.old || st.ready < n) && i++ < 200) { const r = rollout({ replicas: n, surge, unavailable }, { ...st }); if (!(r.start >= 0 && r.stop >= 0 && r.stop <= st.old)) return false; const next = { old: st.old - r.stop, fresh: st.fresh + r.start, ready: st.fresh }; if (next.old + next.fresh > n + S || next.fresh > n || next.old + st.ready < n - U) return false; st = next } if (i >= 200) return false } return true }],
    ['The new one’s broken: the old ones stay', () => { let st = { old: 8, fresh: 0, ready: 0 }; for (let i = 0; i < 50; i++) { const r = rollout({ replicas: 8, surge: 25, unavailable: 25 }, st); st = { old: st.old - r.stop, fresh: st.fresh + r.start, ready: 0 } } return st.old === 6 && st.fresh === 4 }]] } },
  'W6-4': { pset: { items: [
    { q: 'A node has 4 cores and 16 GiB. Each pod asks for 250m of processor and 1.5 GiB. Nothing else is running there. How many fit?', ans: 10, tol: 0, sol: '16 by processor, and 10 by memory (15 of 16). The smaller one counts.' },
    { q: 'Each of these 10 pods really uses 50m. What percentage of the processor’s being used?', ans: 12.5, tol: 0, sol: '500m of 4,000m. And still no eleventh one fits. That’s how clusters get expensive.' },
    { q: 'A startup probe asks every 10 seconds, and may fail 30 times. How many seconds does the program have to get going, about?', ans: 300, tol: 0, sol: '30 × 10.' },
    { q: 'A liveness probe asks every 10 seconds, and the third failure in a row kills. The database is gone for 45 seconds, and the probe asks the database. There are 40 pods. How many of them are restarted?', ans: 40, tol: 0, sol: 'Every one. At least 4 probes fall into those 45 seconds, so each of them has 3 failures in a row.' },
    { q: '6 replicas, 25 percent surge, 25 percent unavailable. How many pods may there be at the most during a release?', ans: 8, tol: 0, sol: '1.5 is rounded up to 2.' },
    { q: 'And how many have to be ready at all times?', ans: 5, tol: 0, sol: '1.5 is rounded down to 1, and 6 − 1.' },
    { q: 'Five machines keep the state with Raft. How many may be gone?', ans: 2, tol: 0, sol: 'Three of five is a majority.' },
    { q: 'And with four?', ans: 1, tol: 0, sol: 'A majority of four is three. So the fourth one costs money and doesn’t help. That’s why it’s always an odd number.' }] } },
  'W6-5': { rubric: { given: `<pre>kind: Deployment
spec:
  replicas: 1
  template:
    spec:
      containers:
      - name: shop
        image: shop:latest
        env:
        - name: DB_PASSWORD
          value: "summer2026"
        resources:
          limits: {memory: "400m"}
        livenessProbe:
          httpGet: {path: /health, port: 8080}
          periodSeconds: 5
          failureThreshold: 1</pre><p>And <code>/health</code> looks whether the database answers. The program needs 40 seconds to start.</p>`, prompt: 'Somebody wants to bring this into production. Go through it and say what will go wrong, in the order in which you’d repair it. For each: what would one see, and why, and what would you write instead. And say what you’d leave as it is.', points: [
    '“400m” of memory is 0.4 bytes; it has to be 400Mi; and there’s no request, neither for memory nor for processor, except the one that’s copied from the limit', 'The liveness probe kills the program before it’s up: 40 seconds to start, and the first failure is fatal. A startup probe is missing', 'The liveness probe depends on the database, and one hiccup restarts everything; the database belongs into the readiness probe at most', 'There’s no readiness probe, so requests arrive before it’s ready, and during every release', 'One replica: each release, each move and each crash is an outage', '“latest”: nobody knows what’s running, two pods may have different ones, and one can’t go back', 'The password is in plain text in a file that’s in Git: a secret, and a new password, since this one’s been seen', 'Something is left as it is, with a reason, such as no limit for the processor'] } } }
}, {
why: `There’s a word that’s in every second job ad, and people speak of it as if it were weather. Kubernetes. It’s big, and it’s got a hundred words of its own, and if you begin with those, you’ll be lost by lunchtime. So we won’t. There’s one single idea in there, and you’ve built it three times already. Look at what there should be, look at what there is, and do something about the difference. And do it again. That’s it. Everything else is somebody doing exactly that, for one particular kind of thing. So you’ll write the three most important of those yourself. And then the hundred words are only names for things that you know. It follows the project’s own documentation.`,
order: '1 2 3 W6-1 4 5 W6-2 6 7 W6-3 8 9 10 11 12 13 W6-4 W6-5 14 v',
lesson: `
<h3>1. A note on the fridge</h3>
<p>“There are always three cartons of milk.” Somebody’s stuck that on the fridge. It isn’t an order. Nobody’s said, “go and buy milk”. It only says how it ought to be.</p>
<p>And now there’s somebody in the house who walks past the fridge every minute. He opens it, he counts. Three? Good. Two? Then he gets one. And he doesn’t care <i>why</i> there are only two. Somebody’s drunk it, somebody’s dropped it, it was never there. It’s all the same to him.</p>
<p>And somebody else crosses out the 3 and writes 5. He didn’t tell him. But the next time he walks past, he’ll see it.</p>
<p>In Kubernetes those people are called <b>controllers</b>. And the notes on the fridge are files like this one:</p>
${c(`kind: Deployment
metadata: {name: shop}
spec:
  replicas: 3
  template:
    spec:
      containers:
      - image: shop:8f3a2c`)}

<h3>2. He doesn’t listen, he looks</h3>
${run('Each minute, each of them dies with a chance of 15 percent. At minute 6 somebody asks for 5. How long does it take until it’s right again, each time?', `
import random
rng = random.Random(2)
want, pods = 3, []
for minute in range(12):
    if minute == 6: want = 5
    # the world does what it likes
    pods = [p for p in pods
            if rng.random() > .15]
    have = len(pods)
    # somebody walks past the fridge
    new = max(0, want - have)
    pods = (pods + ['pod'] * new)[:want]
    print(f'{minute:3}  wanted {want}, '
          f'found {have}, now {len(pods)}')
`)}
<p>He could do it differently, couldn’t he? Somebody could ring him up each time that one dies. “One’s gone!” And then he makes one. That would be much less work.</p>
<p>And then he’s in the shower when it rings. So there’s one too few, and that’s how it stays, for ever. Because nobody’s going to ring again.</p>
<p>That’s the difference, and it’s worth remembering. If you react to what’s <i>happened</i>, you mustn’t miss anything. If you look at how it <i>is</i>, you can miss as much as you like, and you’ll get it the next time around. In practice they do get rung up, so that it goes faster. But they don’t rely on it.</p>

<h3>3. Whose milk is that?</h3>
<p>And what’s it that he’s counting? The smallest thing that there is in Kubernetes isn’t a container, it’s a <b>pod</b>. Usually there’s one container in it. Sometimes there are two that belong together and share an address, like your program and a little helper that sends its logs away. A pod lives and dies as a whole. If a program inside it crashes, it’s started again in the same place, and if it keeps crashing, then after longer and longer breaks. But nobody ever carries a pod over to another computer. If the computer’s gone, the pod’s thrown out, and there’s a new one with a new name.</p>
<p>And how does he know which ones are his? There are other people in the house, and they have notes, too. So each pod has little stickers on it. <code>app: shop</code>. Those are called <b>labels</b>, and everybody looks for what he needs by the labels. And so that two of them don’t fight over the same one, it also says on each pod who’s its owner.</p>
<p>You’re going to write him now, the one who counts. It’s short. But there are some dead ones lying around, and some that are just leaving. Do those count?</p>

<h3>4. Where does it go?</h3>
<p>So he’s made a pod. That is, he’s written a note: “There should be a pod.” It isn’t running anywhere yet. He only writes notes.</p>
<p>Now there’s a second one in the house, and he’s only looking for pods that don’t have a room. He’s called the <b>scheduler</b>. There are twenty computers, and here they’re called <b>nodes</b>. And he goes about it in two steps. First he crosses out all those where it doesn’t work. Too small, too full, “only for graphics cards”. And then he looks at the ones that are left, and gives them marks, and the best one gets it.</p>
<p>What’s best? You’d like three copies of your shop on three different computers, because one of those is going to die one day. And then you’d like it to be evenly full. And if it doesn’t fit anywhere, then it stays there, without a room. “Pending.” It isn’t an error. As soon as somebody leaves, he’ll try again. That’s the first thing that you’ll see when a cluster’s too small.</p>

<h3>5. What you’ve asked for</h3>
<p>And how does he know whether it fits? Does he look at how much is being used? No! He looks at what’s been <i>asked</i> for. You write it into the file: “I need a quarter of a processor and half a gigabyte.” That’s called a <b>request</b>. And he adds those up. Whether you ever use it doesn’t interest him.</p>
<p>So you ask for two whole processors, just to be on the safe side. And everybody does that. And then there are twenty computers, and they’re all full, and if you look inside, they’re at 12 percent. It’s the most common reason for a large bill.</p>
<p>And there’s a second number, and that one’s the <b>limit</b>. You may use more than you’ve asked for if there’s some left, but never more than that. And here comes something that one has to know. If you go over the limit with the processor, you’re slowed down. If you go over the limit with memory, you’re <i>killed</i>. “OOMKilled.” Because you can give somebody less time, but you can’t take away half of what he’s remembering.</p>
<p>And there’s one more reason to get the first number right. You can have the 3 on the fridge changed for you, by somebody who measures how busy they all are. “Keep them at 60 percent.” It’s the thermostat from the module about many servers, and here he’s called the HorizontalPodAutoscaler, or HPA. And 60 percent of what? Of what you’ve asked for. If you’ve asked for four times too much, they can be gasping for air, and he’ll think that it’s quiet.</p>
${box('Somebody writes <code>memory: 400m</code>. Why does nothing work?', 'A small m means a thousandth, as with the processor, where 400m is 0.4 of a core. So he’s asked for 0.4 bytes. He meant 400Mi. It’s in the manual as an example, so he wasn’t the first.')}

<h3>6. One works for another</h3>
<p>So who’s running your program in the end? Let’s go through it once, slowly. You send the file. “There should be a Deployment.” It’s stored, and that’s all that happens.</p>
<p>The first one walks past. He only looks after Deployments. “There ought to be a ReplicaSet for that, with three pods.” He writes a note. The second one only looks after ReplicaSets. “There should be three pods, and there are none.” He writes three notes. The third one’s the scheduler. “Those three don’t have a room.” He writes a room on each. And on each computer there sits a fourth one, he’s called the <b>kubelet</b>, and he only reads notes that have his room on them. “Ah, there’s one for me.” And <i>he</i> starts the container.</p>
<p>None of them has ever spoken to another one. They only read notes and write notes. And if one of them dies, nothing’s lost. Another one takes his place, reads what’s there, and goes on.</p>
<p>It looks complicated. But each of them, taken by himself, is so simple that you can write him in an evening. And that’s why it works.</p>

<h3>7. The new version</h3>
<p>Why are there two of them, the Deployment and the ReplicaSet? Because of this. You change the image. And now he writes a <i>second</i> ReplicaSet beside the old one. “There should be 0 of these.” And then he turns one up and the other one down, step by step. 1 and 3. 2 and 2. 3 and 1.</p>
<p>You know that game already, from the module about AWS, with the coins. How many may there be too many, and how many too few? Here they’re called <code>maxSurge</code> and <code>maxUnavailable</code>, and it’s a quarter of each if you don’t say anything.</p>
<p>And if the new version’s broken? Then the new ones never say “I’m ready”. And so he may not take away any more of the old ones. He’s stuck. And that’s good! Your shop goes on with the old version, and there’s a little less of it. After ten minutes it says somewhere that it isn’t getting anywhere. And then you say, “back”, and the first ReplicaSet’s turned up again. It’s still there, with its 0.</p>

<h3>8. Three questions</h3>
<p>“I’m ready.” Who says so? There are three questions that the kubelet can ask your program, and if you mix them up, it’ll hurt.</p>
<p>“Have you got up yet?” Until there’s a yes, he doesn’t ask anything else. That’s the <b>startup</b> probe.</p>
<p>“Are you ready?” If not, nobody’s sent to you for the moment. Nothing else happens. And as soon as you say yes, it goes on. That’s <b>readiness</b>.</p>
<p>“Are you still alive?” If not, you’re <i>shot</i>, and there’s a new one. That’s <b>liveness</b>. It’s for programs that have got stuck for ever, and can’t get out by themselves.</p>
<p>And now somebody writes into the third one, “look whether the database answers”. You know what happens. The database has a hiccup, and all forty of them are shot, at the same moment. And all forty start again at the same time, and they all want something from the database. In the manual there’s a warning about it, in a box of its own. If you don’t know what to write there, leave the third one out. A program that crashes is started again anyway.</p>

<h3>9. A name that stays</h3>
<p>Pods come and go, and each one gets a new address. So how does your shop find the one that does the payments?</p>
<p>There’s something called a <b>Service</b>. It’s got a name and an address, and those stay. And it has a label that it looks for: “everything with <code>app: payments</code>”. And there’s somebody, and by now you’d have guessed that, who walks past and makes a list of all the pods that have that sticker <i>and</i> are ready. And whoever calls the name gets one of those.</p>
<p>It’s the same as with the load balancer and the target group. Only that it’s inside, and it’s everywhere.</p>
<p>And if somebody from outside wants to come in, there has to be a door. That’s an Ingress, or a Gateway, and it says “shop.example.com goes to this Service, and /api to that one”.</p>
<p>And when it doesn’t work, it’s nearly always the sticker. <code>app: payment</code> and <code>app: payments</code>. There’s no error. The list’s just empty. So look at the list first.</p>

<h3>10. Going, going</h3>
<p>And now one of them has to go. There’s a release, or the computer needs an update. And two things happen <i>at the same time</i>. The kubelet sends it the signal, “please finish”. And somebody takes it off the list.</p>
<p>At the same time. Not one after the other. So your program hears the signal, and it’s well brought up, and closes the door right away. And a tenth of a second later somebody comes who’s still got the old list. Error.</p>
<p>It happens with every release, to a few people, and nobody can find it, because it’s gone before you look. And the cure looks so silly that one’s embarrassed to write it down. When the signal comes, <i>wait for five seconds</i>, and go on serving as if nothing had happened. Then stop taking new ones. Then finish the old ones. Then go. You’ve got 30 seconds, and after that it isn’t a question any more.</p>

<h3>11. Where are the notes?</h3>
<p>All of those notes have to be somewhere. They’re in a small database, and it’s called <b>etcd</b>. And there are three of it, or five, and they use Raft so that they agree. So at the very bottom of all this there’s the thing that you’ve built with Rust, or that you’re going to build soon.</p>
<p>And nobody talks to it directly. There’s one counter, and it’s called the <b>API server</b>. You talk to it, and the scheduler does, and the controllers, and all the kubelets. It looks at who you are, and what you may do, and whether your file makes any sense. And if two people change the same note at once, there’s a version number on it, and the second one’s told, “that’s old, have another look”. The “only if” again!</p>
<p>And if all of that’s gone? The scheduler, the counter, the notes, all of it. What happens to your shop? Nothing, at first. The containers go on running. Only that nobody’s walking past the fridge any more. That’s rather well thought out.</p>

<h3>12. Some things have a memory</h3>
<p>All of this is so easy because one pod’s as good as another. Throw it out, take a new one. And a database? That one has a disk, and there’s a year of work on it.</p>
<p>There’s a separate kind of note for that, a <b>StatefulSet</b>. Those have fixed names, <code>db-0</code>, <code>db-1</code>, <code>db-2</code>, and each has a disk of its own, and it gets that one back when it’s been moved. And they’re started one after the other, and not all at once.</p>
<p>It can be done, and people do it. But ask yourself who’s going to restore it at three in the morning. If you’re on AWS, take RDS or DynamoDB, and keep only those things in the cluster that you can throw away. I’d do that for as long as I could.</p>

<h3>13. Do you need it?</h3>
<p>Be honest. You’ve got one program and a database. It’s like buying a bus in order to go and get bread. Somebody has to drive it, and it needs a garage, and every few months there’s a new version, and you have to keep up.</p>
<p>On AWS there’s ECS, and you’ve met that. It can do three quarters of this, and there’s a tenth of the words. And there’s EKS, and that’s Kubernetes, and AWS looks after the notes and the counter.</p>
<p>When’s it worth it? If you’ve got thirty services and five teams, and they all want to do it in the same way. If you have to run in different clouds, or in somebody’s basement. If you need something that somebody else has already written a controller for. Because that’s the nicest part. You can invent your own kind of note, “there should be a birthday cake”, and write your own little man who walks past.</p>
${more(`${a('https://kubernetes.io/docs/concepts/architecture/controller/', 'Two pages about controllers')}, and that’s the whole idea, ${a('https://kubernetes.io/docs/concepts/workloads/pods/probes/', 'the three questions')}, and ${a('https://kind.sigs.k8s.io/', 'kind')}, which gives you a whole cluster on your own computer, in Docker, for nothing.`)}

<h3>14. Saying it out loud</h3>
${ask('What happens when you run kubectl apply on a Deployment?', 'The API server authenticates me, checks the object and stores it in etcd. The Deployment controller sees it and creates a ReplicaSet, whose controller creates Pods. They have no node yet, so the scheduler filters and scores the nodes and binds each Pod to one. The kubelet there pulls the image, starts the container and runs the probes. Once it’s ready, the Pod’s address is added to the endpoints of the Service. Each of them only watches the API server, and works on the difference.', 'The Pod stays in Pending. What do you look at?')}
${ask('What is the difference between liveness and readiness?', 'Readiness decides whether a Pod gets traffic; it can go back and forth, and nothing’s restarted. Liveness decides whether the container’s killed and started again, so it should only fail if a restart is what helps, like a deadlock. Neither should make the whole fleet fail at once because of a shared dependency; for liveness that would be a disaster. A slow start gets a startup probe, and not a generous liveness probe.', 'Your Pods restart every few minutes. How do you proceed?')}
${ask('When would you not use Kubernetes?', 'When a few services and one small team would spend more time on the cluster than on the product. ECS with Fargate or even a single machine gives deployments, health checks and scaling with far less to know. I’d go for Kubernetes with many services and teams, when portability matters, or when I need its ecosystem of operators. And I’d keep databases in managed services as long as I can. The images are the same, so one can move later.', 'Your company has decided on it. What do you set up first?')}`,
project: { name: 'steward', goal: 'A tiny Kubernetes that runs real processes on your computer, and puts back whatever you kill.', stages: [
 ['W6-1', 'the one who counts', '<p>A file says how many there should be, and of what. And your program starts real processes, and walks past every second. Kill some of them. Change the file while it’s running. And then kill <i>your program</i> and start it again, and see if it still knows which ones are his.</p>', ['After a restart it takes over the ones that are running, and doesn’t start them a second time.', 'I can change the number in the file, and a second later it’s right.']],
 ['W6-2', 'three computers', '<p>Now pretend that there are three computers, three folders with a size each. And somebody who decides where each one goes. Switch off one of the three.</p>', ['Three copies are in three places.', 'If one place is gone, its processes turn up somewhere else.']],
 ['W6-3', 'a new version', '<p>And exchange them, step by step, while a little program’s sending requests all the time. Then bring out a broken version.</p>', ['Not one request was lost during a good release.', 'The broken version stopped by itself, and the old one went on.']],
 ['l13', 'the real one', '<p>And now install <code>kind</code>, and do the same three things again with the real one. It’ll take you an evening, and you’ll know what each of the words means. Write down where yours is different.</p>', ['I have a list: my word, their word.', 'I told somebody the story with the fridge, and then he understood what a controller is.']]] },
tasks: {
'W6-1': { title: 'The one who counts', task: 'How many should there be, and how many are there? Make the missing ones, and take away what’s too much. And then it’s somebody’s turn again.</p><p>There should be 3. There’s one that’s running, one that’s failed, one that’s just being deleted, and one that belongs to somebody else. How many do you make? And what do you take away?',
  hints: ['First pick out your own, and then put them into three heaps: dead, leaving, alive. Only the last heap’s counted.', 'For “who goes first”, give each of them a number, 0, 1 or 2, and sort by that, and then by the name, backward.'],
  done: ['All checks pass.', 'I know why he doesn’t count those that are leaving, and what would happen if he did.'] },
'W6-2': { title: 'Is there a room?', task: 'A pod needs a place. First cross out all the computers where it doesn’t work, and say why not. And then take the best of the others.</p><p>Three computers, each with 4 processors. On a there are 3 in use, on b there’s one, and on c none. The pod needs 2. And there’s already one of the same kind on c. Where does it go?',
  hints: ['One function for “why not?”, and it returns the first reason or nothing. And one that gives the marks.', 'If you sort, compare the three things one after the other, and only go on to the next one if they’re equal.'],
  done: ['All checks pass.', 'I know why he looks at what’s been asked for and not at what’s being used.'] },
'W6-3': { title: 'One step further', task: 'Old ones out, new ones in, and never too few and never too many. In the module about AWS you wrote down all the steps in a row. Here you only say what comes <i>next</i>, and then somebody does it, and asks you again. That’s how a controller thinks.</p><p>Ten old ones, and none that are new. A quarter more, a quarter less. How many may you start, and how many may you stop?',
  hints: ['There are two limits for starting. Take the smaller one.', 'How many are ready right now, old and new together? Everything above the minimum may go, but only old ones.', 'And if something comes out below 0, it’s 0.'],
  done: ['All checks pass.', 'I let the new version never get ready, and looked at where it stops.'] },
'W6-4': { title: 'With a pencil', task: 'Eight sums about rooms, questions and majorities.</p><p>To warm up: 1 GiB is 1,024 MiB. So on a computer with 8 GiB there’s room for 16 pods with 512 MiB each. In theory. The computer needs a little for itself.',
  hints: ['If there are two limits, work out both, and take the smaller one.'],
  done: ['I did all of them on paper first, and can explain the ones that I’d got wrong.'] },
'W6-5': { title: 'Is this all right?', task: 'A colleague shows you a file. “It works on my machine,” he says, and it does. Eighteen lines, and there are at least seven things in there that’ll hurt.',
  hints: ['Go through it with a clock in your hand. Second 0, the container’s started. Second 5, what happens? And second 10?'],
  done: ['I wrote it before I looked at the list, and marked it afterwards.'] } }
});
}
