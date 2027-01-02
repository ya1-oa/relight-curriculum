// At work: The cloud, part 4. Written from the sources named in READING_AUDIT.md, section 7, each read to its last line (CP-0062).
{
const c = t => `<pre>\n${t.trim()}\n</pre>`;
AW('W7', {
words: [
 ['Observability', 1, 'How well you can tell from outside what’s going on inside.'],
 ['Metrics, traces, logs', 1, 'Numbers over time, the way of one request, and single events.'],
 ['p50, p95, p99', 2, 'The value that 50, 95 or 99 in a hundred stay below.'],
 ['Histogram, bucket', 3, 'Counts in drawers with fixed edges, or with edges that the tool chooses.'],
 ['Aggregation', 4, 'Putting the values of many servers together. It works with buckets and not with percentiles.'],
 ['Tail latency, fan-out', 5, 'The slow few, and how they become normal when one request needs many services.'],
 ['Counter, gauge', 6, 'A number that only goes up, and one that goes up and down.'],
 ['Scrape, rate', 6, 'Fetching the numbers every few seconds, and how much was added per second.'],
 ['Cardinality', 7, 'How many combinations of labels there are. Each one is a series that has to be kept.'],
 ['Golden signals', 8, 'Latency, traffic, errors, saturation.'],
 ['Distributed tracing, span', 9, 'One request through all services, and one piece of it.'],
 ['Context propagation, traceparent', 9, 'Passing the id of the trace along, in a header or in a message.'],
 ['Head and tail sampling', 10, 'Deciding at the beginning or at the end which traces are kept.'],
 ['Structured logging', 11, 'Each line is data with named fields.'],
 ['PII', 11, 'Personal data. It doesn’t belong in logs.'],
 ['Symptom-based alerting', 12, 'Wake somebody for what users feel, and not for a busy processor.'],
 ['Synthetic monitoring, black-box probe', 12, 'A robot that uses your site from outside.'],
 ['OpenTelemetry, OTel', 12, 'A common way to produce traces, metrics and logs, whatever tool stores them.'],
 ['CloudWatch, Datadog, Grafana, Prometheus', 12, 'Places where all this is stored and drawn. Prometheus stores numbers, and Grafana draws them.']],
real: `<p>These are the three queries behind nearly every dashboard, in PromQL, the language of Prometheus. Requests a second, the share of errors, and the p99:</p>
${c(`sum(rate(http_requests_total[5m]))

sum(rate(http_requests_total
  {status=~"5.."}[5m]))
/ sum(rate(http_requests_total[5m]))

histogram_quantile(0.99, sum by (le) (
  rate(http_request_duration_seconds_bucket
  [5m])))`)}
<p>Look at the order. First <code>rate</code>, then <code>sum</code>, and the percentile last. And if you see <code>avg(…{quantile="0.95"})</code> in somebody’s dashboard, you may say something.</p>
<p>The names have rules as well. The unit’s in the name, and it’s always the basic one, so seconds and not milliseconds. A counter ends in <code>_total</code>.</p>
<p>And this is the alert that Google’s people recommend for a promise of 99.9 percent in 30 days. It rings when the errors use up the budget 14.4 times too fast, over the last hour <i>and</i> still in the last five minutes:</p>
${c(`- alert: ErrorBudgetBurn
  expr: |
    job:errors:ratio_rate1h > 14.4 * 0.001
    and
    job:errors:ratio_rate5m > 14.4 * 0.001
  labels: {severity: page}`)}
<p>An hour of that has cost 2 percent of the month. The short window makes it stop ringing five minutes after it’s over. Beside it there’s a second one for 6 hours and 30 minutes, at 6 times, and a third for 3 days and 6 hours, at 1 times, and that one only writes a ticket.</p>
<p>It doesn’t work for a service with ten requests an hour. There one single error’s already a thousand times too fast. Then let a robot make requests, or look at several small services together, or promise less.</p>
<p>For traces in Python, you begin without changing a line of your own:</p>
${c(`pip install opentelemetry-distro \\
  opentelemetry-exporter-otlp
opentelemetry-bootstrap -a install
OTEL_SERVICE_NAME=shop \\
  opentelemetry-instrument python app.py`)}`,
ticket: { title: 'Four hundred alarms a week', from: 'From your manager, Monday', text: '“The people on call are worn out. Last week there were 412 alarms. On Thursday checkout was broken for 50 minutes, and a customer told us.” The list: CPU over 80 percent (230 times), one pod restarted (96), one failed request (71), disk over 70 percent (15). The shop has two million requests a day.',
 done: ['You know from the old data how often your new alarms would’ve rung last week, and that they’d have rung on Thursday.', 'Each alarm that wakes somebody has a page that says what to do.', 'What you took away is still visible somewhere.'],
 answer: `<p><b>Begin with Thursday, and not with the list.</b> Why didn’t anything ring? There was no alarm for what the customer felt. So agree with the product people on a promise, for instance that 99.9 percent of the checkouts work within 2 seconds, over 30 days.</p><p><b>Then the alarms from that promise.</b> Two that wake somebody, at 14.4 and at 6 times the speed, each with a long and a short window. One that writes a ticket. At two million requests a day there’s enough traffic for that. For checkout alone, look at how many there are at night. If there are only a few an hour, a robot has to buy something now and then.</p><p><b>Now the old ones.</b> A busy processor isn’t a reason to wake anybody. It goes onto the dashboard. One pod restarting, neither. That’s what Kubernetes is for. Twenty an hour would be a ticket. One failed request is part of the promise. And the disk? That one will really stop everything when it’s full, and nobody can wait for the symptom. But ask, “will it be full within four days?”, and make a ticket of it.</p><p><b>Prove it before you switch over.</b> Run the new rules over last week’s data. How many would’ve rung? And on Thursday, after how many minutes? Write those numbers into the pull request. Then let both sets run side by side for a week, the old ones silently, and delete them.</p>` }
});

AW('W9', {
words: [
 ['Data transfer, egress', 1, 'Bytes that move. Out to the internet is what costs the most.'],
 ['On-demand', 9, 'The full price, by the hour or second, without promising anything.'],
 ['NAT gateway', 4, 'The door from a private network to the outside. Paid by the hour and by the gigabyte.'],
 ['Gateway endpoint, VPC endpoint', 4, 'A direct way to S3 or DynamoDB, past the NAT gateway. Free for those two.'],
 ['Cross-AZ traffic', 5, 'Traffic between zones, paid in both directions.'],
 ['Break-even', 7, 'The load at which two solutions cost the same.'],
 ['Utilization, right-sizing', 8, 'How much is really used, and choosing the size to fit.'],
 ['Savings Plans, reserved instances', 9, 'Cheaper in return for a promise of one or three years. It can’t be changed afterward.'],
 ['Spot', 9, 'Spare machines, cheap, taken back with two minutes’ warning.'],
 ['Lifecycle policy', 10, 'A rule that moves old files to cheaper storage or deletes them.'],
 ['Orphaned resources', 10, 'Disks, snapshots and addresses that nobody uses any more.'],
 ['Unit economics, cost per order', 11, 'The bill divided by what the business counts.'],
 ['Cost allocation tags', 11, 'Labels that say which team and which service something belongs to.'],
 ['Showback, chargeback', 11, 'Telling each team what it costs, or really taking it from their budget.'],
 ['FinOps', 12, 'The people and habits that look after all of this.'],
 ['Budget alert', 12, 'A message when the bill reaches an amount. It comes hours late.']],
real: `<p>The bill, by service, for the last month. It’s the first thing that you run when somebody asks:</p>
${c(`aws ce get-cost-and-usage \\
  --time-period \\
    Start=2026-12-01,End=2027-01-01 \\
  --granularity MONTHLY \\
  --metrics UnblendedCost \\
  --group-by Type=DIMENSION,Key=SERVICE`)}
<p>Then again with <code>Key=USAGE_TYPE</code>, and now you see what’s behind it. Three names to remember: <code>NatGateway-Bytes</code> is what goes through the door. <code>DataTransfer-Regional-Bytes</code> is what crosses between zones, and there are two lines for each transfer, one for each side. <code>DataTransfer-Out-Bytes</code> is what goes to the internet.</p>
<p>The free shortcut to S3, in Terraform:</p>
${c(`resource "aws_vpc_endpoint" "s3" {
  vpc_id            = aws_vpc.main.id
  service_name      =
    "com.amazonaws.us-west-2.s3"
  vpc_endpoint_type = "Gateway"
  route_table_ids   =
    aws_route_table.private[*].id
}`)}
<p>It only works for the route tables that you name. If you forget one, its subnets go on paying, and nobody gets an error. And it’s only for S3 in the same Region.</p>
<p>Two traps with the cheap shelves. Files below 128 KB aren’t moved by default, because moving each one costs a request, and that’s more than you’d save. And what’s put into the deep archive has to stay for 180 days, or you pay for the rest of them anyway.</p>
<p>And about promising: first the kind that covers everything that computes, servers as well as Fargate and Lambda. It’s up to 66 percent off. The one that’s bound to a certain type of machine in a certain Region gives up to 72. The six percent are seldom worth what you can’t change any more.</p>`,
ticket: { title: 'The bill has gone from $6,100 to $9,800', from: 'From finance, the 3rd of the month', text: '“Please explain, and tell us what it’ll be next month.” You group by usage type and compare the two months. Containers: 2,300, before 2,200. Database: 1,900, before 1,900. Logs: 1,350, before 400. NatGateway-Bytes: 2,050, before 250. All the rest: 2,200, before 1,350, and you find that the traffic to the internet is behind that. Orders have gone from 410,000 to 620,000.',
 done: ['Finance gets an answer of five sentences that they can pass on.', 'The two largest causes are gone within a week, and you’ve said what that saves.', 'Next time you’ll know after two days.'],
 answer: `<p><b>First divide.</b> 6,100 by 410,000 is 1.49 cents an order. 9,800 by 620,000 is 1.58. So it’s hardly become more expensive for each order, and most of it is growth. That’s the first sentence, and it takes the heat out of it.</p><p><b>Then what isn’t growth.</b> With half as many orders again, 250 for the gateway should’ve become about 380, and 400 for the logs about 600. So the gateway’s about 1,670 too high, and the logs are 750 too high. Those two are what you look for. Together they’re a good quarter of the bill.</p><p><b>The gateway.</b> 1,800 dollars more at 4.5 cents is 40,000 GB. What was released last month that fetches so much? Look in the network’s flow logs for who’s talking to whom. If it’s S3, put in the gateway endpoint, in all the private route tables. That line’s gone the same day.</p><p><b>The logs.</b> Look for the largest log group. Somebody’s often left the debug level on. Set it back, and give each group an end, 30 days for instance.</p><p><b>The five sentences.</b> “The bill rose by 61 percent, and orders by 51 percent. An order costs 1.58 cents in computing, before it was 1.49. About 2,400 dollars come from two mistakes of ours, which will be repaired by Friday. Next month we expect about 7,400 dollars at the same number of orders. From now on, a daily alarm tells us when the cost per order jumps.”</p>` }
});
}
