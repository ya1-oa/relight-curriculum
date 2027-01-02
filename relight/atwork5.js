// At work: Large systems. Written from the sources named in READING_AUDIT.md, section 7, each read to its last line (CP-0062).
{
const c = t => `<pre>\n${t.trim()}\n</pre>`;
AW('E5', {
words: [
 ['Replicated state machine', 1, 'The same commands in the same order, so the same state everywhere.'],
 ['Consensus, Raft, Paxos', 2, 'Several machines agree on one order, even if some of them die.'],
 ['Leader, follower, term', 2, 'One writes, the others copy, and the term is the number of his time in office.'],
 ['Election timeout, heartbeat', 3, 'How long they wait for a sign of life before they elect somebody, and that sign.'],
 ['Quorum', 3, 'More than half of all members, whether they answer or not.'],
 ['Split brain', 3, 'Two leaders who both accept writes. A quorum prevents it.'],
 ['Committed', 4, 'On a majority, and so it can’t be lost any more.'],
 ['Log compaction, snapshot', 10, 'Keeping the state and throwing away the entries that led to it.'],
 ['Linearizable read', 9, 'A read that sees everything that was confirmed before it began.'],
 ['Replication factor', 4, 'How many copies there are.'],
 ['Sharding, partitioning, shard key', 11, 'Cutting the data up, and the field by which it’s cut.'],
 ['Routing table, shard map', 11, 'Which shard is on which group.'],
 ['Rebalancing, resharding', 12, 'Moving shards, or cutting them differently, while people keep working.'],
 ['Fencing, epoch', 13, 'A rising number, by which an outdated worker is recognized and refused.'],
 ['Two-phase commit, 2PC', 14, 'First everybody promises, and then everybody does it.'],
 ['Hot shard', 14, 'One piece that gets far too much of the traffic.']],
real: `<p>You’ll seldom write Raft at work. But you’ll run things that stand on it: etcd under Kubernetes, Consul, CockroachDB, and the controllers of Kafka. So this is what you look at first, here with etcd:</p>
${c(`etcdctl endpoint status --cluster \\
  --write-out=table
etcdctl alarm list
etcdctl snapshot save backup.db
etcdutl snapshot status backup.db`)}
<p>The first one shows who’s the leader, the term, and how far each one has got. If the term goes up every few minutes, they keep electing somebody, and the usual reason is a slow disk. Each entry has to be on the disk before it’s confirmed. So etcd’s own advice is: 99 in 100 of those writes in less than 10 milliseconds. Put nothing else on that disk.</p>
<table class="tb"><tr><th>Members</th><th>Needed</th><th>May fail</th></tr>
<tr><td>3</td><td>2</td><td>1</td></tr><tr><td>4</td><td>3</td><td>1</td></tr>
<tr><td>5</td><td>3</td><td>2</td></tr><tr><td>7</td><td>4</td><td>3</td></tr></table>
<p>So a fourth one doesn’t help. It’s only one more that can break.</p>
<p>And if one’s dead and has to be replaced, which comes first? <b>Take the dead one out first, and then add the new one.</b> With three members and one of them dead, two are needed, and two are there. If you add a fourth now, three are needed. And if the new one doesn’t come up because of a typing mistake, you’ve got two of four, and it all stands still, and you can’t even undo it.</p>
<p>And before you shard anything at work, go through what’s easier: an index, a larger machine, copies for reading, old data into an archive, one table into a database of its own. Each of those can be undone in an afternoon. Sharding can’t.</p>`,
ticket: { title: 'One customer slows down everybody', from: 'From the platform team, Thursday', text: '“We’ve split the orders over 16 PostgreSQL databases, by <code>customer_id</code> modulo 16. Number 11 has been at 95 percent for a week, all the others are at 20. One customer on it makes 40 percent of all orders. And the three thousand other customers on number 11 are complaining.” They’d like to know whether they should go to 32 databases.',
 done: ['You’ve said whether 32 helps, with a reason that fits into two sentences.', 'The three thousand others are fine again within a day or two.', 'There’s a plan for the large customer, and it says what it costs him and you.'],
 answer: `<p><b>Does 32 help?</b> No. The large customer still has one number and lands on one machine, with all of his load. And with modulo, half of all the customers would have to move for it.</p><p><b>First the others.</b> Put a small table in between: customer to database. For everybody who isn’t in it, the old rule holds. Now single customers can be moved. Move the <i>large one</i> to a machine of his own. That’s one customer to be copied, and not three thousand. Freeze him, copy, switch the table, thaw. Or copy while he’s working, and freeze only for the last seconds. Tell him beforehand.</p><p><b>Then him.</b> He’s got a machine for himself. Is that enough, for how long? Look at his growth. If he outgrows it, his orders have to be divided by something else as well, for instance by his branches, or by month. Before you do that, collect his queries. Which of them would then have to ask all the pieces? That’s the price.</p><p><b>In the long run.</b> Many more pieces than machines, for instance 1,024 drawers, and the table says which drawer’s where. Then you move drawers, and never change the rule again.</p><p><b>And measure it.</b> Load for each customer, not only for each machine. Then you’ll see the next one coming.</p>` }
});

AW('E6', {
words: [
 ['Batch, streaming', 7, 'A pile with an end, or a river without one.'],
 ['MapReduce, Spark', 2, 'Cut up, work out, collect by key, add up. Spark does the same, mostly in memory.'],
 ['Shuffle', 3, 'Everything with the same key travels to the same machine. Usually the most expensive step.'],
 ['Straggler, speculative execution', 5, 'The last slow task, and starting it a second time somewhere else.'],
 ['Data skew, salting', 6, 'One key has far too much, and splitting it by hand with a suffix.'],
 ['Combiner, partial aggregation', 6, 'Adding up at home before anything’s sent.'],
 ['Kafka, Kinesis, topic', 7, 'A log that many can write to and read from, and one such log by name.'],
 ['Event time, processing time', 8, 'When it happened, and when you saw it.'],
 ['Tumbling, sliding, session window', 9, 'Fixed pieces, overlapping pieces, and pieces that end with a pause.'],
 ['Watermark', 10, 'A guess that nothing older than this is still to come.'],
 ['Late data, allowed lateness', 11, 'What comes after that, and how long you still take it.'],
 ['Retraction', 11, 'Taking back a result that’s been sent, and sending the right one.'],
 ['Offset, commit', 12, 'The bookmark, and saving it.'],
 ['Exactly-once semantics', 12, 'The effect as if each event had been processed once.'],
 ['Partition, consumer group', 13, 'A piece of a topic, and the programs that share the pieces among them.'],
 ['Consumer lag', 13, 'How far the bookmark’s behind the end of the log.'],
 ['Rebalance', 13, 'Dividing the partitions anew when somebody comes or goes.'],
 ['Lambda architecture', 14, 'A quick program and an exact one side by side. People try to get rid of it.'],
 ['Backfill, replay', 14, 'Working out the past again from the raw events.']],
real: `<p>With Kafka, this is what you ask first, and nearly always only this. How far behind are we?</p>
${c(`kafka-consumer-groups.sh \\
  --bootstrap-server $B \\
  --describe --group billing

PARTITION CURRENT-OFFSET LOG-END LAG
0         812044         812051  7
1         809932         811008  1076
2         640118         811590  171472`)}
<p>0 is fine, 1 has a little to do, and 2 is stuck. If all of them were behind, the program would be too slow. If it’s one, it’s one bad message, or one key that has far too much.</p>
<p>For things that mustn’t be lost, four settings belong together. They’re in different places, and if one’s missing, the others don’t help:</p>
${c(`# the topic: three copies,
# and at least two must have it
replication.factor=3
min.insync.replicas=2

# whoever writes
acks=all
enable.idempotence=true

# whoever reads: save the bookmark
# yourself, after the work
enable.auto.commit=false`)}
<p>“All” means all those that are keeping up at the moment. If two of the three have fallen behind, that’s one. So without the second line, “all” can be one single machine. With it, writing stops before that happens, and you’d better have an alarm on it.</p>
<p>Not every topic has to forget after a week. With <code>cleanup.policy=compact</code> it keeps the last value for each key for ever. That’s how you’d send out addresses or prices, so that a new program can read its way in from the beginning.</p>
<p>And in Spark or a warehouse, if a query’s slow, look at its plan. <code>Exchange</code> is the shuffle. Then look at the tasks of that stage. If the longest takes fifty times as long as the one in the middle, one key has too much.</p>`,
ticket: { title: 'Yesterday’s revenue keeps changing', from: 'From the head of finance, Tuesday', text: '“On Monday morning the dashboard said 84,200 dollars for Sunday. On Monday evening it said 86,900. And this morning 87,050. Which one’s true? I’ve already sent the first one to the board.” The stream counts orders by day. The app sends an order when the phone’s online again. Nobody’s ever said when a day is finished.',
 done: ['Finance knows from when on they can rely on a number, and it’s written next to it.', 'You know how many orders come how late, measured over the last month.', 'The final number agrees with the accounts, and a check runs each day.'],
 answer: `<p><b>All three are true.</b> Each was everything that was known at that moment. What’s wrong is that the dashboard doesn’t say so.</p><p><b>Measure first.</b> Over the last month, for each order: when it happened, and when it arrived. Say that 96 percent come within an hour, 99.9 within two days, and the last ones within nine. Now you’ve got something that you can talk about.</p><p><b>Then agree with finance.</b> A suggestion: until two in the morning, the number’s called “so far”. Then it’s “preliminary”. And after three days it’s “final”. Whatever comes later isn’t added to that day any more. It’s booked as a correction on the day when it arrives. That’s how accountants do it with everything else, so nobody has to learn anything.</p><p><b>In the program.</b> Windows by the time at which the order happened. A first result when the watermark passes, corrections up to three days, and the old value along with each new one. Orders that are later than that go into a list of their own, and there’s an alarm if it grows.</p><p><b>The check.</b> Each morning, the sum of the day that’s just become final, against the orders in the database. If they differ, somebody hears about it before finance does.</p><p><b>And today.</b> Write to the head of finance yourself: which number to use, why it moved, and from when on it can’t move any more.</p>` }
});

AW('Z3', {
words: [
 ['System design interview', 1, '45 minutes and a whiteboard. They want to see how you think and not whether you know the answer.'],
 ['Functional and non-functional requirements', 1, 'What it should do, and how quickly, how safely and for how many.'],
 ['Back-of-the-envelope estimate', 1, 'Rough numbers, to one digit, that decide something.'],
 ['Snowflake ID, UUID', 2, 'A number that’s sorted by time and needs no central counter, or one that’s only random.'],
 ['WebSocket, long polling, SSE', 3, 'Ways for the server to reach the browser without being asked.'],
 ['Presence', 3, 'Who’s online, and on which server.'],
 ['Cursor, sequence number', 4, 'How far a device has got.'],
 ['Fan-out on write, on read', 5, 'Putting it into every inbox, or collecting it when somebody looks.'],
 ['Waiting room, admission control', 7, 'Only as many come in as can be served.'],
 ['Hold, reservation with expiry', 8, 'It’s yours for ten minutes.'],
 ['Geohash, H3, geospatial index', 9, 'The map cut into squares or hexagons, each with a name.'],
 ['State machine', 10, 'Fixed stations, and fixed ways between them.'],
 ['Multipart upload, presigned URL', 11, 'Sending in pieces, and a signed address that lets somebody do it without your server.'],
 ['Transcoding, HLS, adaptive bitrate', 12, 'Several versions of a film, and lists of short pieces, so that the player can switch.'],
 ['Double-entry ledger', 13, 'Money’s only ever moved, in lines that add up to zero.'],
 ['Reconciliation', 13, 'Laying your book next to the bank’s, and looking for differences.'],
 ['Autocomplete, trie, precomputation', 14, 'Having the answers ready before anybody asks.'],
 ['Trade-off', 15, 'What you get and what you give up. Every decision in a design should have that sentence.']],
real: `<p>At work nobody draws for 45 minutes. You write two or three pages, and five people read them and write remarks beside them. It’s called a design doc, or an RFC. This is a form that does well nearly everywhere:</p>
${c(`Title, author, date, who decides
1. Problem        what hurts, for whom,
                  with a number
2. Goals          how we'll know it worked
   Not goals      what we leave alone
3. Proposal       one drawing, one page
4. Numbers        load, size, cost
5. What can fail  and what people see then
6. Other ways     at least two, and why not
7. The way there  steps, each one can
                  be undone
8. Open questions`)}
<p>The sixth point is the one that’s read first by those who decide. If there’s nothing there, they’ll ask you about it, and then you’ll be standing there.</p>
<p>And write the fifth one before the third one’s finished. It changes the third one.</p>
<p>Two pieces that you’ll use in many designs. A safe way to repeat a payment:</p>
${c(`curl https://api.stripe.com/v1/payment_intents \\
  -u "$KEY:" \\
  -H "Idempotency-Key: order-91" \\
  -d amount=1750 -d currency=usd`)}
<p>If the line breaks, send the very same thing again, with the same key, and you’ll get the first answer. With other amounts and the same key you’ll get an error, and that’s good. But the keys are forgotten after a day or so. So keep your own note of what you’ve paid.</p>
<p>And large files past your server, in pieces:</p>
${c(`s3.create_multipart_upload(...)
# for each part, a signed address
s3.generate_presigned_url('upload_part',
  Params={..., 'PartNumber': n},
  ExpiresIn=3600)
# the phone sends the parts itself
s3.complete_multipart_upload(...)`)}
<p>Whatever’s begun and never finished stays there and costs money, for ever, and you don’t see it in the list of files. So put in a rule that throws unfinished ones away after a few days: <code>AbortIncompleteMultipartUpload</code>.</p>`,
ticket: { title: 'Move the messages to another database', from: 'From your manager, at the start of the quarter', text: '“Our messages are in one MongoDB. The index doesn’t fit into memory any more, and the slow queries are getting slower. There are 900 million messages, 3,000 new ones a second at the peak, and nobody may notice the move. Please write a design doc.” Most people read the last fifty messages of a conversation.',
 done: ['Two to three pages that somebody who doesn’t know the system can follow.', 'At least two other ways, with honest reasons.', 'A plan for the move in which each step can be undone, and a check that nothing’s missing.'],
 answer: `<p><b>Problem and goal, in numbers.</b> “95 in 100 reads took 40 milliseconds in spring, and today it’s 310.” And the goal: under 80, with five times the data. Not a goal: search.</p><p><b>The proposal follows from the question that’s asked most.</b> “The last fifty of one conversation.” So they’re stored by conversation, sorted by a number that grows with time. And one conversation can grow for ever, so the key is the conversation and a period, for instance ten days. Discord did exactly that, and wrote down why, and a doc may quote it.</p><p><b>What can fail.</b> One huge conversation that everybody reads at once. So a service in front that asks only once if a hundred people want the same thing. And mass deletions, which leave marks behind that have to be read over.</p><p><b>Other ways.</b> A larger machine: cheap, done in a week, lasts about a year, and maybe that’s the right answer. Say so. Sharding MongoDB: no new system, but the same key has to be chosen. PostgreSQL with partitions: known to the team, and up to what size?</p><p><b>The way there.</b> One: write to both, and read from the old one. To go back, switch off the second write. Two: copy the old ones, with a bookmark so that it can be interrupted. Three: for one percent of the reads, ask both and compare. Every difference is looked at. Four: read from the new one, first for one percent, then for everybody, and keep writing to both. Five: after a month, stop writing to the old one. Only this last step can’t be undone, and that’s what it says there.</p><p><b>Open questions.</b> Who runs the new one at night? Be honest. It’s often the question that decides it.</p>` }
});
}
