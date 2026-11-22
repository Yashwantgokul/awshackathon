# EduCloud: next steps

## Done

- **Nila, the learning companion.** Every lesson section is a conversation: the student's own avatar asks the question ("What is a folder used for?") and Nila answers. Her line types out while her mouth moves; she blinks, bobs and changes mood (happy, thinking, wow, cheer, sad). She also reacts to quiz answers and results, and greets students in the shop.
  - She is drawn with the same avatar engine as students, so talking is just a swap between mouth shapes. No video or 3D.
  - Each section's question lives in `src/data/companion.ts`.
- **Daily quests.** Three goals a day (finish 2 lessons, earn 80 XP, pass a lab or quiz). Each pays coins when claimed, plus a quest chest for clearing all three.
- **Coin shop.** Sells a streak freeze, Double XP (doubles the next lesson's XP) and a gold avatar frame.
- **Badges, ranks and game art.** Five ranks, chapter and golden course badges, 13 achievements, a learning heatmap and the avatar builder.

## Companion: what's next

- **Voice:** Nila reads her lines aloud in English and Tamil (expo-speech), with her mouth synced to the audio.
- **More reactions:** she cheers when a lab task passes, gives a hint after two wrong terminal commands, and celebrates on the reward screen.
- **Check-in questions:** a quick "Which one is a folder?" tap-to-answer inside reading sections, so lessons feel interactive between screens.
- **Outfits:** sell outfits for Nila in the shop, a cosmetic coin sink.

## More game loops

- **Real day rollover:** quests and the streak reset at midnight, and a streak freeze is used up automatically on a missed day (this needs persistent storage).
- **Leagues:** weekly XP leagues per class or school (Bronze to Diamond), with promotion and demotion.
- **Cheat sheets:** unlock a command reference card after each course.
- **Friend quests:** pair two students on a shared goal.
- **Seasonal events:** limited-time badges, e.g. "Cyber Safety Week".

## Big idea: a gamified system design lab (premium)

Coding already has many gamified platforms. Core computer science (system design, ops, DSA, databases) does not. Most system design learning is still diagrams and quizzes, so students memorise answers instead of seeing consequences.

**The idea:** students make real design decisions, the platform builds and load-tests them in the cloud, and students learn from the measured results.

### How a run works

1. **Scenario:** a brief with traffic and a budget, e.g. "URL shortener: 2,000 requests/s, 95% reads, p95 under 150 ms, ₹X per hour."
2. **Design:** the student picks components from a palette: load balancer, app instance count, database (Postgres, DynamoDB), indexes, cache (Redis), queue, CDN, read replica.
3. **Deploy:** the platform turns the design into templated infrastructure (CDK/Terraform modules) and brings it up in an isolated sandbox account.
4. **Load test:** a k6 script for the scenario ramps traffic and records p50/p95/p99 latency, throughput, error rate, CPU, DB load and estimated cost.
5. **Score and explain:** the run is compared with the target, and each decision is linked to its effect ("Adding the index on `short_code` cut p95 from 840 ms to 38 ms"). Students earn XP and badges for meeting the target under budget.
6. **Iterate:** change one decision, run again and compare runs side by side. Learning comes from the difference.

### MVP scope

- Three scenarios: URL shortener (indexes and caching), news feed (read replicas and caching), order queue (async processing).
- Fixed, pre-built component modules; no free-form infrastructure.
- Results page: latency chart, cost per hour, decision-by-decision explanation, and a "what would a senior engineer change?" hint.

### Architecture sketch

- **Orchestrator:** Step Functions or SQS workers that deploy, run k6, collect metrics and tear down.
- **Sandboxes:** short-lived accounts or VPCs with hard limits, no internet egress except the load generator, and automatic teardown after N minutes.
- **Load generator:** k6 in a Fargate task; results go to S3 and summaries to DynamoDB.
- **Speed:** pre-warmed pools of common setups, plus cached results for designs other students have already run.

### Business model

- Every run has a real cloud cost, so this is the **premium tier**. Free students get a few runs a month or replay cached results; premium students and colleges get more runs, custom scenarios and instructor dashboards.
- B2B angle: colleges and bootcamps buy seats for system design courses.

### Risks

- Cost blowouts: hard quotas, instance size caps and budget alarms.
- Abuse: sandboxes can't reach the internet, and run time is capped.
- Slow feedback: pre-warming, small instance sizes and short ramp profiles.
- Fair scoring: fixed seeds and repeated runs to smooth out noise.

## Platform work

- **Backend on AWS:**
  - API Gateway and Lambda for courses, progress, quests and the shop.
  - DynamoDB, with tables for user progress, inventory and activity.
  - Cognito for sign-in (phone number or school code).
- **Virtual lab for real:**
  - EC2 or Fargate containers per session running a real Linux shell over WebSocket.
  - The task checker runs inside the container.
  - Sessions are torn down when idle.
- **Persistence and offline:**
  - Cache progress on the device and sync when back online.
  - Lessons downloadable for low-connectivity areas.
- **Builds:** EAS development builds, then TestFlight and Play internal testing; OTA updates with `eas update`.
- **Localisation:** full Tamil content, then Hindi; right now only the UI chrome is translated.
- **Analytics:** lesson drop-off, quest completion and time to first lab, to tune difficulty and rewards.
- **Teacher view:** class progress, assigning courses and seeing who is stuck.
