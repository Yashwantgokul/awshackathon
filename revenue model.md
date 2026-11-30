# Uptime revenue model

## Customer pricing

Start free, or choose a plan with more time on a hosted Linux computer. Every plan includes access to the learning catalog, including lessons, quizzes, and on-device practice where available. One Linux session gives you up to 30 minutes on a hosted computer.

| Plan | Price | Included Linux sessions | Ads |
| --- | ---: | --- | --- |
| **Free** | **₹0** | **1 every month** after sign-up | Optional rewarded ads and clearly labeled sponsor placements outside learning activities |
| **Student Plus** | **₹149 per month** | **8 every billing month**, up to 4 hours | Ad-free |
| **Lab Pack** | **₹49 one time** | **4 extra sessions** valid for 90 days, added to your current plan | Follows your current plan |
| **Classroom Pilot** | **₹15,000 for 8 weeks** | **400 shared sessions** for up to 50 learners, with a weekly progress report and scheduled class lab time | Ad-free for participating learners |

These are proposed India launch prices. Show the final amount, including any applicable tax, before checkout. Offer the monthly subscription and the one-time pack at launch so students can choose based on how often they practice.

- Show remaining sessions and the expiry date before a learner starts. Free and Plus allowances reset each month, and packs keep their own expiry date. Use the allowance that expires soonest.
- A session ends after 30 minutes or 10 minutes of inactivity. Count it when the computer is ready. A failed launch or a full lab queue leaves the allowance available, and reconnecting to a running computer uses the same session.
- Keep lessons and available on-device practice accessible after the hosted allowance runs out. Show the next reset date and the optional pack.
- Classroom booking is scheduled in groups within the supplied 29-session deployment limit. A 50-person cohort can use two groups of 25, subject to slots already reserved for other users.
- Offer hosted System Design and Core Subject activities through a separately capacity-managed preview. Publish hosted entitlements for those activities once their separate costs are measured.

## Advertising and sponsorship

Keep ads on natural breaks such as the learning home screen or after a completed activity. Use clearly labeled placements, cap the initial test at two impressions per learner per day, and keep quizzes, lab workspaces, and active sessions free of ads. An eligible learner can choose a rewarded ad for an optional cosmetic item. The monthly free session is available without viewing an ad. Keep classroom accounts and learners under 18, or whose age is unknown, ad-free under the proposed launch policy.

Sell sponsored access to schools, NGOs, or companies using the **₹15,000 classroom pilot** as the offer. The sponsor funds the cohort and can receive a labeled acknowledgment and an aggregate participation report. The learner uses the same ad-free classroom experience.

Model ad revenue using **served impressions × publisher eCPM ÷ 1,000**. These are sensitivity inputs for planning. Use finalized publisher earnings once Uptime has measured eligible reach, fill and impressions. [Google AdMob’s eCPM definition](https://support.google.com/admob/answer/15337570)

| Served impressions per month | Assumed publisher eCPM | Estimated monthly earnings |
| ---: | ---: | ---: |
| 10,000 | ₹5 | ₹50 |
| 10,000 | ₹20 | ₹200 |
| 10,000 | ₹50 | ₹500 |

At ₹20 eCPM, a served impression earns ₹0.02. It would take about **82 impressions** to cover the ₹1.64 direct cost of one full session before tax. Budget **₹0 from ads** when setting prices and free allowances. Treat measured ad earnings and sponsored cohorts as additional funding.

## Internal unit economics

Use the supplied 30 November 2026 Mumbai AWS bill of materials as the planning baseline. The Linux task uses ARM Fargate, 1 vCPU, 2 GB memory and a public IPv4 address. At the supplied ₹93.15/USD, the quoted USD 0.03405/hour is approximately ₹3.17/hour. A full session uses 31 billed minutes including estimated startup. Shared Linux infrastructure is ₹3,096 per 30 days before GST. [AWS Fargate billing](https://aws.amazon.com/fargate/pricing/) · [AWS public IPv4 pricing](https://aws.amazon.com/vpc/pricing/)

| Measure | Before GST | With the supplied 18% GST assumption |
| --- | ---: | ---: |
| One full Linux session, direct cost | ₹1.64 | ₹1.93 |
| Session idle from launch, 11 billed minutes | ₹0.58 | ₹0.69 |
| 29 concurrent full sessions, direct cost | ₹47.52 | ₹56.08 |
| 1,000 full sessions, direct cost | ₹1,638.74 | ₹1,933.71 |
| Shared infrastructure per 30 days | ₹3,096.00 | ₹3,653.28 |

| Full sessions across all users per 30 days | Shared cost per session | Modeled Linux cost per session before GST | Modeled Linux cost per session with GST |
| ---: | ---: | ---: | ---: |
| 500 | ₹6.19 | ₹7.83 | ₹9.24 |
| 1,000 | ₹3.10 | ₹4.73 | ₹5.59 |
| 5,000 | ₹0.62 | ₹2.26 | ₹2.66 |

Calculate with the unrounded direct session cost, then round the result. The ₹4.73 figure uses the unrounded shared cost of ₹3.096 and direct cost of approximately ₹1.63874. This allocation spreads the fixed cost across all sessions, including free, prepaid and classroom usage.

### Price check at 1,000 full sessions per month

For illustration, assume the retail prices include 18% tax, then reserve 15% of pre-tax consumer sales for distribution or payment costs. Model classroom collection as direct invoicing and include two full 30-day periods of shared Linux infrastructure as a conservative standalone cohort estimate. Use actual tax treatment, channel fees and AWS invoice credits when reviewing these figures.

| Offer | Estimated proceeds after modeled tax and fees | Modeled Linux cost at full usage | Headroom for other costs |
| --- | ---: | ---: | ---: |
| **Student Plus** | ₹107.33 | ₹37.88 for 8 sessions | ₹69.45 |
| **Lab Pack** | ₹35.30 | ₹18.94 for 4 sessions | ₹16.36 |
| **Classroom Pilot** | ₹12,711.86 | ₹6,847.50 for 400 sessions and two months of shared infrastructure | ₹5,864.37 |

The price check uses pre-GST AWS costs for comparison. If AWS GST is unrecoverable, the same full-usage costs rise to about ₹44.70 for Plus, ₹22.35 for the pack, and ₹8,080.05 for the pilot.

Example month with **100 Plus subscribers** each using all eight sessions and **200 free sessions**. Consumer proceeds after the modeled tax and fee reserve total **₹10,733**. The modeled Linux bill is **₹4,735 before GST**, leaving **₹5,998** before the costs below. Advertising contributes ₹0 in this example.

These figures cover the supplied Linux compute, public IP and shared gateway/load balancer costs. The remaining headroom also needs to cover data transfer, load balancer capacity units, logs, image storage, failed startup costs, support, refunds and the app’s other AWS services. The EC2-backed System Design Lab and hosted Core Subject activities need their own cost and capacity model. Use the first paid pilot to measure billed minutes, session usage, class concurrency and actual net receipts before changing prices or raising allowances.
