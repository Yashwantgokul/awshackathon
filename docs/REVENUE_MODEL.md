# Uptime revenue model

Learning and certificates are free for everyone. Uptime earns money from **cloud lab time**, **expert solution videos** and **institutions**: the parts that cost money to run or to make.

All prices are in INR and include 18% GST.

## 1. Plans for students

| | **Free** | **Uptime Pro** |
|---|---|---|
| **Price** | ₹0 | **₹129/month** or **₹999/year** (₹699/year with a student ID) |
| Lessons, quizzes, code editor, DSA Quest, Web Lab | All | All |
| **Live Linux lab** | **30 min/day** | **Unlimited** (fair use, see below) |
| Key Hunt rooms | Starter rooms | All rooms and new seasons |
| RCA Arena | Unlimited play, short written debrief | Adds **all solution videos** |
| System Design Lab | 2 live load tests/month, written debrief | 20 live load tests/month, **all reference design videos** |
| Certificates | Full certificate with a shareable link | Same |
| Coins | Earned only | 500 bonus coins/month and a Pro-only avatar frame |

**Fair use on the unlimited lab**

- 1 lab session at a time, up to 2 hours each, and the user can start a new one right away.
- 10-minute idle timeout.
- Full priority for the first **30 lab-hours a month**. After that, sessions still start, but they wait behind other students when the lab is full (the lab runs up to 29 sessions at once).

## 2. Pay as you go

| Item | Price |
|---|---|
| One solution video (RCA or System Design) | **₹29** |
| Lab top-up, 5 hours (for free users) | **₹49** |
| System Design top-up, 5 load tests | **₹39** |

## 3. Coins, the free path

Coins are earned by learning and are never sold for money.

| Unlock | Coins |
|---|---|
| One solution video (at most 1 a month) | 1,500 |
| 30 more lab minutes today | 500 |
| Streak freeze, XP boost, frames | As in the current shop |

## 4. When solution videos unlock

- **RCA Arena:** only after a **finished ranked attempt** on that incident, checked on the server. Nobody can buy a ranked win.
- **System Design:** after passing, or after 2 failed live checks. The video shows a *reference design* passing the same load test and explains its trade-offs. It is not presented as the one perfect answer.
- Free users always get the short written debrief. Only the video walkthrough is paid.

## 5. Institutions

This is the main source of revenue, and it is what pays for the free tier.

| Plan | Price | Includes |
|---|---|---|
| **Classroom** (up to 60 students) | **₹299 per student per semester** | Pro for every student, teacher dashboard, assigned labs, automatic grading, progress export |
| **Campus** (more than 60 students) | **₹249 per student per semester** | Everything in Classroom, plus a shared lab-hour pool, priority lab capacity and onboarding |
| **Pilot** | Free for one semester | The first 2 or 3 colleges, in return for feedback and a testimonial |

We also apply to government skilling schemes and company CSR programmes that pay for student access.

## 6. Later, once there are users

- **Sponsored tracks and Key Hunt seasons** from technology companies.
- **Hiring:** companies pay to reach students who have opted in and have verified RCA Arena and System Design results.

## Where the money comes from

| Stream | At launch | Long term |
|---|---|---|
| Pro subscriptions | Main | Steady |
| Solution videos and top-ups | Small, but they lead students to Pro | Steady |
| Institutions | Pilots (₹0) | **Largest** |
| Sponsors and hiring | None | Grows with the number of users |

## Rules behind the model

1. Learning is always free.
2. We charge only for what costs money to run (labs, load tests) or to make (videos).
3. No ads, and coins are never sold for money.
4. Ranked play cannot be bought.
5. Certificates are earned, never bought, and are the same on every plan.

## Unit economics

Costs come from the lab session cost report of 30 November 2026: an ARM Fargate task in Mumbai (1 vCPU, 2 GB, public IP), on-demand prices, ₹93.15 to the US dollar.

**Lab cost**

| | Cost |
|---|---|
| One lab-hour | ₹3.17 before GST, **₹3.74 with GST** |
| One full 30-minute session | **₹1.93** with GST |
| Shared always-on parts (gateway, load balancer) | about **₹3,650 a month** with GST, even with no students |

**One Pro subscriber**

₹129 minus 18% GST leaves ₹109. After the app store's 15% subscription fee, about **₹93 a month** is left. That pays for about **25 lab-hours**.

| Pro user's lab use in a month | AWS cost | Margin on ₹93 |
|---|---|---|
| 10 hours (typical) | ₹37 | +₹56 |
| 25 hours | ₹93 | ₹0 |
| 30 hours (end of full priority) | ₹112 | −₹19 |

Most users never reach 25 hours, so the average Pro user makes money. The 30-hour priority limit keeps the few heavy users from becoming a large loss.

**One free user**

| Free user's lab use | AWS cost a month |
|---|---|
| Every day (the most possible) | ₹58 |
| 10 days a month | ₹19 |
| 4 days a month | ₹8 |

Usually only 2–5% of free users pay. With 1,000 free users each using the lab 4 days a month, the free tier costs about ₹7,700 a month, while 50 Pro users (5%) bring in about ₹4,650. **Pro alone cannot pay for 30 minutes a day of free lab time.** Institutions, CSR and sponsors pay for it.

**One institutional student**, assuming about 8 lab-hours a month (2 hours a week)

| Plan | Revenue per student a month | Lab cost | Margin |
|---|---|---|---|
| Classroom, ₹299/semester | about ₹50 | about ₹30 | about +₹20 |
| Campus, ₹249/semester | about ₹41 | about ₹30 | about +₹11 |

If free lab costs grow faster than institutional revenue, cut free lab time first (for example to 20 minutes a day after a student's first 30 days). Raise the Pro price only if that is not enough.

## Still to measure

- **System Design Lab test bench** (EC2): the cost of each load test, which sets the price of the load-test top-up and the number of tests included in Pro.
- Data transfer, logs and container image storage. These were left out of the cost report.
- The real start-up time of a lab, which the cost report estimates at one billed minute.
- GST and app store fees, to be checked against real invoices.
