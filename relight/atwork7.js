// At work: containers, the cloud, queues, networks, reliability, design, open source and AI engineering (C1 to C5, Z1, Z2, A1 to A3).
// Written from the sources named in READING_AUDIT.md, section 9, each read to its last line (CP-0070).
{
const c = t => `<pre>\n${t.trim().replace(/&(?!(amp|lt|gt);)/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')}\n</pre>`;
AW('C1', {
words: [
 ['Graceful shutdown, SIGTERM, SIGKILL', 1, 'Finish what you’ve begun when you’re politely asked to stop. Then comes the one that nobody can refuse.'],
 ['PID 1, exec form', 2, 'The first process in the container. It has to be your program, so that the message reaches it.'],
 ['Namespace, cgroup', 3, 'What a process sees, and how much it gets.'],
 ['Image, layer, build cache', 4, 'The files, in slices, and the slices that don’t have to be made again.'],
 ['Multi-stage build', 4, 'Build it in one image, and take only the result into the next.'],
 ['Docker Compose, service discovery', 5, 'Several containers in one file, and they find each other by name.'],
 ['Twelve-factor config, secrets', 6, 'What’s different comes from outside. And passwords don’t belong in the image.'],
 ['Exit code, restart policy', 2, 'The number that’s left behind when a program ends, and what’s done about it.'],
 ['System call, file descriptor', 8, 'How a program asks the kernel for something, and the number that it gets back.'],
 ['Virtual memory, page table, page fault', 9, 'Invented addresses, and the list with the real ones.'],
 ['Journaling', 11, 'Write down what you’re about to do, so that a power cut can’t leave it half done.']],
real: `<p>A Dockerfile as you’d like to see it in a review. It’s for a Python service, and each line has a reason.</p>
${c(`# syntax=docker/dockerfile:1
FROM python:3.13-slim AS build
WORKDIR /app
COPY requirements.txt .
RUN pip install --prefix=/install \\
      -r requirements.txt

FROM python:3.13-slim
WORKDIR /app
RUN useradd --uid 10001 app
COPY --from=build /install /usr/local
COPY src/ src/
USER app
EXPOSE 8000
CMD ["uvicorn", "src.main:app", \\
     "--host", "0.0.0.0"]`)}
<ul><li>The requirements come before the code. They hardly ever change, so that slice is taken from the cache, and you wait for 5 seconds instead of 90.</li>
<li>The second <code>FROM</code> begins with an empty table. Compilers and leftovers stay in the first one.</li>
<li><code>USER</code>: if somebody gets in, he isn’t root.</li>
<li><code>CMD</code> with brackets. Without them there’s a shell in between, and it doesn’t pass the message on.</li></ul>
<p>And there’s a <code>.dockerignore</code> beside it, with <code>.git</code> and <code>.env</code> in it. A tag like <code>3.13-slim</code> can mean something different tomorrow, by the way. If you need to know exactly what you’ve got, add the digest, <code>@sha256:…</code>, and let a bot suggest the new one. Otherwise you’ll never get the security updates.</p>
<p>Whatever a layer once contained stays in there. A password that you set with <code>ENV</code> and delete three lines later can still be read by anybody who has the image.</p>
<p>And when something’s wrong, these are the first five:</p>
${c(`docker ps -a              # alive? exit code?
docker logs --tail 50 api # last words
docker inspect api \\
  --format '{{.State.OOMKilled}}'
docker stats --no-stream  # memory, cpu
docker exec -it api sh    # look inside`)}`,
ticket: { title: 'It restarts every few hours, and there’s nothing in the log', from: 'From a colleague, Wednesday', text: '“The export service just disappears in the middle of its work. No error, no stack trace. The last line in the log is quite normal. Sometimes it runs for six hours, sometimes for twenty minutes. <code>docker ps -a</code> says Exited (137).”',
 done: ['You know why, and can make it happen on purpose.', 'It gets through the largest export that there is.', 'The next time it happens, an alert says what it was.'],
 answer: `<p><b>137 tells you nearly everything.</b> It’s 128 + 9, so it was killed with signal 9. Nobody can catch that one, and that’s why there are no last words. Who sends it? Either somebody stopped it and it didn’t react for ten seconds. Or the kernel did, because the memory was used up.</p><p><b>Which one?</b> <code>docker inspect</code> says <code>OOMKilled: true</code>. So it’s memory. And “sometimes six hours, sometimes twenty minutes” fits, too: it depends on who’s exporting.</p><p><b>Make it happen.</b> Run it on your machine with <code>--memory 512m</code> and the export of the largest customer, and watch <code>docker stats</code>. It climbs in a straight line until it’s gone. So it’s collecting all the rows in a list before it writes the first one.</p><p><b>Don’t just double the limit.</b> That helps until there’s a customer who’s twice as large. Read the rows in pieces and write them out at once. Then it needs 80 megabytes, no matter how long it takes. And if you have to raise it today so that people can work, do it, and write down that it’s only until Friday.</p><p><b>And don’t remove the limit,</b> either. Without one, it’d take all the memory of the machine, and then the kernel picks somebody, and maybe it’s the database.</p><p><b>So that you’ll know next time:</b> an alert at 80 percent of the limit, and one for restarts. And it should be able to go on where it stopped. It’ll be killed again one day, by something.</p>` }
});

AW('C2', {
words: [
 ['VPC, subnet, NAT gateway', 1, 'A network of your own, its rooms, and the way out for those without a front door.'],
 ['Security group', 2, 'The guard with the list, in front of each thing.'],
 ['ECS, Fargate, task definition, service', 3, 'Running containers on AWS, without having machines of your own.'],
 ['ECR, container registry', 3, 'The place where the images are kept.'],
 ['Rolling deployment, minimum healthy percent', 4, 'One after the other, and how many have to keep running meanwhile.'],
 ['Application Load Balancer, target group, health check', 5, 'Who gets the next request, and who isn’t asked any more.'],
 ['RDS, Multi-AZ, read replica', 6, 'A database that’s looked after, a second one for when it dies, and one for reading.'],
 ['IAM role, policy, least privilege', 7, 'Who may do what, and as little as possible.'],
 ['CloudTrail, Access Analyzer', 8, 'The list of what’s been done, and a program that makes rights out of it.'],
 ['Infrastructure as code, CDK, CloudFormation, Terraform', 9, 'It’s all written down in a file, and that builds it.'],
 ['Drift', 9, 'Somebody clicked, and now the file’s no longer true.']],
real: `<p>“It isn’t running on AWS.” You go from the outside in, and each step is one command:</p>
${c(`# what does the service itself say?
aws ecs describe-services --cluster prod \\
  --services api \\
  --query 'services[0].events[:5].message'

# why did the last task die?
aws ecs describe-tasks --cluster prod \\
  --tasks <id> --query \\
  'tasks[0].[stoppedReason,containers[0].exitCode]'

# what did it say at the end?
aws logs tail /ecs/api --since 15m

# does the load balancer think it's well?
aws elbv2 describe-target-health \\
  --target-group-arn <arn>`)}
<table class="tb"><tr><th>It says</th><th>Look at</th></tr>
<tr><td><code>CannotPullContainerError</code></td><td>does the image exist, may the role read it, and is there a way out of the private network</td></tr>
<tr><td><code>failed ELB health checks</code></td><td>right port, right path, and did it have enough time to start</td></tr>
<tr><td><code>OutOfMemoryError</code>, exit code 137</td><td>memory in the task definition</td></tr>
<tr><td><code>ResourceInitializationError</code></td><td>can’t get at a secret: role or network</td></tr>
<tr><td>a timeout, without a word</td><td>a security group</td></tr>
<tr><td><code>AccessDenied</code></td><td>the message names who, what and on which thing; read it to the end</td></tr></table>
<p>There are <i>two</i> roles on a task, and everybody mixes them up at first. The execution role’s for starting: fetching the image, the secrets, writing the log. The task role’s what your own program may do while it’s running.</p>
<p>And then there are some things that aren’t done by hand in any serious company: clicking something together in production, keys with a long life on somebody’s laptop, and working in the account of the customers to try something out. There’s one account for trying and one for the real thing. And there’s a budget with an alert, from the first day.</p>`,
ticket: { title: 'The release has been “in progress” for 40 minutes', from: 'From the team, in the channel, 4:20 p.m.', text: '“I’ve deployed version 212. It still says IN_PROGRESS. The customers don’t notice anything. But in the console there’s a new task every two minutes, and the old one’s gone. What should I do, just wait?”',
 done: ['The service is stable again, on the old version or on the new one.', 'You know why the new one wouldn’t start.', 'The next time, it stops by itself and goes back.'],
 answer: `<p><b>Waiting won’t help.</b> A new task every two minutes means that each one starts, isn’t accepted, and is thrown away. It’ll do that all night. The good thing is that the old ones are still running, because the minimum’s at 100 percent. So there’s no hurry, and nobody’s hurt.</p><p><b>First go back.</b> <code>aws ecs update-service --cluster prod --service api --task-definition api:211</code>. That’s not giving up. It’s twenty past four, and you can look for the reason in peace.</p><p><b>And then ask the dead one.</b> <code>stoppedReason</code>: “Task failed ELB health checks.” So it was running, and the load balancer didn’t get an answer. What does its log say? “Listening on 127.0.0.1:8000.” There it is. It only listens to itself. Somebody changed the start command. It has to be <code>0.0.0.0</code>. (And if there’s no such line? Then perhaps it takes 70 seconds to start, and the grace period’s 30.)</p><p><b>Why didn’t anybody notice before?</b> In the tests, somebody called it from inside the same container. So in the pipeline, start the image just as it’ll be started there, and call the health address from <i>outside</i>.</p><p><b>And so that nobody has to sit in front of it:</b> switch on the deployment circuit breaker with rollback. Unless you change it, it gives up when as many tasks in a row have failed as half of what you want to have running, but at least three. Then it goes back to the last version that was completed, by itself. Without such a version it just stops there. And let the pipeline wait until the service is stable, so that “green” really means that it’s running.</p>` }
});

AW('C3', {
words: [
 ['Message queue, broker, SQS, RabbitMQ', 4, 'A nail with slips of paper. Whoever’s done one throws it away.'],
 ['Kafka, topic, partition, offset, consumer group', 5, 'A diary in several volumes, and a bookmark for each reader.'],
 ['At-least-once, at-most-once, exactly-once', 2, 'Which of the two mistakes you’ve chosen, and a promise with small print.'],
 ['Idempotent consumer, deduplication', 2, 'If the same thing comes twice, nothing happens the second time.'],
 ['Transactional outbox, dual write', 3, 'The letter’s put into the same database, in the same step. And what it’s called if you don’t do that.'],
 ['Dead letter queue, poison message', 6, 'The box for what never works, and what goes in there.'],
 ['Consumer lag, throughput', 7, 'How far behind he is, and how much he gets done.'],
 ['Write-ahead log, recovery', 8, 'First write down what you’re going to do.'],
 ['Two-phase commit, coordinator', 11, 'Ask everybody, then tell everybody. And trouble if the one who’s asking disappears.'],
 ['Saga, compensating transaction', 12, 'Many small steps, and for each one a way to make up for it.'],
 ['RAID, parity, erasure coding', 13, 'Work out what’s missing from the rest.']],
real: `<p>The outbox, in SQL. The order and the note about it are in one transaction, so there’s either both or neither:</p>
${c(`BEGIN;
INSERT INTO orders (id, item) VALUES (81, 'lamp');
INSERT INTO outbox (id, topic, key, body)
VALUES (gen_random_uuid(), 'orders', '81',
        '{"type":"created","id":81}');
COMMIT;

-- a second program, round and round
BEGIN;
SELECT * FROM outbox WHERE sent_at IS NULL
ORDER BY created_at LIMIT 100
FOR UPDATE SKIP LOCKED;
-- send them, then:
UPDATE outbox SET sent_at = now()
WHERE id = ANY($1);
COMMIT;`)}
<p>With <code>SKIP LOCKED</code>, two of these programs can run side by side without getting in each other’s way. But then the order’s no longer certain. If it matters, let one do it, or one for each key.</p>
<p>And it can die between sending and noting it down. Then the same message goes out again. So the one who receives it has to remember what he’s already done, again in one transaction together with the work:</p>
${c(`BEGIN;
INSERT INTO seen (message_id) VALUES ($1)
ON CONFLICT DO NOTHING;
-- 0 rows? We've had it. COMMIT and confirm.
UPDATE stock SET n = n - 1 WHERE item = $2;
COMMIT;
-- only now: confirm to the queue`)}
<p>And if the work goes over several services, for instance order, credit, parcel? One transaction over all of them isn’t possible. So each does its own small one, and if the third says no, the first two are undone by a step of their own: release the credit, cancel the order. That’s a <b>saga</b>. Either a conductor tells everybody what to do, or each one listens to what the others report. In the meantime, everybody can see the half-finished state. So give it a name, such as <code>PENDING</code>, and show it to the customer like that.</p>`,
ticket: { title: 'Forty customers were charged twice', from: 'From support, Monday morning', text: '“Since Friday night, about forty people have had the amount taken off their card twice. All of them between 11:10 and 11:25 p.m. We had a release then. We’ve given back the first few by hand.”',
 done: ['All who were affected have their money back, and you can show that the list’s complete.', 'A message that comes twice only takes money once. There’s a test for that.', 'You can say why it happened on that evening and not before.'],
 answer: `<p><b>The list first.</b> Support shouldn’t be looking for them by hand. Compare your orders with the payments at the payment company: everything that has two for one order. Let’s say there are 43. Then give it back with a small program that notes each one down, or else somebody will get it twice.</p><p><b>Why then?</b> At 11:12 p.m., the workers were restarted. They’d just charged some cards, and hadn’t confirmed the message yet. So the queue gave it to the next one, as it should. That’s “at least once”, and it always was like that. Before, it only happened to one customer a month, and nobody noticed.</p><p><b>So the release isn’t the mistake.</b> “Don’t release on Fridays” doesn’t fix it. The mistake is that charging isn’t idempotent.</p><p><b>Two things, and you need both.</b> First, a key for the payment company that depends on the <i>order</i> and not on the attempt: <code>charge-order-81</code>. With Stripe, for instance, that’s what the <code>Idempotency-Key</code> is for. The second call gets the answer to the first. Second, a table with what’s been done, in your own database.</p><p><b>And a softer stop:</b> on SIGTERM, take nothing new, finish what’s in your hands, and then go. That makes it rare. The two things above make it harmless.</p><p><b>The test:</b> give the worker the same message twice, and once let it die exactly between charging and confirming. And from tomorrow on, a check each night compares orders with payments. You’d have known it on Saturday.</p>` }
});

AW('C4', {
words: [
 ['TCP, UDP, stream', 1, 'A row of bytes, complete and in order. Or single letters, quickly, and maybe not all.'],
 ['Framing, length prefix', 1, 'How you can tell where a message ends.'],
 ['Head-of-line blocking, QUIC, HTTP/3', 2, 'The ones behind have to wait for the lost one, and a way around that.'],
 ['Backpressure, bounded queue', 3, 'If it’s too much, somebody has to hear about it.'],
 ['Event loop, non-blocking I/O, epoll', 5, 'One waiter for ten thousand guests who are reading.'],
 ['p50, p95, p99, tail latency', 7, 'What half of them get, and what the unlucky ones get.'],
 ['Distributed tracing, trace id', 8, 'One number that goes along through all the services.'],
 ['BGP, autonomous system, routing', 11, 'How the large networks tell each other what can be reached through them.'],
 ['Congestion control, window, bufferbloat', 13, 'Feeling your way to what the line can take.'],
 ['CDN, edge, cache hit', 15, 'A copy that’s standing closer to the person.'],
 ['RTT, TLS handshake, keep-alive', 15, 'Once there and back, the greeting, and not greeting each other again each time.'],
 ['DNS, TTL', 15, 'From the name to the address, and how long one may remember that.']],
real: `<p>“It’s slow.” Where? <code>curl</code> can tell you, station by station:</p>
${c(`curl -s -o /dev/null -w '
dns      %{time_namelookup}
connect  %{time_connect}
tls      %{time_appconnect}
first    %{time_starttransfer}
all      %{time_total}
' https://example.com/`)}
<p>The times add up, so look at the differences. Is there a lot between “tls” and “first”? Then the server’s been thinking. A lot between “dns” and “connect”? That’s once across the line and back, so it’s far away. Is everything fast, and the page is slow nevertheless? Then it’s in the browser.</p>
<table class="tb"><tr><th>Question</th><th>Command</th></tr>
<tr><td>Which address is that?</td><td><code>dig +short example.com</code></td></tr>
<tr><td>Is anybody listening?</td><td><code>nc -vz host 443</code></td></tr>
<tr><td>Who’s listening here?</td><td><code>ss -ltnp</code></td></tr>
<tr><td>Is the certificate all right?</td><td><code>openssl s_client -connect host:443 -servername host</code></td></tr>
<tr><td>What’s really going over the line?</td><td><code>tcpdump -i any port 8000</code></td></tr></table>
<p>And these three lines settle most questions about caching on a website:</p>
${c(`# files with a hash in their name
Cache-Control: public, max-age=31536000,
  immutable
# the page itself
Cache-Control: no-cache
# anything that depends on who's logged in
Cache-Control: no-cache, private`)}
<p>The name’s misleading. <code>no-cache</code> means: keep it, but ask each time if it’s still right. If nothing’s changed, a short <code>304</code> comes back. Not keeping it at all is <code>no-store</code>. And writing nothing doesn’t mean “don’t cache”! Then everybody in between may guess for himself.</p>`,
ticket: { title: 'I’m logged in as somebody else', from: 'From three customers, within ten minutes', text: '“I opened my account page, and it said ‘Hello, Martina’. I’m not Martina. I can see her orders.” In the morning, somebody had put the website behind a CDN, so that it would be faster.',
 done: ['Nobody sees anybody else’s page any more, and it’s out of all caches.', 'You know how long it went on, and whose pages were affected.', 'An answer that depends on the person can’t be stored any more, even if somebody forgets to think of it.'],
 answer: `<p><b>Within five minutes:</b> take the CDN out again, or switch off caching for everything that isn’t a file. Then empty it. That order’s important, or it’ll fill up again at once. Slow is fine today.</p><p><b>And call whoever’s responsible for data protection.</b> Strangers have seen orders and addresses. That’s the same kind of case as with the invoices.</p><p><b>What happened?</b> Martina was the first one after 9:04. The server sent her page without a word about caching. So the CDN kept it, for everybody, because for the CDN the address is the whole question: <code>/account</code> is <code>/account</code>. A cookie in the request doesn’t change that.</p><p><b>Look at it:</b> <code>curl -sI https://shop.example/account</code> twice. If there’s an <code>Age: 41</code> in there, or “hit” in one of its headers, then it’s from the cache.</p><p><b>The repair’s in the server, not in the CDN.</b> Everything that depends on a person gets <code>Cache-Control: no-cache, private</code>. And because somebody will forget it, that’s the default for <i>all</i> answers, and each one that may be shared has to say so. In the CDN it’s the same the other way round: nothing’s stored, except for <code>/assets/*</code>.</p><p><b>How long, and who?</b> The CDN’s log shows each answer from the cache on <code>/account</code>, with its time. That’s the list.</p><p><b>The test:</b> log in as A, get the page, and then, without a cookie, get it again. If A’s name is in there, it’s red. It runs against the real address, with the CDN in front, after each release.</p>` }
});

AW('C5', {
words: [
 ['Immutable artifact, promotion, digest', 1, 'Built once, and the same one goes through all the stations.'],
 ['Deployment gate, approval', 2, 'A program that says no.'],
 ['Rolling, blue-green, canary', 3, 'Ways of letting it out.'],
 ['SLI, SLO, SLA, error budget', 4, 'What you measure, what you aim for, what you’ve promised in a contract, and how much may still go wrong.'],
 ['Availability, four nines', 5, 'How much of the time it works, and what one more nine costs.'],
 ['Burn rate, alert fatigue', 6, 'How fast the budget’s going, and people who no longer look.'],
 ['On-call, page, escalation', 7, 'Who’s woken up, and whom he may wake in turn.'],
 ['Mitigation, incident commander, runbook', 7, 'Help first, one person keeps track, and a sheet with what one can do.'],
 ['Blameless postmortem, root cause, trigger', 8, 'What was broken for years, and what merely set it off.'],
 ['MTTR, MTBF', 9, 'How long the repair takes, and how long it’s quiet in between.'],
 ['RPO, RTO, restore test', 10, 'How much you may lose, how long it may take, and trying it out.'],
 ['DORA metrics', 9, 'Four well-known numbers: how often, how fast, how often it goes wrong, and how long until it’s right again.']],
real: `<p>If you could only look at four things about a service, take these. In Google’s book on reliability, they’re called the four golden signals.</p>
<table class="tb"><tr><th>Signal</th><th>Question</th><th>Trap</th></tr>
<tr><td>Latency</td><td>how long does it take?</td><td>measure failed ones separately, since they’re often very fast</td></tr>
<tr><td>Traffic</td><td>how much is going on?</td><td>zero’s an alarm as well</td></tr>
<tr><td>Errors</td><td>how many fail?</td><td>a 200 with nonsense in it is one, too</td></tr>
<tr><td>Saturation</td><td>how full is it?</td><td>it gets slow long before it’s at 100 percent</td></tr></table>
<p>And before you let something ring at night, four questions: Is somebody being hurt right now? Can I do something about it? Can it not wait until morning? And couldn’t a program do that? If one of the answers is wrong, it’s a note for tomorrow and no alarm. That’s how an alert looks that’s passed this test:</p>
${c(`- alert: OrdersFailing
  expr: |
    sum(rate(http_requests_total{
      route="/orders",code=~"5.."}[5m]))
    / sum(rate(http_requests_total{
      route="/orders"}[5m])) > 0.05
  for: 5m
  labels: { severity: page }
  annotations:
    summary: "1 in 20 orders is failing"
    runbook: https://wiki/orders-failing`)}
<p>It says what the <i>customers</i> notice, and not “CPU at 91 percent”. And there’s a link to a sheet that somebody can use who’s just been woken up:</p>
${c(`ORDERS FAILING
1 Release in the last hour?  -> go back:
    deploy rollback orders
2 Payment company down?  status.pay.example
    -> flag "pay_later" on
3 Database full?  board "orders-db"
4 After 20 minutes without an idea: call
  the second one. That's what she's for.
Tell support every 30 min, even if
there's nothing new.`)}
<p>How often does somebody have to be on call? At Google, they count at most a quarter of the time, and no more than two incidents in a shift of twelve hours, because one of them takes about six hours with everything that comes after it. Ask about that in your interview.</p>`,
ticket: { title: '41 alarms in one week', from: 'From a colleague who was on call, Monday', text: '“I got 41 alarms last week, 17 of them at night. I did something about two of them. On Thursday, I turned the phone over and went back to sleep, and that was the one that was real. I don’t want to do this any more.”',
 done: ['Next week there are at most five, and something had to be done about each of them.', 'Nothing that hurt customers goes unnoticed.', 'She’s made up for her nights.'],
 answer: `<p><b>She’s right,</b> and she hasn’t done anything wrong. 39 times, she was taught that it’s nothing. So first of all: two days off for her, and somebody else this week.</p><p><b>Put the 41 in a table.</b> What was it, how often, was something done, did customers notice? It’ll look like this: 19 times “CPU above 80 percent”. 9 times “disk at 85”. 8 times three different ones about the same incident. 3 times a test server. And the two.</p><p><b>Then go through it line by line, today.</b> CPU: out. If it hurts somebody, you’ll see it in the response times, and there’s an alarm for that. Disk: not “85 percent”, but “full within four hours”, and everything else is a note for the morning. The eight: put them together, so one incident rings once. The test server: never rings anybody.</p><p><b>“But what if we miss something?”</b> Somebody will ask that. Go through the last six months: which real incidents were there, and would the ones that are left have rung for each of them? If not, you’re missing one about a <i>symptom</i>. Write that one.</p><p><b>And what always has the same answer</b> isn’t for a person. “Restart the worker” at 3 a.m. is something that a program can do, and it writes down that it did. And then somebody gets an afternoon to find out why it has to be restarted at all.</p><p><b>So that it stays like that:</b> every Monday, ten minutes, how many were there, and for how many was something done? If it’s more than two a night, the next feature has to wait. That’s been agreed with the boss beforehand, in writing.</p>` }
});

AW('Z1', {
words: [
 ['Functional, non-functional requirements', 1, 'What it should do, and how well.'],
 ['Back-of-the-envelope, capacity planning', 3, 'Roughly, in your head, before anything gets bought.'],
 ['QPS, peak, read-write ratio', 3, 'How many a second, how many at the worst moment, and what most of them do.'],
 ['Little’s law, concurrency', 4, 'How many are there at once: how many come, times how long they stay.'],
 ['Trade-off', 5, 'What it brings, and what you pay for it.'],
 ['Cache hit ratio', 6, 'How often it’s already in there. The last few percent matter most.'],
 ['CAP, consistency, availability', 7, 'If the line’s cut: an old answer, or none.'],
 ['Sharding, consistent hashing, hot key', 8, 'Dividing it up, without everything moving each time. And the drawer that everybody opens.'],
 ['ADR, design review', 9, 'The decision with its reasons, and the people who ask about it.'],
 ['C4 model, context diagram', 10, 'Drawing it at one scale at a time.'],
 ['Single point of failure, bottleneck', 5, 'The one part without which nothing works, and the narrowest one.'],
 ['Case study, engineering blog', 13, 'How others did it, and what they gave up for it.']],
real: `<p>In a company, hardly anybody asks you to design Twitter. It’s more like this: there’s a meeting on Thursday, and somebody wants to know if what we have is enough for what’s coming. Then you need a page, and it begins with numbers. Everything in it can be checked by somebody else.</p>
${c(`CAN THE SHOP HANDLE BLACK FRIDAY?

Today, measured, busiest hour
  page views       90 / s
  orders            1.2 / s
  database CPU     35 %, 210 queries / s
  p95 of a page   240 ms
Expected (sales, from last year): 8 times
  page views      720 / s
  orders           10 / s
What gives first?
  web servers    4 now, 30 / s each at 60 %
                 need 24. Scales by itself,
                 limit's at 10 -> raise
  database       210 x 8 = 1,680 queries / s
                 at 35 % x 8 = 280 %.  NO.
  payments       contract: 5 / s.  NO.
So
  1 cache the product page for 60 s: takes
    away ~85 % of the queries -> about 42 %
  2 payments: raise the contract, or queue
  3 load test at 10 times on Nov 6
What I don't know
  how many look at their own cart (can't be
  cached). Measured by Friday.`)}
<p>(0.35 × 8 = 2.8. And 2.8 × 0.15 = 0.42.) Look at how it’s built. Measured and expected are kept apart. It says what gives first and not what would be nice. And at the bottom it says what you don’t know. That’s the line for which people will trust you with the rest.</p>
<p>And in the meeting you’ll hear four sentences again and again: “Why not microservices?” “Can’t we just put Kafka there?” “What if we’re ten times as large in two years?” “What does it cost?” Have an answer with a number ready for each. “At ten times the size we’d have to split the database. That’d take about two months. We’ll see it coming half a year ahead, since it’d be at 60 percent then. So not now.”</p>`,
ticket: { title: 'We’re going to have a million users in March', from: 'From the founder, Tuesday, by voice message', text: '“The deal with the TV show is done! A million people are going to sign up in March. Somebody’s told me that our database can’t do that, and that we need microservices and Kubernetes. That’s ten weeks. Can you have that ready? What do you need?”',
 done: ['There’s a page with what’s coming, what gives first, and what it costs.', 'It’s been shown with a test, and not just calculated.', 'Nothing’s been rebuilt that would have held.'],
 answer: `<p><b>Don’t say yes, and don’t say no. Ask.</b> A million in March, or a million on <i>one evening</i>? With a TV show, it’s the second. They all come within ten minutes after somebody says the address. That’s a completely different problem.</p><p><b>Calculate it on the spot.</b> Say that 200,000 come in 10 minutes. 330 a second, and at the peak perhaps 1,000. Each opens three pages and signs up. So 3,000 pages and a few hundred sign-ups a second, for ten minutes. And afterwards it’s quiet.</p><p><b>What gives first?</b> Look at what you’ve got. The pages are the same for everybody: put them behind a CDN, and they’re gone from the calculation. A few hundred new rows a second are nothing for PostgreSQL. But the password’s hashed, and that takes 100 milliseconds of processor each, on purpose. 300 a second would be 30 cores. That’s where it breaks! And then the confirmation mails: your provider lets through 14 a second.</p><p><b>So three things,</b> and none of them’s called Kubernetes. Pages from the CDN. More machines for that evening, started <i>beforehand</i>, since scaling up takes longer than the ten minutes. Mails into a queue, and the page says, “Your mail will arrive within the hour.” And a fourth one for if it’s even more: a waiting page that’s just a file.</p><p><b>And microservices?</b> “They solve it when twenty teams get in each other’s way. We’re four people. We’d have new problems in March, and the old ones as well.”</p><p><b>Show it.</b> In week four, a test with 1,000 a second against a copy. Then you’ll see what you’ve forgotten. And in week nine nothing’s changed any more. Your answer to him: “We can do that. Three weeks of work, about 2,000 dollars for March. What I need from you is the exact time of the broadcast, and a call to the mail provider.”</p>` }
});

AW('Z2', {
words: [
 ['Open source license, permissive, copyleft', 2, 'The permission with its conditions: leave the name on it, or pass your code on as well.'],
 ['MIT, Apache 2.0, GPL, AGPL', 2, 'The four that you’ll meet most often.'],
 ['SPDX identifier', 3, 'The short name, so that programs can read it.'],
 ['License compliance, attribution', 9, 'Keeping to it, and saying whose it was.'],
 ['SBOM, dependency audit', 3, 'The list of everything that’s in there, and going through it.'],
 ['Upstream, fork, maintainer', 4, 'Where it comes from, your own copy, and the one who looks after it.'],
 ['Minimal reproduction', 5, 'The fewest lines in which it goes wrong.'],
 ['Works as intended', 6, 'It isn’t a bug. It was in the instructions.'],
 ['Contribution guidelines, CLA, DCO', 4, 'How they’d like to have it, and what you agree to with it.'],
 ['Pull request, atomic commit', 7, 'One thing, and only that.'],
 ['Technical writing, case study', 10, 'Half a page that somebody reads who wasn’t there.']],
real: `<p>A pull request to somebody you’ve never met. He’s got two minutes, in the evening, on his phone:</p>
${c(`Fix: parse() drops the last row without a
newline at the end

Closes #412

If a file doesn't end with a newline, the last
row is missing:

  parse("a,b\\n1,2")   -> []
  expected             -> [{a: 1, b: 2}]

Cause: the row is only added when a newline is
seen (reader.ts:88). Now it's also added at
the end, if there's something left.

Test added; it fails without the change. No
change to the public API. I left the unused
import in line 3 alone, tell me if I should
take it out.`)}
<p>And your own repository will be looked at by somebody who’s thinking about inviting you. GitHub itself says what belongs at the front: what it does, why it’s useful, how to begin, where to get help, and who looks after it. For a portfolio, I’d do it in this order:</p>
${c(`# slotbook
Online booking for a garage with two counters.
In use since February 2027. [Try it] [3-min video]

![screenshot]

What was hard: two people clicking on the same
slot. How I solved it: docs/double-booking.md

Run it
  docker compose up       # then localhost:8000
Test it
  npm test                # 84 tests, 11 s

What it can't do: payments, more than one shop.
License: MIT`)}
<p>A stranger has to be able to run it with one command. Try that once a month in an empty folder. And “What it can’t do” is the line that people who know something about it read first.</p>
<p>And a third place where you need this: when a company buys another, or sells to a large customer, somebody asks for the list of all packages with their licenses. There are tools for it that run with each build, and they say no if there’s something in there that isn’t on the list of allowed ones.</p>`,
ticket: { title: 'The customer’s lawyer has a question', from: 'From sales, Thursday, 3 p.m.', text: '“We’re about to sign with the insurance company. Their lawyer’s asking for a list of all open source parts, and whether there’s anything under GPL or AGPL in it. I told him no. That’s right, isn’t it? He wants it in writing by tomorrow.”',
 done: ['There’s a complete list that was made by a program.', 'For each one that isn’t simply permissive, it says how it’s used.', 'What goes to the lawyer is true, and the right person has signed it.'],
 answer: `<p><b>“No” was said too early.</b> Tell him that, in a friendly way, now and not tomorrow: “I’ll check. Please don’t promise anything until then.”</p><p><b>Make the list.</b> Not from memory and not from <code>package.json</code>. There are 14 in there, and 900 after installing. A tool for your language writes down all of them with their licenses. Do the image as well, since there’s a whole Linux in it.</p><p><b>Sort it.</b> 870 times MIT, BSD, ISC, Apache: fine, the names have to be included. 20 say “unknown”: look at those one by one, mostly the file’s just called something else. And then a few are left. Let’s say <code>LGPL-3.0</code>, a picture library. And <code>AGPL-3.0</code>, something for making PDFs, which somebody put in last summer.</p><p><b>How are they used?</b> That’s what matters. Is it a separate program that you call, or is it part of yours? Is it passed on, or does it only run on your server? With the GPL, the second often makes a difference. With the AGPL it was made for exactly that case, so there it doesn’t help if people use your service over the network.</p><p><b>From here on, it’s not your decision.</b> You’re not a lawyer. Write down the facts on half a page, and give it to somebody who is one. But you can already say what it’d take to get rid of it: another library, two days. Or buy the commercial license, which many of these have, 1,200 a year. Mostly one of the two is done by the evening.</p><p><b>And then the answer’s true.</b> And from now on the pipeline checks that, with a list of what’s allowed. Somebody who wants something else has to ask first. That’s five minutes then, instead of a Thursday like this one.</p>` }
});

AW('A1', {
words: [
 ['Retrieval, semantic search', 2, 'Finding what means the same, even if the words are different.'],
 ['Embedding, vector, cosine similarity', 2, 'A text as an arrow, and how closely two of them point the same way.'],
 ['Vector database, pgvector, HNSW', 2, 'Where the arrows are kept, and a shortcut through them that’s right most of the time.'],
 ['BM25, full-text search', 3, 'Counting words, in a clever way.'],
 ['Hybrid search, reciprocal rank fusion', 4, 'Both lists, and how you make one out of them.'],
 ['Recall at k, MRR, NDCG', 5, 'Is it in there, and how far up?'],
 ['Golden set, held-out set', 6, 'Questions with the right answers, and some that you put into a drawer.'],
 ['Reranker, cross-encoder', 7, 'A second look at the best ones, with both texts side by side.'],
 ['Grounding, citation, hallucination', 8, 'It stands there, and it says where. Or it’s made up.'],
 ['Pre-filtering, post-filtering, multi-tenancy', 9, 'First throw out what isn’t his, or afterwards. And why that isn’t the same.'],
 ['Chunking, overlap', 10, 'How you cut it up, and a little of the neighbor along with it.']],
real: `<p>You don’t necessarily need a new database for this. PostgreSQL can do it, with an extension called pgvector. In a company that has PostgreSQL anyway, that’s often the first thing that people try.</p>
${c(`CREATE EXTENSION vector;
CREATE TABLE chunks (
  id bigserial PRIMARY KEY,
  tenant_id int NOT NULL,
  doc_id int NOT NULL,
  body text NOT NULL,
  embedding vector(1024),
  words tsvector GENERATED ALWAYS AS
    (to_tsvector('english', body)) STORED);
CREATE INDEX ON chunks USING gin (words);
CREATE INDEX ON chunks (tenant_id);

-- by meaning; <=> is the cosine distance
SELECT id FROM chunks WHERE tenant_id = $1
ORDER BY embedding <=> $2 LIMIT 50;

-- by words
SELECT id FROM chunks, plainto_tsquery($3) q
WHERE tenant_id = $1 AND words @@ q
ORDER BY ts_rank_cd(words, q) DESC LIMIT 50;`)}
<p>And then your program puts the two lists together: for each place, 1 / (60 + place), and add them up. That’s <b>reciprocal rank fusion</b>, six lines.</p>
<p>So far, each question compares with <i>all</i> arrows of this customer. That’s exact, and with a few ten thousand it’s fast enough. Only when it isn’t do you take a shortcut:</p>
${c(`CREATE INDEX CONCURRENTLY ON chunks
USING hnsw (embedding vector_cosine_ops);`)}
<p>And now something’s different from every index that you’ve had so far: the <i>result</i> can change. It doesn’t find all of them any more. You get speed, and you pay with hits. How many? Measure it: the same questions once with the index and once without (<code>SET LOCAL enable_indexscan = off</code>), and compare. <code>hnsw.ef_search</code> is the knob for that. 40’s the default, and more finds more and takes longer.</p>
<p>And write down for each row which model made the arrow. Two models don’t speak the same language. If you change it, <i>all</i> of them have to be made again.</p>`,
ticket: { title: 'For our smallest customers, it finds nothing', from: 'From support, Tuesday', text: '“Since the search became so fast last week, a few customers have been complaining. They’re searching for something that’s definitely in there, and get two hits or none at all. Only small customers. For the large ones everything’s great.”',
 done: ['The small ones find what’s there. You’ve got a number for that, before and after.', 'It’s still fast enough for the large ones.', 'With the next change to an index, a test notices it if there are fewer hits.'],
 answer: `<p><b>“Since it became so fast.”</b> So there’s an approximate index since last week. And “only the small ones” tells you the rest.</p><p><b>What’s happening?</b> The index knows nothing about customers. It’s one graph through all the arrows. It walks to the nearest ones, 40 of them, and only <i>then</i> is everything thrown out that belongs to others. If a customer has 0.1 percent of all the texts, there’s often nothing left of 40. That’s the one with “somebody else’s documents”, only this time the database is doing it.</p><p><b>Prove it.</b> Take ten questions from small customers, once with the index and once without. Without it: 10 hits each. With it: 0, 2, 1, 0. Write that down, it’s your “before”.</p><p><b>Look at the version.</b> Newer versions of pgvector go on looking if too few are left. From 1.0 on that’s the default for this index. Before, it had to be switched on: <code>SET hnsw.iterative_scan = strict_order</code>. Maybe that’s already the whole repair for today.</p><p><b>Better:</b> an ordinary index on <code>tenant_id</code>. For a customer with 800 texts, the database can fetch exactly these and compare all of them. That’s exact, and it takes a few milliseconds. Look at the plan to see if it does that. For the few really large ones, a partition each, with an index of its own. Then nobody spoils anybody else’s results, either.</p><p><b>And the test:</b> your golden set had questions from two large customers only. Add twenty from small ones, and show the hits by size of customer. An average would’ve told you, “97 percent, great.”</p>` }
});

AW('A2', {
words: [
 ['Agent loop, orchestration', 1, 'It asks, your program does it, it reads, and so on.'],
 ['Tool calling, allowlist, schema validation', 2, 'It may ask for these things, with these arguments, and for nothing else.'],
 ['Sandbox, path traversal', 2, 'A room from which it can’t get out, not even with <code>..</code>.'],
 ['Prompt injection, untrusted input', 3, 'Text from outside that gives orders.'],
 ['Policy engine, provenance', 4, 'A rule about where a wish came from.'],
 ['Human in the loop, approval', 4, 'Somebody says yes, and sees what to.'],
 ['Durable execution, checkpoint, Temporal', 5, 'It can go on after a crash, because each step’s been written down.'],
 ['Determinism, replay', 6, 'The same way a second time, or the diary’s no use.'],
 ['Step limit, token budget, circuit breaker', 7, 'So many rounds, so much money, and then it’s over.'],
 ['LangGraph, agent framework', 8, 'A library for what you can also write yourself in a hundred lines.'],
 ['Red teaming', 9, 'Attacking it yourself, before others do.'],
 ['Trace, observability', 7, 'What it did, step by step, so that you can look it up.']],
real: `<p>For an agent that’s in use, there’s a file like this one. It’s not in the prompt. Your program reads it, and the model never even finds out about it:</p>
${c(`# policy/invoice-agent.yaml
model: provider-x-2026-11-04   # exact version
limits:
  steps: 15
  seconds: 120
  cost_cents: 40          # per task
  cost_dollars_day: 50    # all together
tools:
  read_invoice:   { allow: always }
  search_orders:  { allow: always,
                    only: own_tenant }
  write_note:     { allow: always,
                    max_chars: 2000 }
  send_mail:      { allow: ask,
                    to: customer_of_invoice }
  pay:            { allow: never }
after_untrusted_input:
  send_mail: never
on_limit: hand_over_to_person`)}
<p>And this is a trace, shortened. It’s the first thing that you look at when somebody says, “It’s done something strange.”</p>
${c(`task 7f31  invoice 2208        38 s   11 ct
 1 model    1,840 in   52 out   -> tool
 2 read_invoice(2208)   ok      1.9 kB
 3 model    2,410 in   61 out   -> tool
 4 search_orders("Lamp 40W")  ok  0 rows
 5 model    2,460 in   58 out   -> tool
 6 search_orders("Lamp")      ok  3 rows
 7 model    2,820 in  140 out   -> tool
 8 send_mail(...)   DENIED  untrusted input
 9 model    2,870 in   88 out   -> text
   "I've left a note for Dana."`)}
<p>What can you see in there? At step 4 it searched too narrowly, and at step 6 it noticed. So the description of the tool could be better. Step 8 was stopped, and it dealt with that reasonably. And each round costs more than the one before, because everything goes in again.</p>
<p>Step 2 came from a stranger’s PDF. That’s why the line in step 8 was possible at all. So write that mark into the trace as well.</p>
<p>If you use a library like LangGraph for this, look at where it keeps its diary. The one in the first example of the documentation is in memory, so after a restart it’s gone. For real use there’s one that writes to PostgreSQL. And it grows, so somebody has to clear it out from time to time.</p>`,
ticket: { title: '1,900 dollars over the weekend', from: 'From accounting, with a screenshot, Monday', text: '“The bill for the AI interface is usually about 30 dollars a day. On Saturday it was 900, and on Sunday 1,000. Nobody was working. Have we been hacked?”',
 done: ['It’s stopped, and you can show which tasks the money went into.', 'One single task can never cost more than a fixed amount again. And all of them together can’t, either.', 'Somebody’s told when it’s three times the usual, within an hour.'],
 answer: `<p><b>Stop it first.</b> Switch the agent off, and look whether the curve goes down. If it goes on, it’s somebody with your key. Then the key’s replaced at once, and it’s a different story.</p><p><b>It goes down.</b> So it was ourselves. Group the traces by task, and sort by cost. 99 percent of it is in four tasks. One has 2,300 steps: <code>read_file("report.pdf")</code> → “error: not a text file” → <code>read_file("report.pdf")</code> → …, all night long. Since everything goes in again each time, the last steps cost a hundred times as much as the first.</p><p><b>Why did nobody stop it?</b> There’s a limit of 15 steps. But when a task fails, the queue starts it again, and the counter begins at zero, while the whole conversation so far is carried along. 150 times. Each part was all right by itself.</p><p><b>So count the money where it can’t be forgotten:</b> in the one function that calls the model. Before each call: how much has this <i>task</i> cost so far, over all attempts, and how much have all of them cost today? If it’s above that, it isn’t called. And at the provider, set a hard limit for the month as well. That one still holds if your program’s wrong.</p><p><b>And the loop itself:</b> the same question for the third time means stop. And a better error: “This is a PDF. Use <code>read_pdf</code>.” Then it’d have been done in two steps.</p><p><b>The retry:</b> if an agent’s failed, a second try is worth it once, after a network error. After “too many steps” it goes to a person.</p><p><b>To accounting:</b> “No, nobody broke in. It was going round in circles. That can’t cost more than 50 dollars a day from today on.” And ask the provider politely. Sometimes they’ll give you part of it back.</p>` }
});

AW('A3', {
words: [
 ['Evaluation set, ground truth, labeling', 1, 'The cases, what’s right for each, and the work of writing that down.'],
 ['Structured output, JSON schema', 2, 'The answer has a form. That doesn’t make it right.'],
 ['Validation, business rule, checksum', 2, 'Does it add up, can this date be, is this customer even one of ours?'],
 ['Human review, confidence threshold', 3, 'What it isn’t sure about goes to a person.'],
 ['IoU, bounding box, mAP', 4, 'How well two boxes lie on top of each other.'],
 ['Precision, recall, F1', 5, 'If it says something, is it right? And does it find all of them?'],
 ['A/B comparison, McNemar’s test', 6, 'Look only at those where the two disagree.'],
 ['Statistical significance, p-value', 7, 'How often would a coin do that?'],
 ['Cost per correct result', 8, 'What a good one costs, with the person who fixes the bad ones.'],
 ['Data leakage, overfitting', 1, 'It’s seen the answers beforehand.'],
 ['Regression, drift', 8, 'Worse than before, and a world that’s changed since.']],
real: `<p>Before somebody decides on a model, he’d like to have a page. Not “92 percent”, but this:</p>
${c(`RECEIPTS: MODEL B INSTEAD OF A?
400 receipts from October, chosen at random,
labeled by two people (they agreed on 391)

                     A        B
total right         348      367   of 400
only this one right   9       28
  by chance?   p = 0.003
by kind
  printed (310)     97 %     97 %
  handwritten (62)  60 %     87 %
  crumpled (28)     39 %     43 %
passes our checks   344      371
  but wrong           3       11   <- !
cents each          0.9      1.6
  with a person's time  17.7    10.3
  (120 cents for each that fails a check)

B is better, and only with handwriting.
Watch out: B is wrong more often in a way that
adds up. Proposal: B for handwriting, A for
the rest. A second look at 5 % of everything.`)}
<p>Why’s that better than one number? You can see <i>where</i> it’s better. You can see how likely it is to be luck. You can see the cost including the people. And the line with the arrow is the most important one of all: the mistakes that nobody will notice.</p>
<p>And there’s one mistake that’s in many reports, also in those by clever people. Somehow the answers got into the preparation. In the documentation of scikit-learn, there’s a beautiful example. 200 cases, 10,000 columns, and everything’s pure chance, so nobody can do better than 50 percent. Somebody picks out the 25 best columns first, and only then puts part of it aside for the test. Result: 76 percent. The other way round: 50. So the test cases go into the drawer <i>before</i> you do anything at all. With prompts it’s the same. If an example in your prompt is also in your test, you’re testing its memory.</p>`,
ticket: { title: '96 percent in the test, and everybody’s complaining', from: 'From the product manager, two weeks after the start', text: '“You told us that the reading of invoices gets 96 percent right. Our customers say that every fourth one’s wrong. Somebody must be miscounting. Who’s right?”',
 done: ['You know the real number, from real invoices of the last two weeks.', 'You can explain where the 96 came from, without excuses.', 'The number’s measured again each week, by itself.'],
 answer: `<p><b>Perhaps both are.</b> So don’t defend the 96. Get 200 invoices from the last two weeks, at random and not the ones from the complaints, and have two people write down what’s right. That’s a day. Result: 78 percent. So the customers are right.</p><p><b>Where did the 96 come from?</b> Look at what the test was made of. 150 invoices, collected by the developer. From three suppliers, all as clean PDFs. And 20 of them had been used for trying out the prompt. In real life it’s 400 suppliers, and 40 percent are photos taken with a phone. So the test wasn’t wrong. It answered a different question.</p><p><b>And “right” meant something else.</b> In the test, each <i>field</i> was counted, and for the customer it’s the whole invoice. With 8 fields at 96 percent each, 0.96⁸ makes 72 percent of invoices without a mistake. That alone explains nearly everything! So from now on: count what the customer counts.</p><p><b>Today:</b> which mistakes hurt most? A wrong amount, rather than a wrong phone number. For amounts there are checks: do the lines add up, is the tax right? What doesn’t add up goes to a person. So fewer are done automatically, and the ones that are, are right.</p><p><b>To the manager,</b> in writing: “It’s 78 percent, not 96. Our test only had easy ones, and we counted fields. From tomorrow on, the doubtful ones go to a person, about a third. Amounts that are wrong and go through: under 1 percent, and I’ll show you that number every Friday.”</p><p><b>And the new test</b> has invoices from real life, by kind, and it gets twenty new ones each week. The old one stays, too. But nobody writes its number on a slide any more.</p>` }
});
}
