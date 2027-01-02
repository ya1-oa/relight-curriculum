// At work: The cloud, part 1. Written from the sources named in READING_AUDIT.md, section 7, each read to its last line (CP-0062).
{
const c = t => `<pre>\n${t.trim()}\n</pre>`;
AW('W1', {
words: [
 ['Round robin', 1, 'Requests go to the servers in turn. The default of AWS’s Application Load Balancer.'],
 ['Least outstanding requests', 2, 'The next request goes to the server with the fewest open ones. For requests that differ in cost.'],
 ['Power of two choices', 3, 'Pick two servers at random and take the less busy one. Nearly as good as looking at all, without the stampede.'],
 ['Black hole, sinkhole', 4, 'A broken server that fails so quickly that it attracts most of the traffic.'],
 ['Liveness check', 5, 'Does the process answer at all?'],
 ['Local (shallow) health check', 6, 'Tests only what belongs to this server: its disk, its process, its helpers. Safe to act on automatically.'],
 ['Dependency (deep) health check', 6, 'Also tests the database and other services. Fails on all servers at once, so a person or a careful central system has to react, and not the load balancer alone.'],
 ['Fail open', 6, 'If every target is unhealthy, the load balancer sends traffic to all of them.'],
 ['Target tracking', 8, 'Autoscaling that works like a thermostat: keep this metric at this value.'],
 ['Goodput', 9, 'The part of the throughput that arrived while somebody was still waiting for it.'],
 ['Load shedding', 10, 'Refusing requests early and cheaply, so that the accepted ones are still answered in time.'],
 ['Retry storm, metastable failure', 12, 'Retries keep a service overloaded although the first cause is gone.'],
 ['Exponential backoff with jitter', 13, 'Wait longer after each try, and by a random amount.'],
 ['Deadline propagation', 14, 'The time that’s left travels along with the request.'],
 ['Connection draining, deregistration delay', 15, 'A server that’s leaving gets no new requests and finishes the open ones.']],
real: `<p>On AWS, most of this module is a few attributes of a <b>target group</b>, the list of servers behind a load balancer. This is how you’d look at them and change them from a terminal:</p>
${c(`aws elbv2 describe-target-health \\
  --target-group-arn $TG

aws elbv2 modify-target-group \\
  --target-group-arn $TG \\
  --health-check-path /healthz \\
  --health-check-interval-seconds 10 \\
  --healthy-threshold-count 2 \\
  --unhealthy-threshold-count 3

aws elbv2 modify-target-group-attributes \\
  --target-group-arn $TG --attributes \\
  Key=load_balancing.algorithm.type,Value=least_outstanding_requests \\
  Key=deregistration_delay.timeout_seconds,Value=30`)}
<p>If you change nothing, a check runs every 30 seconds, two failures take a server out, and it takes <i>five</i> successes to let it back in. So a server that was ill for a moment is missing for two and a half minutes. The delay when it leaves is 300 seconds.</p>
<p>Some settings exclude each other, and you’ll lose an afternoon if nobody tells you. <b>Slow start</b>, which gives a new server its share little by little, works only with round robin. AWS can also find a server that fails more often than its neighbors and send it less, which is the black hole’s natural enemy. It’s called <b>Automatic Target Weights</b>, it needs at least three healthy targets to notice anything, and it only acts if the algorithm is <code>weighted_random</code>.</p>
<p>For autoscaling, the metric has to go <i>down</i> when you add servers. CPU does that, and so does <code>ALBRequestCountPerTarget</code>. The total number of requests doesn’t, since it’s the same however many servers there are. Latency doesn’t do it reliably. And the length of a queue doesn’t either; take the messages per worker instead.</p>`,
ticket: { title: '502s during every deploy', from: 'From support, Tuesday 10:40', text: '“Each time that you release, customers get errors for about a minute. We’ve had eleven complaints this month.” Your service runs in containers behind an Application Load Balancer. The slowest request takes 8 seconds. In the log of each container, the last line is always a request that has begun and not ended.',
 done: ['A release under load gives no 5xx answers, and you have the numbers of a load test that show it.', 'A release doesn’t take longer than five minutes.', 'The reason is written down where the next person will find it.'],
 answer: `<p><b>First see it.</b> Run a steady load against a test copy, release, and count the 5xx answers by second. Now you can tell whether a change helps.</p><p><b>What the log says.</b> The container stops in the middle of a request, so the program isn’t handling SIGTERM, or it’s killed before it’s done. A target that closes its connections during the draining time gives the client a 5xx answer.</p><p><b>The repair, in order.</b> On SIGTERM the program keeps accepting for a few seconds, because the load balancer needs a moment to hear that it’s leaving. Then it stops accepting, finishes what’s open, and exits. The deregistration delay goes from 300 to about 30 seconds: more than the slowest request, and a lot less than five minutes. The time that the platform waits before it kills the container has to be longer than that. And a new container only gets traffic after it’s passed a check of <code>/healthz</code> that proves that it can really answer.</p><p><b>Then prove it.</b> Same load test, same release. And an alarm on 5xx during releases that stops the release and goes back.</p><p><b>What to write in the pull request:</b> the count before and after, and one sentence on each of the three times, so that nobody changes one of them without the others.</p>` }
});

AW('W2', {
words: [
 ['Cache-aside, lazy loading', 1, 'The program looks in the cache first, and on a miss reads the database and stores the answer.'],
 ['Hit ratio, miss ratio', 2, 'Hits divided by all lookups. Watch the misses: from 99 to 97 percent hits is three times the load on the database.'],
 ['Eviction policy, LRU, LFU', 3, 'Who has to go when it’s full: whoever was used longest ago, or least often.'],
 ['Cold cache, warming up', 4, 'An empty cache after a restart, and filling it before everybody’s let back in.'],
 ['TTL', 5, 'Time to live: how long an entry is good for.'],
 ['Stale-if-error', 5, 'Hand out the old answer if a new one can’t be had.'],
 ['Cache invalidation', 6, 'Removing what’s no longer right when the data changes. Delete after the commit; don’t write the new value.'],
 ['Lease', 8, 'A numbered permission to fill one entry. A deletion makes it worthless.'],
 ['Thundering herd, cache stampede', 9, 'Hundreds of misses for the same key at once, all going to the database.'],
 ['Request coalescing, single flight', 9, 'Only one of them goes, and the others wait for his answer.'],
 ['Negative caching', 10, 'Storing “there’s nothing here” for a short time.'],
 ['Redis, Memcached, ElastiCache', 11, 'A shared cache on a machine of its own. ElastiCache is the one that AWS runs for you.'],
 ['CDN, edge location, origin', 12, 'Caches close to the users, and the real server behind them. Amazon’s is CloudFront.'],
 ['Revalidation, ETag, 304 Not Modified', 12, 'The cache asks whether its copy is still right, and gets a short yes.'],
 ['Shared cache, private cache', 13, 'One that serves many people, and the one in your browser.'],
 ['Cache key, Vary', 13, 'What decides whether two requests get the same copy.']],
real: `<p>A cache in front of a service is mostly configuration, and a wrong line is worse than a missing one. Begin by asking the real thing what it does:</p>
${c(`curl -sI https://example.com/app.js \\
  | grep -iE 'cache-control|age|etag|x-cache'`)}
<p><code>Age</code> says for how many seconds a copy has been lying in caches. If it’s there, the answer didn’t come from your server. Headers that you can copy for the three usual cases:</p>
${c(`# a file whose name has a hash in it
Cache-Control: max-age=31536000, immutable

# a page that's the same for everybody
Cache-Control: max-age=60,
  stale-while-revalidate=30,
  stale-if-error=86400

# anything about one person
Cache-Control: private, no-store`)}
<p>Two traps that you only find in the documents. In the standard, <code>s-maxage</code> forbids a shared cache to hand out an old copy, so together with <code>stale-while-revalidate</code> the two contradict each other. And in CloudFront, if the cache policy’s <b>minimum TTL is above 0</b>, it keeps the answer for that long <i>even if your server says</i> <code>private</code> <i>or</i> <code>no-store</code>. That’s how one customer gets to see another one’s page although the program did everything right.</p>
<p>CloudFront’s key is only the domain and the path, unless you say otherwise. So <code>?page=2</code> gives you page 1 until you add the query string to the key. But don’t add what has thousands of values, like <code>User-Agent</code> or a session cookie.</p>
<p>In Redis, look at three lines before you touch anything:</p>
${c(`redis-cli CONFIG GET maxmemory-policy
redis-cli INFO stats | grep -E \\
  'keyspace_(hits|misses)|evicted_keys'
redis-cli INFO memory | grep used_memory_human`)}
<p>If nobody’s set <code>maxmemory</code>, a 64-bit Redis grows without a limit until the machine is out of memory. With a limit and the policy <code>noeviction</code>, it refuses to <i>write</i> when it’s full. For a cache, <code>allkeys-lru</code> is a good first choice. The policies that begin with <code>volatile-</code> only throw away keys that have an expiry, and if none has one, they behave like <code>noeviction</code>.</p>`,
ticket: { title: 'A customer saw somebody else’s order', from: 'From the head of support, marked urgent', text: '“A customer sent us a screenshot of ‘my orders’ with another person’s name and address on it.” The pages run behind CloudFront. Last night somebody released a change “to make the site faster”: a new cache policy for <code>/*</code> with a minimum TTL of 60 seconds. The program has always sent <code>Cache-Control: private</code> for these pages.',
 done: ['Nobody can see another person’s page any more, and that’s been tested with two logins.', 'You can say who may have seen what, from when until when.', 'It can’t come back without a test failing.'],
 answer: `<p><b>In the first minutes.</b> Take the change back, so that <code>/*</code> isn’t cached, and then <i>invalidate</i> everything in the distribution. Both are needed: objects that are already stored keep the lifetime that they were stored with. Say in the incident channel that it’s done, and at what time.</p><p><b>Why did it happen, if the program said private?</b> Because of the minimum TTL. Above 0, CloudFront keeps the object for that long and ignores <code>private</code>, <code>no-store</code> and <code>no-cache</code>. And the session cookie isn’t part of the key, so the first visitor’s page was everybody’s page for a minute.</p><p><b>Who saw what.</b> From the release until the invalidation, look in the access logs for hits on paths that belong to a person. That list goes to whoever’s responsible for privacy, today, because there are legal deadlines for reporting such a thing and it isn’t your decision whether they apply.</p><p><b>So that it stays away.</b> The default for dynamic pages is a policy without caching, and only paths on a list are cached. And a test runs after each release: log in as two people, fetch <code>/orders</code> with one and then the other, and compare. It also checks that <code>Age</code> is missing.</p><p><b>How to write it up.</b> What people saw, from when to when, why the system allowed it, and what’s changed. Without the name of the person who made the change, since anybody could’ve made it.</p>` }
});

AW('W8', {
words: [
 ['Region, Availability Zone', 1, 'A part of the world, and inside it several separate data centers, up to about 100 km apart.'],
 ['Overprovisioning, N+1', 2, 'Having enough left when one part is gone. With three zones, each runs at no more than two thirds.'],
 ['Control plane, data plane', 3, 'What changes things, and what does the daily work. Don’t need the first one for a rescue.'],
 ['Static stability', 3, 'It keeps working in a failure without having to change anything.'],
 ['Single point of failure', 4, 'The one thing that’s only there once.'],
 ['Blast radius, scope of impact', 5, 'How many people one failure can reach.'],
 ['Poison pill', 5, 'A request that kills everybody who touches it.'],
 ['Shuffle sharding', 5, 'Each customer gets a random small set of workers.'],
 ['Bulkhead, cell-based architecture', 6, 'Several complete, separate copies of the system, each for some of the customers.'],
 ['Canary, one-box, phased rollout', 7, 'A change goes to one server first, then to one zone, then to the rest.'],
 ['RTO', 9, 'How long it may take until it’s back.'],
 ['RPO', 9, 'How much of the latest work may be lost, in time.'],
 ['Pilot light', 10, 'The data is there and current; everything else has to be switched on first.'],
 ['Warm standby', 10, 'A small copy that could take traffic right now.'],
 ['Active-active, last writer wins', 11, 'Both regions take writes, and the later one wins a conflict.'],
 ['Failover, failback', 12, 'Switching over, and switching back again.'],
 ['Fencing, epoch', 12, 'The number that keeps the old leader from writing.']],
real: `<p>At work, this subject is mostly a document and a date in the calendar. The document’s called a disaster recovery plan, and for each system it has one line like these:</p>
<div class="scroll"><table class="tb"><thead><tr><th>System</th><th>RTO</th><th>RPO</th><th>How</th><th>Last tested</th></tr></thead><tbody><tr><td>Checkout</td><td>15 min</td><td>5 s</td><td>warm standby, us-west-2</td><td>Nov 12: 11 min, 2 s</td></tr><tr><td>Reports</td><td>1 day</td><td>1 day</td><td>nightly backup, other account</td><td>Oct 3: 3 h 40 min</td></tr></tbody></table></div>
<p>The last column is the one to read first. If it’s empty, the others are wishes. And the RTO begins when it <i>breaks</i>. So it has to hold noticing it, waking somebody up, finding out what’s going on and deciding, and only then the switch.</p>
<p>Two checks that you can do in your first week in any company. Is each group of servers really spread over the zones? And when was the last backup?</p>
${c(`aws ec2 describe-instances \\
  --query 'Reservations[].Instances[].[Tags[?Key==\`Name\`]|[0].Value,Placement.AvailabilityZone]' \\
  --output text | sort | uniq -c

aws rds describe-db-instances --query \\
  'DBInstances[].[DBInstanceIdentifier,MultiAZ,LatestRestorableTime]' \\
  --output table`)}
<p>And a few things that are easy to get wrong. A <b>NAT gateway</b> lives in one zone, so you need one for each zone that’s supposed to survive alone. Changing weights in Route 53 is a control plane action; its health checks work in the data plane, so build your switch on those. Copying S3 to another region protects against losing the region, and by default a deletion isn’t copied along, but it’s <i>versioning</i> that protects you from somebody overwriting everything. And look at the <b>service quotas</b> in the second region. If you may only start twenty servers there, your plan ends at twenty.</p>
<p>There’s a small sum that’s worth knowing by heart. If a request passes through two services, each spread over three zones, and one zone is half broken in a way that no health check notices, then only 2/3 × 2/3, or 4 in 9, stay clear of it. If the second service is always called in the same zone, it’s 2 in 3 again. That’s the argument for keeping calls inside a zone.</p>`,
ticket: { title: 'Prove that we can restore', from: 'From the CTO, before an audit in two weeks', text: '“The auditor will ask if our backups work. I said yes. Please make that true.” There’s a PostgreSQL database on RDS with 400 GB. Automatic backups are on, kept for 7 days. Nobody has ever restored one.',
 done: ['A restore into a separate place has been done, from beginning to end, with the times written down.', 'You’ve shown that the data’s complete, and not only that the database starts.', 'There’s a written procedure that somebody else has followed without asking you.', 'It happens again by itself, and somebody’s told if it fails.'],
 answer: `<p><b>Ask one question first:</b> how long may we be without it, and how much may be lost? Without the two numbers, nobody can say if a restore was good enough.</p><p><b>Restore it beside the real one.</b> A point-in-time restore on RDS always makes a <i>new</i> instance, so nothing can be damaged. Choose a time, for example yesterday at 14:00, start the clock, and write down each step, also the silly ones: the security group, the parameter group, the password, the name that the program uses to connect.</p><p><b>Is it complete?</b> Compare counts and sums of the important tables with the real database up to that time. Look at the newest row. Start a copy of the application against it, and open an order.</p><p><b>The other kind of disaster.</b> The backups live in the same account as the database. Whoever takes over the account, or deletes by mistake with too many rights, has both. So copy them to a second account.</p><p><b>So that it’s true next month, too.</b> A scheduled job restores the latest backup, runs the same comparison, writes the duration into a table and deletes the instance. If it fails or takes longer than the RTO, somebody’s called.</p><p><b>What the auditor gets:</b> one page with the two numbers, the last three measured restores, and the link to the procedure. And tell the CTO honestly if the measured time is longer than what was promised to customers.</p>` }
});
}
