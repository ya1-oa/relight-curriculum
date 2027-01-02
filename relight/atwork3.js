// At work: The cloud, part 3. Written from the sources named in READING_AUDIT.md, section 7, each read to its last line (CP-0062).
{
const c = t => `<pre>\n${t.trim()}\n</pre>`;
AW('W6', {
words: [
 ['Desired state, reconciliation', 1, 'You write how it ought to be, and somebody keeps making it so.'],
 ['Controller, control loop', 1, 'The one who walks past, looks, and repairs the difference.'],
 ['Level-triggered, edge-triggered', 2, 'Reacting to how it is, or to the moment at which it changed.'],
 ['Pod', 3, 'One or more containers that share an address and live and die together.'],
 ['Sidecar', 3, 'A helper container in the same pod, for instance for logs.'],
 ['Label, selector', 3, 'Stickers on things, and the search for things with certain stickers.'],
 ['Scheduler, node', 4, 'The one who chooses a computer for each pod, and the computer.'],
 ['Requests, limits', 5, 'What’s reserved for a container, and what it can’t go beyond.'],
 ['OOMKilled, exit code 137', 5, 'It used more memory than its limit, and the kernel stopped it.'],
 ['HPA', 5, 'Changes the number of pods so that a metric stays at its target.'],
 ['Deployment, ReplicaSet', 6, 'The first looks after versions, and the second after the number of pods.'],
 ['Kubelet', 6, 'The one on each node that starts the containers.'],
 ['Rolling update, maxSurge, maxUnavailable', 7, 'New pods in, old pods out, and by how many it may differ on the way.'],
 ['Liveness, readiness, startup probe', 8, 'Restart it? Send it traffic? Has it got up yet?'],
 ['Service, EndpointSlice', 9, 'A name that stays, and the list of ready pods behind it.'],
 ['Ingress, Gateway', 9, 'The door for HTTP from outside.'],
 ['Graceful shutdown, grace period', 10, 'Finish what’s open after SIGTERM. After 30 seconds comes SIGKILL.'],
 ['Control plane, etcd', 11, 'The API server, the scheduler, the controllers, and the database for the notes.'],
 ['StatefulSet', 12, 'Pods with fixed names and their own disks.'],
 ['Operator, CRD', 13, 'Your own kind of object, and a controller for it.'],
 ['EKS, ECS, Fargate', 13, 'Kubernetes run by AWS, AWS’s own simpler tool, and containers without servers of your own.']],
real: `<p>A file that you could defend in a review. The comments say why each line’s there:</p>
${c(`apiVersion: apps/v1
kind: Deployment
metadata: {name: shop}
spec:
  # no replicas: the HPA decides
  selector: {matchLabels: {app: shop}}
  strategy:
    rollingUpdate:
      maxSurge: 1
      maxUnavailable: 0
  template:
    metadata: {labels: {app: shop}}
    spec:
      terminationGracePeriodSeconds: 45
      containers:
      - name: shop
        image: registry/shop:8f3a2c
        resources:
          requests: {cpu: 250m,
                     memory: 512Mi}
          limits:   {memory: 512Mi}
        startupProbe:   # up to 5 minutes
          httpGet: {path: /healthz,
                    port: 8080}
          failureThreshold: 30
        livenessProbe:  # only this process
          httpGet: {path: /healthz,
                    port: 8080}
        readinessProbe:
          httpGet: {path: /readyz,
                    port: 8080}
          periodSeconds: 5
        lifecycle:      # let the list catch up
          preStop:
            exec: {command: [sleep, '5']}`)}
<p>There’s no limit for the processor in it, and that’s a decision and not an oversight. With one, a container’s slowed down even if the computer has nothing else to do. If strangers share the cluster, set one. And be careful when you take <code>replicas</code> out of a Deployment that’s already running. If it’s applied in the ordinary way, the number falls to 1 for a moment. The manual for the autoscaler says how to avoid that.</p>
<p>When something’s wrong, it’s these, and nearly always in this order:</p>
${c(`kubectl get pods
kubectl describe pod shop-7d9f-x2k
kubectl logs shop-7d9f-x2k --previous
kubectl get endpointslices \\
  -l kubernetes.io/service-name=shop
kubectl rollout status deploy/shop
kubectl rollout undo deploy/shop`)}
<table class="tb"><tr><th>You see</th><th>Look at</th></tr>
<tr><td>Pending</td><td>the events in <code>describe</code>. Too little room, or a taint on the nodes</td></tr>
<tr><td>ImagePullBackOff</td><td>the name of the image, and the right to fetch it</td></tr>
<tr><td>CrashLoopBackOff</td><td>the logs of the one before, with <code>--previous</code>. It waits 10, 20, 40 seconds, and at most 5 minutes</td></tr>
<tr><td>OOMKilled</td><td>the limit, and then whether the program leaks</td></tr>
<tr><td>Running, and no traffic</td><td>the EndpointSlices: the label, the readiness, the port</td></tr></table>
<p>And a rollout that’s stuck isn’t rolled back by itself. After ten minutes it’s only marked as failed. In a pipeline, <code>rollout status</code> then ends with an error, and your script has to do the <code>undo</code>.</p>`,
ticket: { title: 'All forty pods restart together', from: 'From the night shift, 03:12', text: '“The database was slow for two minutes. Since then, all pods of <code>shop</code> restart again and again, and the database is at 100 percent. The site’s down.” In the file, liveness and readiness both ask for <code>/health</code>. That page runs <code>SELECT 1</code> on the database, and it has one second for it.',
 done: ['The site’s up again, and you’ve written down in which order you did things.', 'The database can be away for five minutes, and no pod is restarted.', 'A test with the database switched off proves it.'],
 answer: `<p><b>What’s happening.</b> The database was slow, so <code>/health</code> took longer than a second. After three failures the kubelet restarted the containers, all forty in the same half minute. Each one opens its connections again and fills its cache, and that’s what’s keeping the database at 100 percent. So the check fails again. The first cause was gone long ago.</p><p><b>First stop the circle.</b> Take the liveness probe out of the Deployment, so that nothing’s restarted any more. That change is a rollout of its own, so go gently: bring the number of pods down first, to what the database can stand, and then up again step by step. Write into the incident channel what you’re doing.</p><p><b>Then the repair.</b> <code>/healthz</code> only says that the process answers. It doesn’t touch the database. <code>/readyz</code> may ask about the database, but think about what you want: if it’s gone, all forty are taken off the list at once, and visitors get an error from the door and not from you. If your shop can show something without the database, leave it out of there as well. And the program should wait longer after each failed attempt to connect, by a random amount.</p><p><b>And the test.</b> In the test cluster, block the way to the database for five minutes. Count the restarts. It has to be zero.</p>` }
});
}
