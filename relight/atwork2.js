// At work: The cloud, part 2. Written from the sources named in READING_AUDIT.md, section 7, each read to its last line (CP-0062).
{
const c = t => `<pre>\n${t.trim()}\n</pre>`;
AW('W3', {
words: [
 ['Partition key, hash key', 2, 'The part of the key that’s hashed and decides where an item is stored. You have to know it exactly.'],
 ['Sort key, range key', 2, 'The second part. Items with the same partition key are stored in its order, so you can ask for a range or a prefix.'],
 ['Access patterns', 3, 'The list of questions that the program will ask, with how often. The design starts there.'],
 ['Single-table design', 4, 'Different kinds of items in one table, so that what’s read together lies together.'],
 ['Item collection', 4, 'All items with the same partition key.'],
 ['Scan', 1, 'Reading the whole table. You pay for everything that’s read, and not for what’s left after filtering.'],
 ['GSI, global secondary index', 5, 'A copy of the table, kept by DynamoDB, under another key. Always a moment behind.'],
 ['Sparse index', 5, 'An index that only contains the items that have a certain field.'],
 ['Projection', 5, 'Which fields are copied into the index. Fewer fields, cheaper writes.'],
 ['Strongly and eventually consistent read', 6, 'From the leader, or from any copy for half the price. The second is the default.'],
 ['RCU, WCU', 7, 'Read and write capacity units. 4 KB read from the leader, or 1 KB written, each rounded up.'],
 ['On-demand, provisioned', 9, 'Pay for each request, or order a number of units per second in advance.'],
 ['Hot partition, hot key', 8, 'One key gets so much traffic that its partition reaches its limit while the rest of the table is idle.'],
 ['Write sharding', 8, 'Spreading one busy key over several with a suffix.'],
 ['Throttling', 8, 'Requests are refused because a limit’s been reached. The client should wait and try again.'],
 ['Conditional write, optimistic locking', 10, 'Write only if a condition holds, for instance that the version is still the one you’ve read.'],
 ['DynamoDB Streams, change data capture', 12, 'A list of all changes, kept for 24 hours, that other programs can read.']],
real: `<p>These are the three calls that you’ll write most. First, the ten newest orders of one customer, one request and no scan:</p>
${c(`aws dynamodb query --table-name shop \\
  --key-condition-expression \\
    'pk = :c AND begins_with(sk, :o)' \\
  --expression-attribute-values \\
    '{":c":{"S":"CUSTOMER#7"},
      ":o":{"S":"ORDER#"}}' \\
  --no-scan-index-forward --max-items 10 \\
  --return-consumed-capacity TOTAL`)}
<p>The last line tells you what it cost. Put it into your tests, and you’ll notice when a request becomes expensive. Second, selling a seat only if nobody’s been faster:</p>
${c(`table.update_item(
  Key={'pk': 'SEAT#14C', 'sk': 'INFO'},
  UpdateExpression=
    'SET #o = :ana, version = :new',
  ConditionExpression='version = :old',
  ExpressionAttributeNames={'#o': 'owner'},
  ExpressionAttributeValues={
    ':ana': 'ana', ':old': 4, ':new': 5})`)}
<p>If the condition fails, you get a <code>ConditionalCheckFailedException</code>. That’s an answer and not an accident, so don’t log it as an error, and don’t retry it blindly. It costs a write all the same.</p>
<p>Five things that people find out the hard way:</p>
<ul><li><b>An index can stop the table.</b> In provisioned mode, an index has its own write capacity. If that’s too small, writes to the <i>table</i> are refused. Give it at least as much as the table.</li>
<li><b>You can’t read a field that isn’t in the index.</b> A query on an index never goes and fetches the rest from the table.</li>
<li><b>A transaction isn’t atomic for everybody.</b> The index and the stream get its parts one after another. Whoever reads the stream may see half of it.</li>
<li><b>Versions don’t protect you across Regions.</b> In a global table with the usual settings, the last writer wins, and both of them believed that they’d won.</li>
<li><b>Reading what isn’t there costs as well.</b> So does a filter that throws everything away.</li></ul>`,
ticket: { title: 'Throttled, with capacity to spare', from: 'From the alarm channel, Friday 18:05', text: '“Writes to the table <code>events</code> are being refused. We’ve doubled the capacity twice. It doesn’t help.” The partition key is the date, and the sort key is the time. About 2,600 events a second are written, each of them 600 bytes. Two screens read the table: “all events of the last hour”, and “event number so-and-so”.',
 done: ['No write is refused at 5,000 events a second in a load test.', 'Both screens still work, and you know how many requests each of them makes.', 'The old data can still be found, and nobody had to stop the service.'],
 answer: `<p><b>Why doubling doesn’t help.</b> One event is one write unit, so that’s 2,600 a second, and all of them go to today’s key. One partition takes 1,000. The rest of the table has all the capacity in the world, and nobody’s writing there. DynamoDB can separate the items under one key, but not if they always arrive at the end.</p><p><b>The new key.</b> Date plus a suffix. For 5,000 a second, five would be just enough and leave nothing over, so take ten: <code>2027-01-01#0</code> to <code>#9</code>. And don’t draw the suffix at random. Calculate it from the number of the event, with a hash and modulo ten. Then the screen “event number so-and-so” can calculate it as well, and if it knows the date and the time it’s one request.</p><p>It knows only the number? Then it needs an index with the number as the key. And an index whose key is the date would bring the same hot spot back.</p><p><b>What the other screen pays.</b> “The last hour” is now ten queries at the same time, and your program merges them by time.</p><p><b>Changing over.</b> Write to the new keys from now on. For the dates before the change, read the old key, and for later ones the ten new ones. On the day itself, read both. Nothing has to be moved, and when the old data is no longer needed, you delete the old branch.</p>` }
});

AW('W4', {
words: [
 ['Serverless, FaaS', 1, 'You hand over a function, and the provider finds a computer for it each time.'],
 ['Cold start, warm start', 2, 'A new environment has to be made first, or one from before is used again.'],
 ['Provisioned concurrency', 2, 'Environments that are kept ready. They cost money all the time.'],
 ['Concurrency', 3, 'How many run at this moment: requests a second times seconds per request.'],
 ['Reserved concurrency', 3, 'A share of the account’s limit for one function. It’s a guarantee and a ceiling at once, and it’s free.'],
 ['Execution environment', 4, 'The room that a function runs in. Memory and /tmp stay from one call to the next.'],
 ['Synchronous, asynchronous invocation', 5, 'The caller waits, or the event is put in Lambda’s own queue.'],
 ['On-failure destination', 5, 'Where the record of an event goes that failed for good.'],
 ['Visibility timeout', 6, 'How long a message is hidden after somebody’s taken it.'],
 ['In flight', 6, 'Messages that have been taken and not yet deleted.'],
 ['DLQ, dead-letter queue, redrive', 7, 'A queue for messages that failed too often, and sending them back once the cause is repaired.'],
 ['Poison message', 7, 'One that fails every time.'],
 ['Partial batch response', 7, 'The function reports which messages of a batch failed, and only those come again.'],
 ['At-least-once delivery', 8, 'Every message arrives, and some arrive twice.'],
 ['Idempotency key', 8, 'A name for a piece of work that stays the same when it’s repeated.'],
 ['FIFO queue, message group', 9, 'Order is kept among the messages with the same group id.'],
 ['Fan-out, pub/sub, SNS, EventBridge', 10, 'One message, and everybody who’s subscribed gets a copy.'],
 ['Event-driven architecture', 10, 'Services announce what has happened, and others react to it.'],
 ['Saga, compensation', 11, 'Several local transactions, each with a step that makes up for it.'],
 ['Orchestration, Step Functions', 11, 'One coordinator that knows the steps and keeps the diary.']],
real: `<p>A handler for a queue, the way it ought to look. It reports the failures one by one, and doesn’t throw:</p>
${c(`def handler(event, context):
    failed = []
    for r in event['Records']:
        try:
            work(json.loads(r['body']))
        except Exception:
            log.exception('failed %s',
                          r['messageId'])
            failed.append({'itemIdentifier':
                           r['messageId']})
    return {'batchItemFailures': failed}`)}
<p>And without this, AWS ignores what you return:</p>
${c(`aws lambda update-event-source-mapping \\
  --uuid $ID --function-response-types \\
  ReportBatchItemFailures`)}
<p>If you return an id that doesn’t exist, or misspell the field, the whole batch counts as failed. In a FIFO queue, stop at the first failure and return everything from there on, or you’ll break the order.</p>
<p>Then there are four numbers that have to fit together. AWS recommends these:</p>
<table class="tb"><tr><th>Setting</th><th>Value</th></tr>
<tr><td>Visibility timeout</td><td>at least six times the timeout of the function, plus the batch window</td></tr>
<tr><td>maxReceiveCount</td><td>at least 5, before a message goes to the DLQ</td></tr>
<tr><td>Retention of the DLQ</td><td>longer than that of the queue. In a standard queue the clock goes on from the first day and doesn’t start again</td></tr>
<tr><td>Maximum concurrency</td><td>what the database behind it can stand. Without it, a queue can start up to 1,250 at once</td></tr></table>
<p>There’s a limit on requests as well, ten a second for each unit of concurrency. With the usual 1,000 that’s 10,000 requests a second. A function that takes 20 milliseconds reaches that one first, at a concurrency of 200.</p>
<p>And if a function runs away, because it’s writing into the bucket that starts it, set its reserved concurrency to 0. That stops it at once. Then look for the cause.</p>`,
ticket: { title: 'Some customers got three invoices', from: 'From accounting, Monday 09:15', text: '“On Saturday, 212 customers received the same invoice two or three times.” A Lambda function reads from an SQS queue, ten messages at a time, makes a PDF and sends it by email. Its timeout was raised from 30 to 120 seconds on Friday, because large invoices were being cut off. The queue’s visibility timeout is 60 seconds.',
 done: ['You can say which change caused it, and show it in the logs.', 'Repeating any message sends no second email, and a test proves that.', 'An alarm would have told you on Saturday and not on Monday.'],
 answer: `<p><b>The cause.</b> The function may now run for 120 seconds, and the message is hidden for 60. Everything that takes longer than a minute turns up again while the first one’s still at work. AWS would have refused that setting when the two were connected. It doesn’t check when somebody changes the function afterward. In the logs you’ll find the same <code>messageId</code> with overlapping times, and an <code>ApproximateReceiveCount</code> above 1.</p><p><b>Right now.</b> Raise the visibility timeout to 720 seconds, six times 120. That stops most of it, and it isn’t the repair, because the queue never promises that a message comes only once.</p><p><b>The repair.</b> The key is the number of the invoice. Before sending, claim it with a conditional write: only if it isn’t there, or if the claim’s too old. After sending, mark it as sent. Return failures one by one, so that one bad invoice doesn’t bring back nine good ones. And there’s still a gap between “sent” and “marked”. If the email service accepts a key of its own against duplicates, pass yours on.</p><p><b>The alarm.</b> One on the age of the oldest message, and one on anything at all in the DLQ. And count how often a claim’s refused. On Saturday that would have shot up.</p><p><b>So that it doesn’t come back.</b> Put both timeouts into the same Terraform module, with one calculated from the other.</p>` }
});

AW('W5', {
words: [
 ['Infrastructure as code, IaC', 1, 'Servers, networks and databases are described in files, and a tool makes them so.'],
 ['Declarative, imperative', 2, 'You say what there should be, or you say what to do.'],
 ['Idempotent', 2, 'Running it again changes nothing if everything’s as it should be.'],
 ['Dependency graph, DAG', 3, 'Who has to exist before whom. Terraform reads it from the references.'],
 ['State, remote backend', 4, 'The file that connects names in the code with real things, and the place where a team keeps it.'],
 ['Refresh', 5, 'Looking at what’s really there, before comparing.'],
 ['Plan, apply', 5, 'Show what would change, and then do it.'],
 ['Forces replacement', 6, 'This field can’t be changed on a living thing. It’ll be destroyed and made anew.'],
 ['create_before_destroy', 7, 'The new one’s up before the old one’s gone.'],
 ['Moved block, refactoring', 8, 'Telling Terraform that a thing has a new name in the code.'],
 ['State locking', 9, 'Only one run at a time.'],
 ['Tainted', 10, 'It was only half made, so it’ll be replaced.'],
 ['Drift', 11, 'What’s really there differs from the code.'],
 ['Import', 11, 'Taking something that already exists into the state.'],
 ['Blast radius', 13, 'How much can break if this goes wrong. The reason for several small states.'],
 ['Module', 13, 'A piece of configuration that’s used several times with other values.'],
 ['CDK, CloudFormation', 13, 'AWS’s own tools for the same job.']],
real: `<p>This is the block that decides where the state is kept:</p>
${c(`terraform {
  backend "s3" {
    bucket       = "acme-tf-state"
    key          = "shop/prod.tfstate"
    region       = "us-west-2"
    encrypt      = true
    use_lockfile = true
  }
}`)}
<p>The lock is <b>off</b> unless you write that last line. In older projects you’ll see <code>dynamodb_table</code> there. It does the same, and it’s on its way out. Turn on versioning for the bucket, and a broken state can be fetched back.</p>
<p>The commands, in the order in which a pipeline runs them:</p>
${c(`terraform fmt -check
terraform init -input=false
terraform validate
terraform plan -input=false -out=tfplan
# a person reads it
terraform apply -input=false tfplan`)}
<p>The last one does what was read, and nothing else. Without the file, it would make a new plan. And the file contains your secrets in plain text, even those that are hidden on the screen. So don’t attach it to a pull request. Show the output of <code>terraform show</code>.</p>
<p>The nightly look for drift is one line, and its exit code is the answer: 0 is no changes, 1 is an error, 2 is changes.</p>
${c(`terraform plan -detailed-exitcode \\
  -input=false -lock=false`)}
<p>And <code>-target</code>? It does only a part of the plan. It’s meant for repairing accidents. If a team needs it every day, the state is too big.</p>`,
ticket: { title: 'The plan wants to replace the database', from: 'A pull request, Wednesday 15:20', text: 'A colleague has tidied up the code. “No functional changes”, it says. The pipeline’s comment ends with: <code>Plan: 3 to add, 1 to change, 3 to destroy.</code> Two of the three are called <code>aws_s3_bucket.uploads</code> and <code>aws_sqs_queue.photos</code>. The third is <code>aws_db_instance.main</code>, with <code>-/+</code>, and beside <code>db_name</code> it says “forces replacement”. He asks you for a review before he goes home.',
 done: ['Your review says what would happen to the data, and what has to change.', 'After the changes, the plan says what a pure tidying-up should say.', 'This kind of pull request can’t be merged by accident again.'],
 answer: `<p><b>The review.</b> Don’t approve it. “If we applied this, the production database would be deleted and an empty one would take its place. The bucket and the queue would be made anew as well. The queue would lose what’s waiting in it.” Say it in the first line, and kindly. He did show you the plan.</p><p><b>The bucket and the queue</b> have only been renamed in the code, so a <code>moved</code> block for each of them, and both lines are gone from the plan.</p><p><b>The database.</b> Somebody’s made <code>db_name</code> prettier. That isn’t a name in the code. It’s a property of the real thing, and it can’t be changed afterward. So put the old value back.</p><p><b>And the one change?</b> Look at that as well, and don’t assume that it’s harmless. A tidying-up ends with “No changes”. If the one change is wanted, it belongs in a pull request of its own.</p><p><b>For the next time.</b> <code>prevent_destroy</code> on everything that holds data, and the database’s own deletion protection, because the first one disappears together with the block. And a step in the pipeline that reads the plan as JSON, with <code>terraform show -json tfplan</code>, and fails if a resource of certain types is to be deleted, unless a second person has approved it.</p>` }
});
}
