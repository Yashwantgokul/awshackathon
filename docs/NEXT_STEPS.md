# EduCloud: next steps

Ideas we agreed are worth doing next, roughly in priority order.

## 1. A learning companion

Lessons work, but the reading screens ("Why structure matters" and similar) feel plain next to the rewards and achievement screens. One character should stay with the student through every lesson.

- **Who:** the student's own avatar or one fixed mascot, a flat 2D character drawn in the same style as the profile avatars. No 3D.
- **Where:**
  - It sits at the bottom or side of each lesson step in a speech bubble: "Hey, I'll show you how folders work", "Try this one yourself", "Nice, that's the tricky part done."
  - It reacts in quizzes (cheers on a right answer, gives a hint on a wrong one) and in the lab ("Type `mkdir` and press Run").
  - It reappears on the reward screen.
- **Moods:** about 4–6 poses (happy, thinking, pointing, cheering, curious). Swapping images is enough; no animation rig is needed.
- **Data:** each lesson step gets an optional `companion: { mood, line }` field. Steps without one fall back to a generic line.
- **Later:** the companion can be voiced in Tamil and English, and can drive daily quest prompts.

## 2. More game loops

- **Daily quests:** three small goals a day ("finish 1 lab", "earn 50 XP") that pay out coins.
- **Coin shop:** spend coins on avatar items, profile banners or a streak freeze.
- **Streak freeze and calendar:** save one missed day, with a week view of lit flames.
- **Cheat sheets:** unlock a command reference card after each course (for example, Linux commands).
- **Leaderboard:** weekly XP ranking for a class or school.
- **More stickers:** extend the sticker set across empty states and celebrations.

## 3. Big idea: a gamified system design lab (premium)

Coding already has many gamified platforms. Core computer science (system design, ops, DSA, databases) does not. Most "system design" learning is still quizzes and diagrams.

**The idea:** students make real design decisions, and the platform builds and load-tests them so they see the consequences in real metrics.

- **Example:** a student picks a database and chooses whether to add an index. The platform deploys that setup in the cloud, runs a **k6** load test against it, and shows real p50/p95 latency, throughput, error rate and cost.
- They can then change one decision (add the index, add a cache, switch SQL to NoSQL, add a replica, add a queue) and compare runs side by side. Each decision is scored against its measured impact.
- **Why it's strong:** students learn from evidence, not memorised answers. Nothing else in the market does this well, and it maps directly onto our AWS virtual-lab backend.
- **Possible shape:**
  - **Scenario:** a brief such as "URL shortener, 2k req/s, read-heavy", with a budget.
  - **Builder:** pick components from a palette (load balancer, app tier, DB type, index, cache, queue, CDN).
  - **Provisioning:** templated infrastructure (ECS/EC2 plus RDS/DynamoDB/ElastiCache) brought up per attempt, then torn down automatically.
  - **Evaluation:** k6 scripts per scenario, with results stored and charted.
  - **Feedback:** compares each decision with the measured impact, gives XP and badges for hitting the SLO under budget, and runs a leaderboard by cost-efficiency.
- **Business model:** cloud cost per run is real, so this is the premium tier. Free users get a set number of runs a month, or run against cached results of common designs.
- **Risks to plan for:**
  - Cost control: hard timeouts, small instance sizes and run quotas.
  - Abuse: sandboxed accounts with no outbound traffic except the test.
  - Provisioning time: pre-warmed pools.

## 4. Platform work

- Real AWS backend: Lambda, API Gateway, DynamoDB, and EC2/Docker workspaces for the virtual lab.
- Persistent progress (local storage now, the backend later).
- Test on the iOS Simulator and real Android phones, then ship a development build with EAS.
