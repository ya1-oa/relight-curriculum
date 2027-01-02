// On the job, O3: who may do that (CP-0064). Written from sources read to the last line: AWS, Policy evaluation logic (two pages) and Security best practices in IAM;
// OWASP's cheat sheets on Authorization, Multi-Tenant Security and Logging; PostgreSQL 19, 5.10 Row Security Policies; Kubernetes, RBAC good practices; OpenFGA, Concepts.
// What PostgreSQL answers on the pages was run here, on PostgreSQL 19.0.
{
const { run, runjs, more, a, ask, box, c, tab } = window.BOOKKIT, ref = window.NEWREF;
ref('iameval', 'AWS, How the enforcement code decides', 'https://docs.aws.amazon.com/IAM/latest/UserGuide/reference_policies_evaluation-logic_policy-eval-denyallow.html', 'Documentation', 'In full, with the picture. And then the page with the best practices.');
ref('owaspauthz', 'OWASP, Authorization Cheat Sheet, and Multi-Tenant Security', 'https://cheatsheetseries.owasp.org/cheatsheets/Authorization_Cheat_Sheet.html', 'Guide', 'Both in full.');
ref('pgrls', 'PostgreSQL, Row Security Policies', 'https://www.postgresql.org/docs/current/ddl-rowsecurity.html', 'Documentation', 'In full. The long example at the end is about a gap that only opens when two people do something at the same time.');
ref('openfga', 'OpenFGA, Concepts', 'https://openfga.dev/docs/concepts', 'Documentation', 'In full. It’s the idea of Google’s Zanzibar as something you can install.');
ref('owasplog', 'OWASP, Logging Cheat Sheet', 'https://cheatsheetseries.owasp.org/cheatsheets/Logging_Cheat_Sheet.html', 'Guide', 'The lists: what to write down, and what never to.');

const esc = t => t.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
// A short checksum for the third exercise. Not for real use: at work you take SHA-256.
function mark(text) { let a = 0xdeadbeef, b = 0x41c6ce57; for (const ch of String(text)) { const k = ch.codePointAt(0); a = Math.imul(a ^ k, 2654435761); b = Math.imul(b ^ k, 1597334677) } a = Math.imul(a ^ (a >>> 16), 2246822507) ^ Math.imul(b ^ (b >>> 13), 3266489909); b = Math.imul(b ^ (b >>> 16), 2246822507) ^ Math.imul(a ^ (a >>> 13), 3266489909); return (b >>> 0).toString(16).padStart(8, '0') + (a >>> 0).toString(16).padStart(8, '0') }

AW('O3', {
words: [
 ['Authentication, authorization (authn, authz)', 1, 'Who are you, and what may you do?'],
 ['IDOR, broken object-level authorization', 2, 'You change the number in the address, and you’re looking at somebody else’s things.'],
 ['Deny by default, fail closed', 3, 'If nobody’s said yes, it’s no; and also if the check itself is broken.'],
 ['RBAC, role', 4, 'People get roles, and roles get rights.'],
 ['ABAC, attributes, conditions', 5, 'The rule looks at properties: of the person, of the thing, of the moment.'],
 ['ReBAC, relationship tuples, Zanzibar', 6, 'Who’s related to what: owner, member, in this folder.'],
 ['Principal, resource, action', 8, 'Who, to what, what.'],
 ['IAM policy, explicit deny, implicit deny', 8, 'A rule at AWS. Somebody’s said no, and nobody’s said yes.'],
 ['Service control policy, permissions boundary', 9, 'The fence around everybody, and the one around a single person. They allow nothing by themselves.'],
 ['Role assumption, temporary credentials, STS', 10, 'Putting on a role for an hour, and the key that belongs to it.'],
 ['Tenant, multi-tenancy, SaaS', 11, 'One customer among many in the same system.'],
 ['Row-level security, RLS', 12, 'The database itself decides which rows somebody sees.'],
 ['Session pooling, SET LOCAL', 13, 'Connections are used again, and a setting that ends with the transaction.'],
 ['Audit log, audit trail', 14, 'Who did what, when, to which thing, and whether it worked.'],
 ['Tamper-evident, append-only, WORM', 15, 'You’d notice if somebody changed it; and it can only be added to.'],
 ['SOC 2, access review', 16, 'An examination that large customers ask for, and going through the rights regularly.'],
 ['Break-glass account', 16, 'The emergency key behind glass, with an alarm.']],
real: `<p>A rule for a program that only writes invoices into one folder. This is what the small kind looks like:</p>
${c(`{
  "Version": "2012-10-17",
  "Statement": [{
    "Effect": "Allow",
    "Action": ["s3:PutObject"],
    "Resource":
      "arn:aws:s3:::acme-docs/invoices/*"
  }, {
    "Effect": "Deny",
    "Action": "*",
    "Resource": "*",
    "Condition": { "Bool":
      { "aws:SecureTransport": "false" } }
  }]
}`)}
<p>And when something says <code>AccessDenied</code>, don’t give it <code>*</code> “just to see”. Ask AWS:</p>
${c(`# who am I at the moment?
aws sts get-caller-identity

# would this be allowed?
aws iam simulate-principal-policy \\
  --policy-source-arn $ROLE_ARN \\
  --action-names s3:PutObject \\
  --resource-arns \\
    arn:aws:s3:::acme-docs/invoices/7.pdf

# who can do that in Kubernetes?
kubectl auth can-i delete pods -n shop \\
  --as=system:serviceaccount:shop:web`)}
<p>In Kubernetes, look twice at two rights that seem harmless. Whoever may <code>list</code> secrets can read all of them. And whoever may create a pod in a namespace can have all the secrets of that namespace put into it.</p>
<p>And this is the lock in the database, the way you’ve seen it on the pages, with everything that belongs to it:</p>
${c(`ALTER TABLE notes
  ENABLE ROW LEVEL SECURITY;
ALTER TABLE notes
  FORCE ROW LEVEL SECURITY;
CREATE POLICY mine ON notes USING (
  tenant = current_setting('app.tenant')::int
);
CREATE ROLE web LOGIN NOBYPASSRLS;
GRANT SELECT, INSERT, UPDATE, DELETE
  ON notes TO web;

-- for every request:
BEGIN;
SELECT set_config('app.tenant', '42', true);
SELECT id, body FROM notes;
COMMIT;`)}
<p>And a test that runs on every change: it goes through all tables that have a column <code>tenant</code>, and turns red if one of them has no such lock. The table that somebody adds next spring is the one that’ll be forgotten.</p>`,
ticket: { title: '“I can see another company’s invoice”', from: 'From support, Wednesday, 4:25 p.m.', text: '“A customer has sent us a screenshot. He opened the link to his invoice, number 20817, and typed 20818 out of curiosity. That one belongs to somebody else. He’s being very nice about it. He’d like to know if others can see his.”',
 done: ['The hole is closed, today, and there’s a test that finds it.', 'You know how long it’s been open, and who looked at what.', 'Somebody who decides about it knows about it, before anybody writes to customers.'],
 answer: `<p><b>In the first ten minutes.</b> Tell your boss and whoever’s responsible for security and data protection. Not after you’ve fixed it. There are deadlines by law for some of these things, and whether they apply isn’t your decision. And write down the time.</p><p><b>Close it.</b> The query gets the company in it, <code>WHERE id = $1 AND company = $2</code>, with the company from the session and not from the address. Whoever asks for somebody else’s gets a 404, as though it didn’t exist. And don’t just make the numbers harder to guess. Links get passed on.</p><p><b>Where else?</b> Somebody who forgot it here forgot it somewhere else, too. Go through every address that has a number in it, also the PDF, the export, and the one for the mobile app. Write one test that takes two companies and tries everything of the one with the session of the other.</p><p><b>How bad was it?</b> In the log of accesses: all requests in which the company of the invoice isn’t that of the session, as far back as it goes. If there’s no such log, say so, just like that. “We can’t tell” is a different sentence from “nothing happened.”</p><p><b>And then.</b> An answer to that nice man, by whoever’s responsible for it. Thank him. And in the weeks after, the lock in the database, so that the next forgotten line doesn’t matter.</p>` }
});

window.NEWMOD('O3', {
 level: 'L16', title: 'Who may do that', track: 'On the job', reads: ['owaspauthz', 'iameval', 'pgrls', 'openfga', 'owasplog'],
 gate: ['All checks in the page pass.', 'In a project of yours, two customers share a database, and a test tries everything of the one with the session of the other.'],
 viva: { q: '', points: ['Who you are and what you may do are two questions, and the second one is asked for each single thing', 'If nobody’s said yes, it’s no', 'Roles say what kind of thing, relations say which one', 'A no beats every yes; fences allow nothing, they only take away', 'Keys that are valid for an hour instead of for ever', 'The customer comes from the session, never from the request', 'The database checks it once more, with a setting that ends with the transaction', 'A log of who did what, which nobody can quietly change'] },
 ex: {
  'O3-1': { code: { contract: `<code>decide(policies, request)</code> → <code>{allow, why}</code>. <code>request</code> is <code>{action, resource}</code>, for instance <code>{action: 's3:GetObject', resource: 'docs/invoices/7.pdf'}</code>. <code>policies</code> is <code>{identity, resource, boundary, org}</code>: four lists of statements, and each of them may be missing. A statement is <code>{effect, actions, resources}</code>, with <code>'Allow'</code> or <code>'Deny'</code> and two lists of patterns. In a pattern, <code>*</code> stands for any number of characters, also none, and <code>?</code> for exactly one. Actions are compared without regard to capitals, resources exactly. A statement applies if one of its actions and one of its resources fit. In this order: (1) If a <code>Deny</code> applies in any of the four lists: no, <code>'explicit deny'</code>. (2) If <code>org</code> is there and no <code>Allow</code> in it applies: no, <code>'org'</code>. (3) If an <code>Allow</code> in <code>resource</code> applies: yes, <code>'resource'</code>. (4) If no <code>Allow</code> in <code>identity</code> applies: no, <code>'implicit deny'</code>. (5) If <code>boundary</code> is there and no <code>Allow</code> in it applies: no, <code>'boundary'</code>. (6) Otherwise: yes, <code>'identity'</code>.`,
   stub: `function decide(policies, request) {\n  for (const s of policies.identity) {\n    if (s.actions.includes(request.action))\n      return { allow: true, why: 'identity' };\n  }\n  return { allow: false, why: 'implicit deny' };\n}\n`,
   tests: [
    ['Nobody’s said yes, and somebody’s said no', () => { const A = (actions, resources, effect = 'Allow') => ({ effect, actions, resources }), d = (p, action, resource) => { const r = decide(p, { action, resource }); return r.allow + ' ' + r.why }; return d({}, 's3:GetObject', 'a') === 'false implicit deny' && d({ identity: [] }, 's3:GetObject', 'a') === 'false implicit deny' && d({ identity: [A(['s3:GetObject'], ['a'])] }, 's3:GetObject', 'a') === 'true identity' && d({ identity: [A(['s3:GetObject'], ['a'])] }, 's3:GetObject', 'b') === 'false implicit deny' && d({ identity: [A(['*'], ['*']), A(['s3:Delete*'], ['*'], 'Deny')] }, 's3:DeleteObject', 'a') === 'false explicit deny' && d({ identity: [A(['*'], ['*'], 'Deny'), A(['*'], ['*'])] }, 'x:y', 'a') === 'false explicit deny' }],
    ['Stars and question marks', () => { const d = (act, res, a, r) => decide({ identity: [{ effect: 'Allow', actions: [act], resources: [res] }] }, { action: a, resource: r }).allow; return d('s3:Get*', 'docs/*', 's3:GetObject', 'docs/a/b.pdf') && d('S3:getobject', '*', 's3:GetObject', '') && !d('s3:Get*', 'docs/*', 's3:PutObject', 'docs/a') && !d('s3:*', 'docs/*', 's3:GetObject', 'Docs/a') && !d('s3:*', 'docs/?.pdf', 's3:GetObject', 'docs/10.pdf') && d('s3:*', 'docs/?.pdf', 's3:GetObject', 'docs/7.pdf') && !d('s3:*', 'docs/?.pdf', 's3:GetObject', 'docs/7xpdf') && !d('s3:*', 'docs/*.pdf', 's3:GetObject', 'docs/7.pdf.exe') && !d('s3:Get', '*', 's3:GetObject', 'a') && d('s3:*', 'a+(b)[c]*', 's3:X', 'a+(b)[c]d') }],
    ['Fences take away, and give nothing', () => { const yes = (act, res = ['*']) => [{ effect: 'Allow', actions: act, resources: res }], d = (p, action) => { const r = decide(p, { action, resource: 'x' }); return r.allow + ' ' + r.why }; return d({ boundary: yes(['*']) }, 'a:b') === 'false implicit deny' && d({ org: yes(['*']) }, 'a:b') === 'false implicit deny' && d({ identity: yes(['*']), boundary: yes(['s3:*']) }, 'ec2:Run') === 'false boundary' && d({ identity: yes(['*']), boundary: [] }, 's3:Get') === 'false boundary' && d({ identity: yes(['*']), boundary: yes(['s3:*']) }, 's3:Get') === 'true identity' && d({ identity: yes(['*']), org: yes(['s3:*']) }, 'ec2:Run') === 'false org' && d({ identity: yes(['*']), org: [] }, 's3:Get') === 'false org' }],
    ['What the thing itself allows', () => { const S = (effect, act) => [{ effect, actions: act, resources: ['*'] }], d = p => { const r = decide(p, { action: 's3:Get', resource: 'x' }); return r.allow + ' ' + r.why }, y = S('Allow', ['*']), n = S('Deny', ['*']); return d({ resource: y }) === 'true resource' && d({ resource: y, boundary: [] }) === 'true resource' && d({ resource: y, org: [] }) === 'false org' && d({ resource: y, identity: n }) === 'false explicit deny' && d({ resource: y, boundary: n }) === 'false explicit deny' && d({ identity: y, resource: n }) === 'false explicit deny' && d({ identity: y, resource: [] }) === 'true identity' && d({ identity: y, org: n }) === 'false explicit deny' }]] } },
  'O3-2': { code: { contract: `<code>makeShares(facts)</code> → <code>{check(user, relation, object), list(user, relation)}</code>. A fact is a list of three texts: <code>['user:ann', 'editor', 'doc:plan']</code>, “Ann is an editor of the plan.” Three relations are about things: whoever’s <code>owner</code> is also <code>editor</code>, and whoever’s <code>editor</code> is also <code>viewer</code>. <code>['user:bo', 'member', 'team:x']</code> puts Bo into a team. In the first place, instead of a person there can also be a whole team, <code>'team:x#member'</code>, also as a member of another team. And <code>['folder:f', 'parent', 'doc:plan']</code> means that the plan lies in the folder f. Whatever somebody may do with the folder, he may do with everything in it, also if there are folders in folders. <code>'user:*'</code> stands for everybody. <code>check</code> → <code>true</code> or <code>false</code>, for all four relations except <code>parent</code>. <code>list</code> → all objects that begin with <code>doc:</code> and for which <code>check</code> says yes, sorted. Teams may contain each other in a circle, and folders as well, and it still has to come to an end.`,
   stub: `function makeShares(facts) {\n  return {\n    check(user, relation, object) {\n      return facts.some(f => f[0] === user\n        && f[1] === relation && f[2] === object);\n    },\n    list(user, relation) { return []; }\n  };\n}\n`,
   tests: [
    ['More includes less', () => { const s = makeShares([['user:ann', 'owner', 'doc:a'], ['user:bo', 'editor', 'doc:a'], ['user:cy', 'viewer', 'doc:a'], ['user:*', 'viewer', 'doc:b']]), k = (u, r, o = 'doc:a') => s.check('user:' + u, r, o); return k('ann', 'owner') && k('ann', 'editor') && k('ann', 'viewer') && !k('bo', 'owner') && k('bo', 'viewer') && !k('cy', 'editor') && k('zoe', 'viewer', 'doc:b') && !k('zoe', 'editor', 'doc:b') && !k('zoe', 'viewer') && s.check('user:ann', 'viewer', 'doc:none') === false }],
    ['Teams in teams', () => { const s = makeShares([['team:dev#member', 'editor', 'doc:a'], ['team:web#member', 'member', 'team:dev'], ['user:bo', 'member', 'team:web'], ['user:cy', 'member', 'team:dev']]); return s.check('user:bo', 'editor', 'doc:a') && s.check('user:bo', 'viewer', 'doc:a') && s.check('user:bo', 'member', 'team:dev') && s.check('user:cy', 'editor', 'doc:a') && !s.check('user:cy', 'member', 'team:web') && !s.check('user:dee', 'viewer', 'doc:a') && !s.check('user:bo', 'owner', 'doc:a') }],
    ['Folders in folders', () => { const s = makeShares([['folder:all', 'parent', 'folder:hr'], ['folder:hr', 'parent', 'doc:pay'], ['folder:all', 'parent', 'doc:menu'], ['user:ann', 'owner', 'folder:all'], ['user:bo', 'viewer', 'folder:hr'], ['user:cy', 'editor', 'doc:pay']]); return s.check('user:ann', 'editor', 'doc:pay') && s.check('user:bo', 'viewer', 'doc:pay') && !s.check('user:bo', 'editor', 'doc:pay') && !s.check('user:bo', 'viewer', 'doc:menu') && !s.check('user:cy', 'viewer', 'folder:hr') && s.list('user:ann', 'viewer').join() === 'doc:menu,doc:pay' && s.list('user:bo', 'viewer').join() === 'doc:pay' && s.list('user:bo', 'owner').length === 0 }],
    ['In a circle', () => { const s = makeShares([['team:a#member', 'member', 'team:b'], ['team:b#member', 'member', 'team:a'], ['user:bo', 'member', 'team:a'], ['team:b#member', 'viewer', 'doc:x'], ['folder:p', 'parent', 'folder:q'], ['folder:q', 'parent', 'folder:p'], ['folder:q', 'parent', 'doc:y'], ['user:cy', 'editor', 'folder:p']]); return s.check('user:bo', 'viewer', 'doc:x') && !s.check('user:cy', 'viewer', 'doc:x') && s.check('user:cy', 'viewer', 'doc:y') && !s.check('user:bo', 'viewer', 'doc:y') }]] } },
  'O3-3': { code: { contract: `<code>handle(session, req, {notes, cache})</code> answers a request about notes. <code>notes</code> is a list of <code>{id, tenant, owner, text}</code>, and <code>cache</code> is a <code>Map</code> that all customers share. <code>session</code> is <code>null</code> or <code>{user, tenant, role}</code>, and the roles are <code>'viewer'</code>, <code>'editor'</code> and <code>'admin'</code>. Without a session → <code>{status: 401}</code>. Requests: <code>{do: 'get', id}</code> → <code>{status: 200, body: text}</code>. <code>{do: 'list'}</code> → <code>{status: 200, body: [ids]}</code>, all of this customer, sorted. The list has to be kept in the cache, and taken from there when it’s in it. <code>{do: 'write', id, text}</code> changes the text: an <code>admin</code> may change all of them, an <code>editor</code> only his own, a <code>viewer</code> none. <code>{do: 'add', id, text}</code>: <code>editor</code> and <code>admin</code>; the new note belongs to him and his customer, whatever else <code>req</code> says; afterwards, <code>list</code> has to show it. Both → <code>{status: 200}</code>. Somebody else’s note, or one that isn’t there → <code>{status: 404}</code>, for everybody. Not allowed, or something other than these four → <code>{status: 403}</code>.`,
   stub: `function handle(session, req, { notes, cache }) {\n  if (req.do === 'get') {\n    const n = notes.find(n => n.id === req.id);\n    return { status: 200, body: n.text };\n  }\n  if (req.do === 'list') {\n    if (!cache.has('list'))\n      cache.set('list', notes.map(n => n.id));\n    return { status: 200, body: cache.get('list') };\n  }\n  if (req.do === 'add') {\n    notes.push({ tenant: session.tenant, ...req });\n    return { status: 200 };\n  }\n}\n`,
   tests: [
    ['Nobody’s logged in, and somebody asks for nonsense', () => { const w = { notes: [{ id: 1, tenant: 't', owner: 'a', text: 'x' }], cache: new Map() }, s = { user: 'a', tenant: 't', role: 'admin' }; return handle(null, { do: 'get', id: 1 }, w).status === 401 && handle(s, { do: 'get', id: 1 }, w).body === 'x' && handle(s, { do: 'drop' }, w).status === 403 && handle(s, {}, w).status === 403 && handle(s, { do: 'get', id: 2 }, w).status === 404 }],
    ['The neighbor tries everything', () => { const w = { notes: [{ id: 3, tenant: 't1', owner: 'a', text: 'mine' }, { id: 1, tenant: 't1', owner: 'b', text: 'b' }, { id: 2, tenant: 't2', owner: 'z', text: 'other' }], cache: new Map() }, a = { user: 'a', tenant: 't1', role: 'viewer' }, z = { user: 'z', tenant: 't2', role: 'admin' }; const first = handle(a, { do: 'list' }, w), second = handle(z, { do: 'list' }, w); return first.body.join() === '1,3' && second.body.join() === '2' && handle(z, { do: 'get', id: 3 }, w).status === 404 && handle(z, { do: 'write', id: 3, text: 'ha' }, w).status === 404 && handle(z, { do: 'get', id: 3, tenant: 't1' }, w).status === 404 && w.notes[0].text === 'mine' }],
    ['Who may change what', () => { const w = { notes: [{ id: 1, tenant: 't', owner: 'e', text: '1' }, { id: 2, tenant: 't', owner: 'x', text: '2' }], cache: new Map() }, S = (user, role) => ({ user, tenant: 't', role }), W = (s, id) => handle(s, { do: 'write', id, text: 'new' }, w).status; return W(S('e', 'viewer'), 1) === 403 && w.notes[0].text === '1' && W(S('e', 'editor'), 1) === 200 && w.notes[0].text === 'new' && W(S('e', 'editor'), 2) === 403 && w.notes[1].text === '2' && W(S('q', 'admin'), 2) === 200 && W(S('q', 'boss'), 2) === 403 && handle(S('v', 'viewer'), { do: 'add', id: 9, text: 't' }, w).status === 403 && w.notes.length === 2 }],
    ['He smuggles something in', () => { const w = { notes: [{ id: 1, tenant: 't1', owner: 'a', text: '1' }], cache: new Map() }, a = { user: 'a', tenant: 't1', role: 'editor' }, z = { user: 'z', tenant: 't2', role: 'editor' }; handle(a, { do: 'list' }, w); handle(z, { do: 'list' }, w); handle(z, { do: 'add', id: 5, text: 'hi', tenant: 't1', owner: 'a' }, w); const n = w.notes.find(n => n.id === 5); return n.tenant === 't2' && n.owner === 'z' && handle(z, { do: 'list' }, w).body.join() === '5' && handle(a, { do: 'list' }, w).body.join() === '1' }],
    ['The list really comes from the cache', () => { const w = { notes: [{ id: 1, tenant: 't', owner: 'a', text: '1' }], cache: new Map() }, a = { user: 'a', tenant: 't', role: 'viewer' }; handle(a, { do: 'list' }, w); w.notes.push({ id: 2, tenant: 't', owner: 'a', text: '' }); return w.cache.size === 1 && handle(a, { do: 'list' }, w).body.join() === '1' }]] } },
  'O3-4': { code: { setup: mark.toString(), contract: `<code>makeLog(secrets)</code> → <code>{add(entry), entries(), head()}</code>. <code>entry</code> is an object such as <code>{at, who, did, what, ok}</code>. For each, a line is kept: a text in JSON, without line breaks, of an object with the fields of the entry and in addition <code>n</code> (1, 2, 3 …), <code>before</code> (the mark of the line before it, and for the first one <code>''</code>). The mark of a line is <code>mark(line)</code>, a function that’s there already. Fields whose names are in <code>secrets</code> are replaced by <code>'***'</code>, also deep inside other objects and lists. <code>add</code> doesn’t change what’s handed in, and returns the mark. <code>entries()</code> returns a <i>new</i> list of the lines, <code>head()</code> the mark of the last one (<code>''</code> if there isn’t one). <code>verify(lines, head)</code> → 0 if everything’s right, and otherwise the number of the first place where something’s wrong, counted from 1. Something’s wrong at place i if the line can’t be read, if its <code>n</code> isn’t i, or if its <code>before</code> doesn’t fit the line in front of it. And if the lines fit together, but the mark of the last one isn’t <code>head</code>: the number of lines, or 1 if there are none.`,
   stub: `function makeLog(secrets) {\n  const lines = [];\n  return {\n    add(entry) { lines.push(JSON.stringify(entry)); },\n    entries() { return lines; },\n    head() { return ''; }\n  };\n}\nfunction verify(lines, head) {\n  return 0;\n}\n`,
   tests: [
    ['It fits together', () => { const l = makeLog([]); if (l.head() !== '' || verify([], '') !== 0) return false; const a = l.add({ who: 'ann', did: 'read' }), b = l.add({ who: 'bo', did: 'delete', what: 'line 1\nline 2' }); const e = l.entries(), o = e.map(x => JSON.parse(x)); return e.length === 2 && e.every(x => !x.includes('\n')) && o[0].n === 1 && o[0].before === '' && o[1].n === 2 && o[1].before === mark(e[0]) && a === mark(e[0]) && b === l.head() && o[1].what === 'line 1\nline 2' && verify(e, l.head()) === 0 }],
    ['Somebody’s been at it', () => { const l = makeLog([]); for (let i = 0; i < 8; i++) l.add({ who: 'u' + i, did: 'pay', what: i * 10 }); const h = l.head(), v = f => { const e = l.entries(); const r = f(e) || e; return verify(r, h) }; return v(e => { e[3] = e[3].replace('30', '31') }) === 5 && v(e => { e.splice(2, 1) }) === 3 && v(e => { [e[1], e[2]] = [e[2], e[1]] }) === 2 && v(e => { e.pop() }) === 7 && v(e => { e[7] = e[7].replace('70', '7') }) === 8 && v(e => { e[4] = '{' }) === 5 && v(() => []) === 1 && v(() => {}) === 0 }],
    ['What isn’t anybody’s business', () => { const l = makeLog(['password', 'token']), x = { who: 'a', password: 'hunter2', body: { list: [{ token: { deep: 'abc' }, n2: 1 }], name: 'password' } }, t = JSON.stringify(x); l.add(x); const o = JSON.parse(l.entries()[0]); return JSON.stringify(x) === t && !l.entries()[0].includes('hunter2') && !l.entries()[0].includes('abc') && o.password === '***' && o.body.list[0].token === '***' && o.body.list[0].n2 === 1 && o.body.name === 'password' }],
    ['The list that you get is only a copy', () => { const l = makeLog([]); l.add({ who: 'a' }); l.entries().length = 0; const e = { n: 99, before: 'x', who: 'b' }; l.add(e); const o = JSON.parse(l.entries()[1]); return l.entries().length === 2 && o.n === 2 && o.before === mark(l.entries()[0]) }]] } },
  'O3-5': { pset: { items: [
    { q: 'A company has 4 departments, 3 countries and 3 levels, and somebody makes a role for each combination. How many roles?', ans: 36, tol: 0, sol: '4 × 3 × 3. And if there’s a fourth country, it’s twelve more. With properties, it’d be three rules.' },
    { q: '60 addresses in your program, 5 kinds of users. In how many cases does your test have to know what should come out?', ans: 300, tol: 0, sol: '60 × 5. Put it in a table and let a loop go through it.' },
    { q: 'And you add: with the session of a different customer, for the 45 addresses that have a number in them. All of those should be a 404. How many cases are that on top, for the 5 kinds of users?', ans: 225, tol: 0, sol: '45 × 5.' },
    { q: 'A key was copied. It’s one of those that are valid for 1 hour, and nobody noticed. For how many minutes can the thief use it at the most?', ans: 60, tol: 0, sol: 'With a stored key it would’ve been until somebody notices. That can be years.' },
    { q: 'A program has 12 pages that check the rights. Each check is right with 99 percent certainty. With how many percent certainty are all of them right?', ans: 88.6, tol: 0.2, sol: '0.99¹². That’s why there’s a second lock in the database.' },
    { q: '2,000 actions a minute go into the audit log, 400 bytes each. How many GB is that in a year (365 days, 1 GB = 1,000 million bytes)?', ans: 420, tol: 1, sol: '2,000 × 400 × 60 × 24 × 365 = 420 billion bytes.' }] } },
  'O3-6': { rubric: { given: `<p>A small company runs an app for doctors’ offices. 30 offices use it, each with a few doctors and receptionists, and there’s one table for the patients of all of them. An accountant comes once a quarter and needs the invoices, but no diagnoses. Support sometimes has to look into an office’s data, in order to help. There’s an app, a server, a PostgreSQL, and a program at night that makes reports. A hospital would like to buy it and has sent a list with questions.</p>`, prompt: 'Design who may do what, on one page. Say which kinds of people there are and what each may do, where it’s checked, what happens if one of these checks is forgotten, how support gets in, what’s written down, and what the program at night may do. And at the end, answer the hospital’s first question: “How do you make sure that no other customer can see our data?”', points: [
    'A table: kinds of people across, things down, and a clear yes or no in each box', 'Roles for the kind of thing, and the office for which one: a doctor sees the patients of <i>his</i> office', 'The office comes from the session, and never from the request', 'The accountant gets invoices without diagnoses: other columns or a view of their own, and not just hidden in the app', 'It’s checked in one place that every request goes through, and what nobody has allowed is refused', 'The database checks it again, with a role that can’t get around it, and with a setting that ends with the transaction', 'Support has nothing normally; somebody asks for access with a reason, for one office, for an hour, and the office can see it', 'It’s written down who looked at which patient, not only who changed something; and the diagnosis itself isn’t in there', 'The log can only be added to, and support can’t change it', 'The program at night has a role of its own that may only read what it needs, and goes through the offices one after the other', 'Files, the cache and the backups are thought of, and not only the table', 'A test tries everything of one office with the session of another, on every change', 'The answer to the hospital is honest and concrete: two independent checks, the test, the log; and not “we take security very seriously”'] } }
 } }, {
why: `In the postings it says, “experience with RBAC, audit logging and IAM,” and that sounds as dull as tax law. But look at what goes wrong in real programs, and how somebody gets to see what’s none of his business. It’s hardly ever a genius who cracks a code. Somebody changed a 7 into an 8 in the address bar, and nobody had asked if he may. At OWASP, where they collect such things, this was in first place on the list in 2021, and it was again in 2025. You’re going to build it properly here: a judge that decides like the one at AWS, a system for sharing as in Google Drive, an app in which two customers live side by side and can’t see each other, and a diary that nobody can tear a page out of.`,
order: '1 2 3 4 5 6 O3-2 7 8 9 O3-1 10 11 O3-3 12 13 14 15 O3-4 16 O3-5 O3-6 17 v',
lesson: `
<h3>1. Two questions</h3>
<p>You come to a hotel. At the reception they look at your passport and give you a card. That was the first question: who are you? And then you’re standing in front of room 214 and hold the card against the door. And that’s the second one: may you go in <i>here</i>?</p>
<p>The card’s real. You’re really a guest. And still it mustn’t open 215.</p>
<p>In programs these two have got long names that look nearly the same, <b>authentication</b> for the first and <b>authorization</b> for the second, and people write authn and authz. And the first one’s usually fine. There are finished products for it, with passwords and codes on the phone and everything. The second one nobody can buy for you, since nobody else knows what your rooms are. So you write it yourself. And it’s in every single door.</p>
<p>And there’s one more difference. The first question’s asked in the morning, once. The second one’s asked <i>every time</i>. For each request, for each thing. If you’ve got two hundred doors, and one has no lock, then it’s the one that matters.</p>

<h3>2. 20817, 20818</h3>
<p>So let’s look at the door without a lock. It’s four lines long, and it looks completely harmless.</p>
${runjs('Ann is logged in, and she’s opening her invoice. What does she get if she changes the number in the address?', `
const invoices = [
  { id: 20817, company: 'ann co', sum: 90 },
  { id: 20818, company: 'bo ltd', sum: 4200 }];
const session = { user: 'ann',
  company: 'ann co' };
function show(session, id) {
  if (!session) return 'please log in';
  const i = invoices.find(i => i.id === id);
  return i ? 'sum: ' + i.sum : 'not found';
}
function better(session, id) {
  if (!session) return 'please log in';
  const i = invoices.find(i => i.id === id
    &amp;&amp; i.company === session.company);
  return i ? 'sum: ' + i.sum : 'not found';
}
for (const f of [show, better])
  for (const id of [20817, 20818])
    console.log(f.name, id, f(session, id));
`)}
<p>She’s logged in, and that’s what was checked. That the invoice should also be <i>hers</i>, nobody thought of. And while you’re writing it you don’t notice, because when you try it, you’re always looking at your own. It’s called <b>IDOR</b>, insecure direct object reference, and you’ll find it in every list of the most common holes.</p>
<p>And two things don’t help. “But the button isn’t there.” He doesn’t need a button, he’s got an address bar. And, “We’ll use long random numbers, then nobody can guess them.” That makes it harder. But a link gets forwarded in a mail, and it’s in the history of the browser at the library. So do both, if you like. But the question “may he?” has to be there.</p>
<p>And did you notice the answer? “Not found,” and not, “You may not see that.” Otherwise he’d at least know that there’s such an invoice.</p>

<h3>3. If nobody’s said anything</h3>
<p>Somebody adds a new page, for exporting all customers. He’s in a hurry. He forgets the line with the check. What happens?</p>
<p>That depends on which way round you’ve built it. If everything’s open, and each page has to lock itself, then the new one’s open. If everything’s locked, and each page has to say who may come in, then the new one doesn’t work. Somebody calls, he says, “Oh, right,” and puts the line in. In both cases he’s made the same mistake. But in the second one, it only cost him ten minutes.</p>
<p>That’s the whole idea, and it’s called <b>deny by default</b>. Nobody’s said yes, so it’s no. And it belongs in one place that <i>every</i> request has to go through, before it gets anywhere. Then you can’t forget it.</p>
<p>And what if the check itself breaks? The table with the rights can’t be reached at the moment. It’s tempting to write, “Well, then let him in, we don’t want to annoy anybody.” And exactly then somebody will make sure that it can’t be reached. So: if you don’t know, it’s no. They call it <b>fail closed</b>.</p>

<h3>4. Hats</h3>
<p>Now you need to write down somewhere who may do what. And the obvious way is a list for each person. Ann may see invoices, and change them, and add customers. With five people that’s fine. With eighty it isn’t, and when Ann leaves and Bo takes over, you sit there and tick forty boxes, and two of them you forget.</p>
<p>But it isn’t really about Ann. It’s about the fact that she does the bookkeeping. So give the rights to the <i>hat</i>, and put the hat on Ann.</p>
${tab(['', 'viewer', 'editor', 'admin'], [
 ['read a note', 'yes', 'yes', 'yes'], ['write one', '', 'yes', 'yes'], ['delete one', '', '', 'yes'], ['add people', '', '', 'yes']])}
<p>That’s called <b>RBAC</b>, role-based access control, and it’s in nearly every posting. And make this table before you write any code. On paper, with somebody who knows the business. There’s always a box where you look at each other, and nobody knows. That’s the best time for it.</p>
<p>In the code, don’t ask about the hat. Don’t write <code>if (role === 'admin' || role === 'boss')</code> in thirty places. Ask about the right: <code>can(user, 'invoice:delete')</code>. What the hats can do stays in that one table. Then you can invent a new hat on a Tuesday and only have to touch one line.</p>

<h3>5. Only on weekdays, only up to 500</h3>
<p>And for a while it’s enough. And then they come. “An editor may only change what he wrote himself.” “The branch in Denver may only see Denver.” “Refunds up to 500 dollars by anybody, and above that only by the boss.”</p>
<p>So you make a hat for Denver, and one for Phoenix. And one for Denver with refunds. And after two years you’ve got 140 hats and 80 people, and nobody knows any more who can do what. This really happens, and it’s even got a name, role explosion.</p>
<p>What’s gone wrong? Those rules aren’t about hats at all. They’re about <i>properties</i>. Of the person: her branch. Of the thing: its branch, the sum. Of the moment: the time, or whether she’s in the office. So write the rule about properties.</p>
${c(esc(`
const rules = {
  'order:read': (user, order) =>
    user.branch === order.branch,
  'order:refund': (user, order) =>
    user.branch === order.branch &&
    (order.sum <= 500 || user.boss),
};
const can = (user, action, thing) =>
  rules[action]?.(user, thing) === true;`))}
<p>Two lines instead of 140 hats. And it’s called <b>ABAC</b>, where the A stands for attributes. And look at the last line. If there’s no such rule, it says no. And if the rule returns something strange, for instance <code>undefined</code>, because somebody forgot to fill in the branch, it says no as well.</p>
<p>You don’t have to decide for one or the other. Most use the hats for the large picture and a few rules on top of that.</p>

<h3>6. Shared with you</h3>
<p>And then there are programs in which neither of them fits. Think of a document in Google Drive. Who may read it? The one who wrote it. And Bo, because she shared it with him. And everybody in the marketing team, because she shared it with the team. And everybody who may open the folder that it lies in. And there’s no hat for that, and no property, either. It’s about who’s <i>connected</i> with what.</p>
<p>So just write down the connections. Each one is a small sentence with three words.</p>
${c(`
user:ann          owner   doc:plan
team:web#member   viewer  doc:plan
user:bo           member  team:web
folder:2027       parent  doc:plan
user:cy           editor  folder:2027`)}
<p>The second one says, “whoever’s a member of the web team is a viewer of the plan.” And now somebody asks, “May Bo read the plan?” There’s no such sentence. But you can get there. Bo’s a member of web, and the members of web may see it. So yes. And Cy? The plan lies in the folder, and he’s an editor of the folder, so he’s an editor of the plan. And whoever may edit may read as well.</p>
<p>So it’s a way through a graph, and you know how to do that. Google built a system like this that answers that question for Drive, YouTube and the others, and it’s called Zanzibar, and by now there are free ones, such as OpenFGA. The small sentences are called <b>tuples</b>, and the whole thing’s called <b>ReBAC</b>, with R for relationship.</p>
<p>And the hard question is the other way round. Not, “May Bo read this?”, but, “Show me everything that Bo may read.” Because that’s what’s on the home page. You’ll build both, and then you’ll see why the second one’s so much more work.</p>

<h3>7. Where it’s asked</h3>
<p>Three places are possible, and people argue about which is the right one.</p>
<p><b>In the app on the phone.</b> It’s fine to hide a button that he can’t use anyway. It’s polite. But it isn’t a lock. Everything that runs on his device belongs to him, and he can send you whatever he likes.</p>
<p><b>At the door of the server.</b> That’s the place where everybody comes past. Is he logged in, has he got the hat for it? But the door often doesn’t know yet which invoice it’s about. It sees only “20818”.</p>
<p><b>Right at the thing.</b> There you know everything. Best of all in the same query that fetches it, so that there’s never a moment in which you’re holding something that he mustn’t see. That’s what happened in the repaired version with the company in the search.</p>
<p>So: the coarse question at the door, and the fine one at the thing. And everywhere where there’s a second way in, you need it again. The mobile app has its own addresses. The export. The PDF, which lies in a folder with a public link. The program at night. Most holes are in the second entrance, since everybody looked so carefully at the first.</p>

<h3>8. The judge at AWS</h3>
<p>And now one that you’ll meet in every job with a cloud. At AWS, a program doesn’t do anything without its being asked about: may <i>this one</i> do <i>that</i> with <i>this thing</i>? The rules are small pieces of JSON, and they’re called <b>policies</b>.</p>
${c(`
{ "Effect": "Allow",
  "Action": "s3:GetObject",
  "Resource": "arn:aws:s3:::acme/invoices/*" }`)}
<p>Whoever this is attached to may read everything in the folder with the invoices. Not write, and not delete, and not even list what’s in there. That’s another action.</p>
<p>And there can be twenty such rules for one person, and they contradict each other. Who wins? You’d perhaps think the last one, or the most exact one. No. It’s much simpler, and it’s always the same.</p>
<p>At the beginning it’s no. If nobody’s said anything, it stays no, and that’s called an <b>implicit deny</b>. If somebody says yes, it’s yes. And if <i>anybody</i>, anywhere, says no, then it’s no, and no yes in the world can help any more. That’s the <b>explicit deny</b>.</p>
<p>So a no is very strong. You can write, “nobody deletes the backups,” and attach it to everybody, and then not even an administrator with <code>*</code> can do it by mistake. And it’s the first thing you look for if something should work and doesn’t. Somebody’s said no somewhere.</p>

<h3>9. Fences</h3>
<p>And then there are rules that don’t give you anything. They’re only a fence.</p>
<p>Suppose you let the developers make their own roles for their programs. That’s practical, since otherwise everybody has to wait for you. But then somebody makes one that may do everything, and gives it to himself. So you tell them: whatever you make, it has to have this fence around it, and outside of it nothing works. That’s called a <b>permissions boundary</b>. And for a whole account there’s a larger one, set by the company, and it’s called a <b>service control policy</b>.</p>
<p>And what may you do in the end? Only what’s in <i>both</i>. What you’ve been given, <i>and</i> what’s inside the fence. In the fence it says “Allow S3”, and people think, “Good, then I may use S3.” No! Nobody’s given it to you yet. It only says that you <i>could</i> be given it.</p>
${tab(['You’ve been given', 'The fence allows', 'You may'], [
 ['S3, EC2', '–', 'S3, EC2'], ['S3, EC2', 'S3', 'S3'], ['nothing', 'S3', 'nothing'], ['S3', 'everything, but never delete', 'S3 without deleting']])}
<p>And there’s another side. The thing itself can have a rule, too. On a bucket it can say, “this user may read from me.” In the same account, one of the two is enough, either his own rules or those of the bucket. If it’s a different account, both have to agree, which makes sense, since otherwise anybody could help himself.</p>
<p>You’ll build this judge now. And keep the order in your head, because that’s what they ask: first look for a no, everywhere. Then the large fence. Then whoever’s said yes. Then the small one.</p>

<h3>10. A key for an hour</h3>
<p>And how does your program prove to AWS who it is? For a long time it had a key, two lines of letters, and it lay in a file. And then the file was in Git. And from there on GitHub, for the whole world. There are programs that do nothing but look for that, all day long, and they’re quick.</p>
<p>So it’s better if there isn’t any key that could be lost. A program on a machine at AWS gets a <b>role</b>. It asks the machine, and the machine hands it a key that’s only good for a few hours, and before it runs out there’s a new one. Your code doesn’t notice any of it. And from outside, for instance from GitHub, it goes with the signed note that you know from the pipeline.</p>
<p>People should do it like that, too. You don’t work as an administrator all day long. You put on the role when you need it, for an hour, and then it’s gone again. And for the main account, the one with the credit card that may do everything, there’s a hardware key in the safe, and nobody uses it.</p>
<p>And how do you find out which rights a program needs? You don’t sit down and think. Give it a bit too much at first, in the test account, let it run for two weeks, and AWS has written down what it really used. And then you cut off the rest. And do that again each year. Rights only ever grow by themselves. Nobody has ever called up because he can do too much.</p>

<h3>11. Forty companies in one table</h3>
<p>You sell a program to companies. Forty of them so far. Each has customers, invoices, notes. Do you build forty databases?</p>
<p>You can. Then nobody can look at anybody else’s, since it isn’t even there. But you’ve got to change each table forty times, and back up forty times, and with four thousand customers it’s no fun any more. So most put all of them into the same tables, and in each row there’s one more number: the <b>tenant</b>. And from now on, everything depends on that number being in <i>every</i> query.</p>
<p>And where does it come from? From the session. Only from there! In the request it may say which company he’d <i>like</i> to work for, if he’s in two of them. But that’s a wish. You look up whether he’s a member, and then it’s true. If you simply take the number from the address, or from a header, anybody can write in whatever he likes.</p>
<p>And then there are the places that nobody thinks of. The cache. “The list of notes” is kept under <code>list</code>, and the first who comes is from company 3, and the next one’s from company 8, and he gets the list of company 3. It’s quick, and it’s the wrong one. So the number belongs in the name of the drawer as well. And the same goes for the folder with the files, the jobs in the queue, and the search. Wherever something’s kept that’s different from customer to customer.</p>

<h3>12. The second lock</h3>
<p>You’ve got two hundred queries. In all of them it says <code>AND tenant = …</code>. In all of them! Or in 199.</p>
<p>So it’d be nice if the database knew it by itself. And PostgreSQL can do that. You tell the table once, and from then on it puts the condition on <i>every</i> query, whether you think of it or not.</p>
${c(`
ALTER TABLE notes
  ENABLE ROW LEVEL SECURITY;
CREATE POLICY mine ON notes USING (
  tenant = current_setting('app.tenant')::int
);`)}
<p>And before each request, your program says for whom it’s working at the moment. I’ve tried it out, with two notes of customer 1 and one of customer 2. It’s working for customer 2.</p>
${tab(['Customer 2 asks', 'PostgreSQL answers'], [
 ['<code>SELECT * FROM notes</code>', 'one row, his own'],
 ['<code>… WHERE id = 1</code>', 'nothing'],
 ['<code>INSERT</code> for tenant 1', 'error: new row violates row-level security policy'],
 ['<code>DELETE FROM notes</code>', 'deletes one row; those of customer 1 are still there'],
 ['and nobody’s said for whom', 'error: unrecognized configuration parameter']])}
<p>Look at the fourth one. Somebody forgot the <code>WHERE</code>, and that’s otherwise the worst day of your life. And at the last one: if nobody’s said anything, there’s an error and no data. That’s the right way round.</p>
<p>And then I did the same as the user who’d created the database, and he saw all three notes. It isn’t a bug. Superusers are let past, and normally the owner of a table is, too. So your program needs a user of its own who can’t do anything special. Many people have switched this lock on, and tested it, and it was fine, and then the program was running as the owner all the time.</p>

<h3>13. The coat that’s still warm</h3>
<p>And now something that you don’t see in any test that you’d write by yourself.</p>
<p>Connecting to a database is slow. So a program keeps ten connections open, and each request borrows one and gives it back. It’s like coats at the theater. And now a request for customer 1 says, <code>SET app.tenant = '1'</code>, does its work, and gives the connection back. And then the next one comes. It’s for customer 2, and somebody forgot the line with the <code>SET</code>. What does it see?</p>
${c(`
-- request A
SET app.tenant = '1';
SELECT id FROM notes;      --> 1, 2
-- request B, the same connection,
-- and it has forgotten to say who it is
SELECT id FROM notes;      --> 1, 2`)}
<p>It’s put its hand in the coat, and the other one’s keys are still in there. That’s real output from my PostgreSQL. And in your test it doesn’t happen, since there you’ve only got one customer at a time.</p>
<p>The cure is one word. <code>SET LOCAL</code>, or <code>set_config('app.tenant', '1', true)</code>, and it’s only valid until the end of the transaction, and then it’s gone. So begin, say for whom, do the work, end. I tried that as well: the one who forgets now gets an error and no data.</p>
<p>And write a test for it. Two customers, one after the other, over a pool with a <i>single</i> connection. Then they can’t help getting the same coat.</p>

<h3>14. Who was that?</h3>
<p>A customer calls. Yesterday his price list was still there. Today it’s empty. Who was that?</p>
<p>If you’ve got nothing written down, then it’s a very unpleasant call. So there’s a second kind of log. The first one you know, it’s for you, so that you can find mistakes. “Query took 800 ms.” It can have holes in it, and after two weeks it’s thrown away. The other one’s for people who ask, “Who was that?” It’s called an <b>audit log</b>, and it mustn’t have any holes.</p>
<p>Each entry answers the same few questions. When? Who, and if somebody from support was working in the name of a customer, then both of them? From where? What did he do, to which thing? And did it work? That last one’s often forgotten. But somebody who was refused four hundred times last night is exactly the one you’re interested in.</p>
${c(`
{"at":"2027-01-12T16:25:09Z",
 "who":"user:dana","for":"user:ann",
 "tenant":3,"from":"203.0.113.9",
 "did":"pricelist.delete","what":"list:88",
 "ok":true,"request":"8f2c"}`)}
<p>What goes in? Logging in, and failing to. Changing rights. Looking at sensitive things, and not only changing them. Exporting, always. And what never goes in: passwords, keys, card numbers, and what it says in the letter itself. Otherwise the log is the most valuable thing that one could steal from you. And write it as JSON, one line for each entry. If you just stick texts together, somebody will put a line break into his name, and after that a line that you didn’t write.</p>

<h3>15. The torn-out page</h3>
<p>Who deletes a price list and doesn’t want to be found? He deletes the line in the log as well. So who may do that? At best, nobody. The program has a user for the log that may only add. And each evening it’s copied to somewhere where nobody can change anything for a year, not even you. Cloud storage can do that, you set it up once.</p>
<p>And then you’d also like to <i>notice</i> if somebody’s been at it after all. There’s an old trick for that, and you’ve seen it in the signed log. Each line also contains a checksum of the line before it.</p>
${runjs('Somebody changes the 900 into 90, long afterwards. Which lines don’t fit together any more?', `
function mark(t) {
  let h = 5381;
  for (const ch of t)
    h = (h * 33 ^ ch.charCodeAt(0)) >>> 0;
  return h.toString(16);
}
const log = [];
let last = '';
for (const text of ['ann paid 40', 'bo paid 900',
  'cy paid 12', 'dee paid 7']) {
  const line = text + ' | before: ' + last;
  log.push(line);
  last = mark(line);
}
const head = last;
log[1] = log[1].replace('900', '90');
last = '';
for (const line of log) {
  const ok = line.endsWith('before: ' + last);
  console.log(ok ? 'fits    ' : 'WRONG   ', line);
  last = mark(line);
}
console.log('end fits:', last === head);
`)}
<p>The line that he changed looks fine. The one after it gives him away. So he’d have to change that one, too, and then the next, all the way to the end. And he could do that, if he’s got the whole file. But not if you’ve written down the last checksum somewhere else, let’s say each hour in a mail to the accountant. And that also helps if he tears out the <i>last</i> pages. Otherwise, what’s left would fit together perfectly.</p>
<p>In the exercise I’ll give you a small function for the checksum. It’s good enough for practicing. At work you take SHA-256.</p>

<h3>16. Forty questions from a hospital</h3>
<p>And at some point, a large customer would like to buy your program. Everybody’s happy. And then there’s a file with forty questions. “Who in your company can see our data? How do you withdraw access if somebody leaves? How often do you check the rights? For how long do you keep the logs?”</p>
<p>It looks like paper for its own sake. But each of these has a real reason, and if you’ve built what’s on the last pages, you’ve got the answers. Many of them don’t want to ask each time, and so there are examinations by an accountant that are passed on to all customers. The best-known one in the US is called <b>SOC 2</b>. He doesn’t only ask whether there’s a rule. He asks for proof that you’ve kept to it, for months.</p>
<p>So three things that you should have before somebody asks. <b>A list of who’s got which rights</b>, and every quarter somebody goes through it, and there’s a name and a date under it. Somebody always turns up who moved to another department a year ago. <b>When somebody leaves</b>, there’s one place where you switch him off, and then it’s off everywhere. And not eleven places. And <b>the emergency key</b>. At three in the morning somebody has to get into the database, and the normal way’s broken. So there’s a key behind glass. It always works, and as soon as it’s used, everybody gets a message. And the next day he says why.</p>
<p>And be careful what you answer. If there’s something you don’t have, write, “We don’t have that yet, and we’re planning it for May.” That’s in a contract afterwards.</p>

<h3>17. Saying it out loud</h3>
<p>The question often comes in disguise. “Design an app for sharing documents.” And then you draw boxes, and nobody says anything about rights. Bring it up yourself. It takes one minute, and hardly anybody does it.</p>
${ask('How would you do permissions for a product that’s sold to companies?', 'Two levels. The tenant comes from the session, and every query is limited to it, and the database enforces it again with row-level security under a role that can’t bypass it. Within a tenant, roles for the broad things, and the code asks about permissions, not about role names. If people share single documents or folders with each other, I’d store relationships and answer by following them. Denied by default, checked on the server for each object, and a 404 for what belongs to somebody else. And a test that tries every endpoint with the wrong tenant.', 'How do you show a list of everything that somebody may see, if there are a million documents?')}
${ask('A service at AWS gets AccessDenied, although its role allows the action. What do you check?', 'First, who it really is at the moment, because it’s often running with a different role than I think. Then an explicit deny, since that beats everything: in its own policies, on the resource, in the organization’s policies. Then whether the allow really fits, the exact action and the exact resource, for instance the bucket and not the objects in it. Then the fences, a boundary or an organization policy that doesn’t include it, because those only limit. In another account, both sides have to allow it. I’d use the simulator and the log for that and not put in a star.', 'Why not just give it a star and narrow it down later?')}
${ask('What’s the difference between application logs and an audit log?', 'Application logs are for the developers, can be sampled and are thrown away after weeks. The audit log is evidence: who did what to which object, when, from where, for whom, and whether it was allowed. It has to be complete, so it’s written together with the change and not on the side, it can only be added to, it’s kept as long as the contract says, and it contains no secrets. I’d chain the entries with hashes and keep the last one elsewhere, so that changes are noticed.', 'What do you do if the action has succeeded but the log entry couldn’t be written?')}`,
project: { name: 'doorman', goal: 'Your own app gets a second customer, and then you try to break in.', stages: [
 ['O3-2', 'the table', '<p>Take one of your projects that has users and a database. Make the table: kinds of people across, everything that one can do down. Then build sharing, with the small sentences in a table in the database.</p>', ['There’s one place in the code that every request goes through.', 'A new page without a rule is closed.']],
 ['O3-3', 'two customers', '<p>Each row gets a tenant. Then the lock in the database, and a user of its own for your program. And a test that takes the list of <i>all</i> addresses and tries each of them with the wrong session.</p>', ['I took the check out of one query, and the database stopped it all the same.', 'The test runs over a pool with one connection.']],
 ['O3-4', 'the diary', '<p>An audit log that’s written in the same transaction as the change, and a page where a customer can see what was done in his own account. And a program that checks the chain.</p>', ['I changed a line in the database by hand, and it was found.', 'There are no secrets in it. I searched for them.']],
 ['l17', 'the burglar', '<p>Give somebody you know two accounts and an afternoon. He’s allowed to do anything, in this app only. And then write down what he found.</p>', ['In the README there’s a page called Security: what’s protected, how, and what isn’t.', 'What he found has a test now.']]] },
tasks: {
'O3-2': { title: 'May Bo read it?', task: 'Build the thing behind “shared with you”. Small sentences go in, and then somebody asks, “May he?”</p><p>Bo’s a member of web. The members of web are members of dev. The members of dev may edit the plan. May Bo read it? Yes: through two teams, and because editing includes reading.',
  hints: ['“May he view it?” is true if he’s a viewer, or if he may edit it. “May he edit it?” is true if he’s an editor, or the owner. So the function calls itself.', 'For a fact with <code>#member</code> in the first place, ask, “Is he a member of this team?” That’s the same function again.', 'For folders, find all facts with <code>parent</code> for this object, and ask the same thing about the folder.', 'For the circles, hand in a set of the questions that you’re just working on. If the same one comes up again, the answer on this way is no.'],
  done: ['All checks pass.', 'I can say why <code>list</code> would be too slow for a million documents.'] },
'O3-1': { title: 'The judge', task: 'Rules from four places, one request, and a yes or a no with a reason.</p><p>He’s been given everything, <code>*</code>. The fence allows only <code>s3:*</code>. He’d like to start a machine. Nobody’s said no. He’s been given it. But the fence doesn’t have it in it: no, because of the boundary.',
  hints: ['First write <code>fits(pattern, text)</code>. Turn the pattern into a regular expression, and take the power out of all other special characters first.', 'And then <code>applies(list, effect)</code>. With those two, the rest is six lines, in the order of the contract.', 'A fence that’s there but empty isn’t the same as no fence.'],
  done: ['All checks pass.', 'I can say the order without looking.'] },
'O3-3': { title: 'The neighbor', task: 'Two customers, one list of notes, one cache. In the page there’s a version that works. And it’s got about six holes.</p><p>Somebody from customer 2 asks for note 3, which belongs to customer 1. 404. He also sends along <code>tenant: 1</code>. Still 404.',
  hints: ['First look for the note among those of this customer, and only then ask what he may do with it.', 'In the cache, the customer belongs in the name of the key.', 'With <code>...req</code>, he can write over everything that you’ve put in before it.', 'After adding something, the old list has to go out of the cache.', 'A role that you don’t know may do nothing.'],
  done: ['All checks pass.', 'I’ve written down the holes of the first version, and how I’d have noticed each of them.'] },
'O3-4': { title: 'The diary', task: 'Each line holds on to the one before it. And what’s nobody’s business is crossed out before it’s written.</p><p>Eight lines. Somebody changes the fourth. It still has the right number, and it still fits the third one. But the fifth doesn’t fit it any more. So <code>verify</code> says 5.',
  hints: ['For crossing out, write a function that goes through objects and lists and returns a copy.', 'Put <code>n</code> and <code>before</code> in last, so that nobody can smuggle in his own.', '<code>verify</code> goes through them from the front, and remembers the mark of the line before. And at the very end it looks at <code>head</code>.'],
  done: ['All checks pass.', 'I know why <code>head</code> has to be kept somewhere else.'] },
'O3-5': { title: 'Worked out', task: 'How many roles, how many tests, and how large the diary gets.', done: ['All are right, or I know why not.'] },
'O3-6': { title: 'Thirty doctors’ offices', task: 'One page. That’s what you’d get on a Monday morning.',
  hints: ['Draw the table first. Who’s across the top? Don’t forget the program at night.', 'For each thing, ask: and if somebody forgets this line?', 'Support is the hardest box. “Never” is no answer, and “always” isn’t, either.'],
  done: ['I wrote it before I looked at the list, and marked it afterwards.'] } },
viva: 'You’re building a program in which companies keep their contracts, and people share single ones with each other. Explain who can see what, where that’s checked, what happens if somebody forgets a check, and how you’d find out a year later who had read a certain contract.' });
}
