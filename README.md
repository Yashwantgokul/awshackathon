<div align="center">

<img src="docs/uptime-banner.png" alt="UPTIME" width="480">

<br>

<img src="docs/byte.png" alt="Byte, the Uptime mascot, waving" width="120">

# Learn system design by running and breaking real systems.
### On the phone you already own.

![Expo](https://img.shields.io/badge/Expo-SDK%2058-000020?logo=expo&logoColor=white)
![React Native](https://img.shields.io/badge/React%20Native-0.88-61DAFB?logo=react&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-strict-3178C6?logo=typescript&logoColor=white)
![AWS](https://img.shields.io/badge/AWS-serverless-FF9900?logo=amazonaws&logoColor=white)
![Region](https://img.shields.io/badge/region-ap--south--1%20Mumbai-232F3E?logo=amazonaws&logoColor=white)

**Built by Team Stack Wars**

### [▶ Open the live app](https://d3vphkmxw5h4ug.cloudfront.net)

<sub>Runs in any browser, on the same AWS stack as the Android app. Sign in with Google.</sub>

<!-- Add the demo video link here before submitting. -->

<img src="docs/hero.png" alt="Uptime screens: Me, Labs, Home, DSA Quest map and Learn" width="900">

</div>

---

## The 30 second pitch

**Learn system design by running and breaking a real system, from your phone.**

Placements ask for system design, Linux and debugging. Those skills are learned by **running** real systems, but most students only own a phone and have never touched a server.

**Uptime gives them the computer.**
A student opens a short lesson, answers a quick question, and taps **Start virtual lab**. A private Linux machine starts in AWS and streams to the phone. In the **System Design Lab** they deploy a real site, send a crowd at it, watch it crash, and fix it while it runs. Every step earns XP, coins, badges and a streak.

| | |
| --- | --- |
| **5 courses, 90 lessons** | Linux, Servers, On-Call, System Design, Web. A quick check after every idea, 123 in all, and 13 quizzes. |
| **7 hands-on labs** | A real Linux computer, System Design Lab, RCA Arena, DSA Quest, Key Hunt, Web Lab and a code editor. |
| **A game loop** | XP, levels, five ranks, coins and a shop, 19 achievements, badges, streaks, daily quests, certificates and a shareable profile card. |
| **Real AWS, not a mock** | Cognito, API Gateway, Lambda, DynamoDB, ECS Fargate, EC2, S3 and CloudFront in one SAM stack. |

## How Uptime meets the judging criteria

| Criteria | What to look at |
| --- | --- |
| **Bharat impact** (30%) | The problem is access. Many students own a smartphone and nothing else, so reading about Linux and cloud never turns into doing. Uptime puts a real computer, a code runner and a cloud lab on that phone, with a layout made for one hand and a weak connection. Lessons, scenarios and the Results Day and Tatkal labs use situations Indian students know. |
| **Working AWS build** (25%) | Live, signed-in and deployed: Linux labs on **ECS Fargate**, the System Design bench on **EC2**, progress in **DynamoDB**, sign-in with **Cognito**, code in a no-internet **Lambda** sandbox, the web app on **S3 and CloudFront**. See [How it runs on AWS](#how-it-runs-on-aws). |
| **Innovation** (25%) | Students do not read about system design. They **run** it: a real site on Postgres, Redis and Nginx with a simulated crowd, and a score that comes from real measurements. A real Linux desktop streams to a phone. |
| **Demo and storytelling** (20%) | One idea, told in three screens: learn a concept, run it for real, earn the reward. The [product tour](#product-tour) below follows that path. |

## The problem

A phone is not a computer, and most tech learning assumes one.

- **You cannot learn Linux by watching Linux.** Videos show someone else typing. The student never feels a wrong command or a fix.
- **Setup is a wall.** Installing a compiler, an editor, Docker or Linux is hard with a good laptop and impossible without one.
- **System design is taught as diagrams.** Students memorise answers and never see a system fall over.
- **The cloud is out of reach.** Deploying something real needs a card, an account and the nerve to risk a bill.
- **Solo learning fades.** With no class, no streak and nobody checking in, most people stop in the first week.

## What we built

| The student wants to | Uptime gives them |
| --- | --- |
| Learn a concept | Short lessons with Byte. One idea, a quick check, an example, a second check, one thing to remember |
| Practise Linux | A private Linux computer in the cloud, terminal or full desktop, with automatic task checks |
| Learn system design | A live site they deploy, load with a crowd, break and fix, scored on measured results |
| Think like an on-call engineer | RCA Arena: read the clues, pin the proof, name the cause and the fix |
| Prepare for interviews | DSA Quest: a game map of problems with hidden tests, hints and a visualiser |
| Build something | Web Lab with a live preview that publishes to a link and a QR code, and a code editor in five languages |
| Stay motivated | XP, ranks, coins, badges, streaks, daily quests, certificates, home screen widgets and a shareable profile card |

## Product tour

All screens below show a sample student, **Asha Menon**. A real account starts at zero.

### Meet Byte

Signing in is one tap. Byte says hi, then asks a few questions (name, college, year) and shows a one minute guide to the whole app.

<table width="100%"><tr><td align="center" width="25%"><img src="docs/screenshots/sign-in.png" width="190" alt="Sign in screen with Byte"><br><sub><b>Welcome</b></sub></td><td align="center" width="25%"><img src="docs/screenshots/onboarding-profile.png" width="190" alt="Tell us about you"><br><sub><b>About you</b></sub></td><td align="center" width="25%"><img src="docs/screenshots/guide.png" width="190" alt="App guide"><br><sub><b>App guide</b></sub></td><td align="center" width="25%"><img src="docs/screenshots/home.png" width="190" alt="Home"><br><sub><b>Home</b></sub></td></tr></table>

### Learn

Every lesson is a short chat. Byte explains an idea, then a **quick check** appears. You answer it before you can continue, so the idea sticks. Modules end with a quiz and a badge.

<table width="100%"><tr><td align="center" width="25%"><img src="docs/screenshots/learn.png" width="190" alt="Learn tab"><br><sub><b>Courses</b></sub></td><td align="center" width="25%"><img src="docs/screenshots/course.png" width="190" alt="Linux Terminal course"><br><sub><b>Course map</b></sub></td><td align="center" width="25%"><img src="docs/screenshots/lesson-idea.png" width="190" alt="Lesson idea"><br><sub><b>The idea</b></sub></td><td align="center" width="25%"><img src="docs/screenshots/lesson-check.png" width="190" alt="Quick check"><br><sub><b>Quick check</b></sub></td></tr></table>

Five courses: **Linux Terminal** (40 lessons), **Servers and the Web** (11), **On-Call** (11), **System Design** (16) and **Build Your First Website** (12).

### Labs: do it for real

The Labs tab holds every hands-on challenge as one big card. The System Design Lab is the headline.

<table width="100%"><tr><td align="center" width="25%"><img src="docs/screenshots/labs.png" width="190" alt="Labs tab"><br><sub><b>Labs</b></sub></td><td align="center" width="25%"><img src="docs/screenshots/design.png" width="190" alt="System Design Lab"><br><sub><b>System Design</b></sub></td><td align="center" width="25%"><img src="docs/screenshots/design-start.png" width="190" alt="Results Day"><br><sub><b>Results Day</b></sub></td><td align="center" width="25%"><img src="docs/screenshots/rca.png" width="190" alt="RCA Arena"><br><sub><b>RCA Arena</b></sub></td></tr></table>

<table width="100%"><tr><td align="center" width="25%"><img src="docs/screenshots/dsa-map.png" width="190" alt="DSA Quest map"><br><sub><b>DSA Quest</b></sub></td><td align="center" width="25%"><img src="docs/screenshots/dsa-problem.png" width="190" alt="DSA problem"><br><sub><b>Problem</b></sub></td><td align="center" width="25%"><img src="docs/screenshots/hunt.png" width="190" alt="Kurinji Key Hunt"><br><sub><b>Key Hunt</b></sub></td><td align="center" width="25%"><img src="docs/screenshots/ide.png" width="190" alt="Code editor"><br><sub><b>Code editor</b></sub></td></tr></table>

**On the real machines.** These two were captured from a real Linux container on AWS: the Key Hunt terminal with a key to find, and the full desktop streamed to the phone.

<table width="100%"><tr>
<td align="center" width="25%"><img src="docs/screenshots/hunt-terminal.png" width="190" alt="Key Hunt terminal on a real Linux container"><br><sub><b>Key Hunt terminal</b></sub></td>
<td align="center" width="25%"><img src="docs/screenshots/desktop-real.png" width="190" alt="Real Linux desktop streamed to a phone"><br><sub><b>Linux desktop</b></sub></td>
<td align="center" width="25%"><img src="docs/screenshots/web-editor.png" width="190" alt="Web Lab editor"><br><sub><b>Web Lab editor</b></sub></td>
<td align="center" width="25%"><img src="docs/screenshots/web-preview.png" width="190" alt="Web Lab live preview"><br><sub><b>Live preview</b></sub></td>
</tr></table>

### Rewards that explain themselves

The Me tab says what XP, coins, badges and streaks are for, and links each one to its screen.

<table width="100%"><tr><td align="center" width="25%"><img src="docs/screenshots/me.png" width="190" alt="Me tab"><br><sub><b>Me</b></sub></td><td align="center" width="25%"><img src="docs/screenshots/progress.png" width="190" alt="Progress and quests"><br><sub><b>Progress</b></sub></td><td align="center" width="25%"><img src="docs/screenshots/shop.png" width="190" alt="Shop"><br><sub><b>Shop</b></sub></td><td align="center" width="25%"><img src="docs/screenshots/achievements.png" width="190" alt="Achievements"><br><sub><b>Achievements</b></sub></td></tr></table>

### Share what you learned

<p align="center"><img src="docs/certificate.png" width="640" alt="A verified Uptime course certificate with a QR code and certificate ID"><br><sub><b>A certificate for a finished lab or course, with an ID and a QR code that opens a public check page.</b></sub></p>

<table width="100%"><tr><td align="center" width="33%"><img src="docs/screenshots/profile-card.png" width="190" alt="Profile card"><br><sub><b>Profile card</b></sub></td><td align="center" width="33%"><img src="docs/screenshots/settings.png" width="190" alt="Settings"><br><sub><b>Settings</b></sub></td><td align="center" width="33%"><img src="docs/screenshots/privacy.png" width="190" alt="Privacy"><br><sub><b>Privacy</b></sub></td></tr></table>

Certificates are given for finishing a **lab** or a whole **course**, and each one carries an ID and a QR code that opens a public page proving it is real. Modules earn badges. The **profile card** is a live image link for a GitHub README. It shows only name, avatar, rank and progress, never college, year, bio or email.

### Home screen widgets

Four native widgets keep the habit in sight. They are built with `expo-widgets` (SwiftUI on iOS, Jetpack Compose on Android) and refresh whenever progress changes.

<table width="100%"><tr>
<td align="center" width="25%"><img src="docs/widget-streak.png" width="150" alt="Streak widget"><br><sub><b>Streak</b></sub></td>
<td align="center" width="25%"><img src="docs/widget-profile.png" width="150" alt="Profile widget"><br><sub><b>Profile</b></sub></td>
<td align="center" width="25%"><img src="docs/widget-continue.png" width="230" alt="Continue learning widget"><br><sub><b>Continue</b></sub></td>
<td align="center" width="25%"><img src="docs/widget-heatmap.png" width="230" alt="Learning heatmap widget"><br><sub><b>Heatmap</b></sub></td>
</tr></table>

<sub>Widget images are previews rendered from the same layouts. Widgets are native, so install the Android APK to see them. Expo Go does not show them.</sub>

## What makes it different

- **Real, not simulated.** The Linux machine is a real container. The design lab runs a live site on Postgres, Redis, Nginx and app servers, which students break and fix while a simulated crowd uses it.
- **Learning that sticks.** Content, then a question, then content, then a question. A wrong answer gets one more try and an explanation. Every module ends with a quiz and a badge.
- **Built for a phone.** Four labelled tabs, big tap targets, command chips, a keys bar and a layout that works one handed.
- **A reason to return.** Daily quests, streaks, a shop and certificates, all clearly explained in the app.
- **Safe and cheap by design.** Lab sessions are capped, student code runs with no internet, and the expensive test bench only runs while someone uses it.

## Judges: a 3 minute path

1. **[Open the live app](https://d3vphkmxw5h4ug.cloudfront.net) and sign in with Google.** Meet Byte, fill in your name and college, and take the app guide.
2. **Learn.** Open *Linux Terminal*, read one lesson and answer the quick check.
3. **Linux lab.** Tap *Start virtual lab* on a lab lesson, or Labs then *Linux computer*, and run a command on a real machine.
4. **System Design Lab.** Labs, then System Design Lab, then *Results Day*. Start the live system, raise the crowd, watch it crash, change the design and deploy.
5. **Rewards.** Open Me to see XP, coins and badges, then share your profile card.

## How it runs on AWS

One CloudFormation (SAM) stack in `ap-south-1`, defined in [`backend/template.yaml`](backend/template.yaml) and deployed with [`backend/deploy.sh`](backend/deploy.sh).

```mermaid
flowchart LR
    student(["Student<br/>phone or browser"])

    subgraph signin["1. Sign in"]
        direction TB
        cognito["Amazon Cognito"]
        google["Google"]
        cognito --- google
    end

    subgraph web["2. App delivery"]
        direction TB
        cf["CloudFront"]
        webS3[("S3<br/>web app")]
        cf --> webS3
    end

    subgraph backend["3. Backend"]
        direction TB
        apigw["API Gateway<br/>JWT authorizer"]
        stateFn["State"]
        labFn["Lab"]
        codeFn["Code and judge"]
        sitesFn["Sites"]
        designFn["Design"]
        apigw --> stateFn
        apigw --> labFn
        apigw --> codeFn
        apigw --> sitesFn
        apigw --> designFn
    end

    subgraph targets["4. Where the work happens"]
        direction TB
        ddb[("DynamoDB<br/>progress")]
        labTask["Linux lab<br/>ECS Fargate"]
        runner["Code runner<br/>Lambda, no internet"]
        sitesS3[("S3<br/>student sites")]
        bench["Design bench<br/>EC2 + Docker"]
    end

    gateway["Terminal and desktop<br/>gateway on Fargate"]

    student --> signin
    student --> web
    student --> apigw
    cf -->|"live terminal, desktop"| gateway --> labTask

    stateFn --> ddb
    labFn --> labTask
    codeFn --> runner
    sitesFn --> sitesS3
    designFn --> bench

    classDef user fill:#F29B5B,stroke:#B5602B,color:#1d1d20
    classDef aws fill:#EFEAFF,stroke:#7C79E0,color:#1d1d20
    classDef store fill:#FFF3D6,stroke:#C9A227,color:#1d1d20
    class student user
    class cognito,google,cf,apigw,stateFn,labFn,codeFn,sitesFn,designFn,labTask,runner,bench,gateway aws
    class webS3,ddb,sitesS3 store
```

| AWS service | Used for |
| --- | --- |
| **Amazon Cognito** | Google sign-in. Issues the tokens every API call must carry |
| **API Gateway (HTTP API)** | One front door with a JWT authorizer, so only signed-in students reach the backend |
| **AWS Lambda** | State, Lab, Code and judge, Sites and Design functions, plus the sandboxed code runner |
| **Amazon DynamoDB** | Each student's progress, XP, streak, heatmap history, quests and game state, one item per user |
| **Amazon S3** | The web app, published student sites and the design bundle |
| **Amazon CloudFront** | HTTPS delivery of the web app, live lab streaming and student sites on a separate domain |
| **Amazon ECS on Fargate** | The student's Linux computer (XFCE desktop and terminal) and the gateway that streams it |
| **Application Load Balancer** | Routes live terminal and desktop traffic to the gateway |
| **Amazon EC2** | The System Design test bench, started on demand and stopped when idle |
| **Amazon ECR** | The lab, gateway and runner container images |
| **AWS Secrets Manager** | The shared token between the API and the design test bench |
| **AWS CloudFormation (SAM)** | Describes and deploys all of the above |

**How a lab session works**

```mermaid
sequenceDiagram
    autonumber
    actor S as Student
    participant A as API Gateway
    participant L as Lab Lambda
    participant E as ECS Fargate
    participant G as Gateway
    S->>A: Start virtual lab (JWT)
    A->>L: Forward the request (JWT already verified)
    L->>L: Check session limits
    L->>E: Run a new lab task
    E-->>L: Task is ready
    L-->>S: Session id
    S->>G: Open terminal or desktop through CloudFront
    G->>E: Stream to the student's container
    S->>A: Check my work
    A->>L: Run the verify check in the container
    L-->>S: Pass or fail, with XP
    Note over E: Container is deleted at the end of the session
```

**How progress is saved**

```mermaid
flowchart LR
    play["Student learns something"] --> local["Saved on the device first<br/>works offline"]
    local --> sync{"Signed in?"}
    sync -->|"Yes"| put["PUT /me/state"]
    put --> ddb[("DynamoDB<br/>USER#id, STATE")]
    sync -->|"No"| keep["Stays on the device"]
    login["Sign in on a new phone"] --> get["GET /me/state"]
    get --> ddb
    get --> merge["Merged into the app"]
```

Progress is saved on the device first, so the app works on a weak connection. When the student is signed in, the same snapshot goes to DynamoDB, and signing in on another phone brings it back.

## Scale, cost and security

**Scale**

- The backend is serverless. API Gateway, Lambda and DynamoDB on-demand capacity bill per request, so there is nothing to size or patch.
- The web app is static files on S3 behind CloudFront.
- Lab computers are Fargate tasks, one per student, so capacity grows by running more tasks.

**Cost control**

- Lab sessions are capped by default at 3 at once, 30 minutes each and 10 minutes idle (parameters in the template).
- The System Design test bench is one on-demand EC2 machine that stops when idle.
- Every container is deleted when its session ends.

**Security**

- Sign-in is Cognito with Google. We store no passwords, and every API call is checked by a JWT authorizer.
- Student programs run in a Lambda inside a VPC with no internet route and a role that can only write logs. It never sees the hidden tests.
- Published student sites live on their own CloudFront domain with a strict content policy, so a student page can never read the app's data.
- The web and site buckets are private and only readable through CloudFront. Secrets live in Secrets Manager.

## Tech stack

| Layer | Technology |
| --- | --- |
| **App** | React Native 0.88, Expo SDK 58, Expo Router, TypeScript |
| **UI** | react-native-svg, Reanimated, Plus Jakarta Sans, a custom design system, the Byte mascot and sticker art |
| **Code editor** | CodeMirror 6 in a WebView on phones, bundled so it works offline |
| **On-device code running** | JavaScript natively, Python through Pyodide |
| **Home screen widgets** | `expo-widgets`, SwiftUI (iOS) and Jetpack Compose (Android) |
| **Auth** | Amazon Cognito with Google sign-in (OAuth code flow) |
| **API** | API Gateway HTTP API with a Cognito JWT authorizer |
| **Backend compute** | AWS Lambda (Node.js 22, arm64) |
| **Database** | Amazon DynamoDB (on demand) |
| **Virtual Linux lab** | Docker, Debian with XFCE, noVNC, ECS on Fargate, Application Load Balancer |
| **Safe code execution** | Isolated Lambda in a VPC with no internet route (JavaScript, Python, C, C++, Java) |
| **System design bench** | EC2 with Docker, Postgres, Redis and Nginx |
| **Hosting** | S3 and CloudFront |
| **Infrastructure as code** | AWS CloudFormation through AWS SAM |

## Try it

| You have | Do this |
| --- | --- |
| Any browser | [Open the live app](https://d3vphkmxw5h4ug.cloudfront.net) and sign in with Google |
| An Android phone | [Download the APK](https://expo.dev/accounts/itzprodhosh/projects/learning-app/builds/42f3f8ed-117f-4fee-a83b-5e70f9b4a3e7), open it and allow installs from unknown sources |
| An iPhone | Install **Expo Go**, run `npx expo start` on a computer, scan the QR code |
| A computer | `npm install`, then `npx expo start`, and press `w` |

Sign in with **Google**. Every account starts at zero, and progress is saved to your account in DynamoDB, so it follows you to any phone or laptop. The live Linux lab, Key Hunt rooms and System Design Lab run on AWS for signed-in students.

```bash
npm install
npx expo start      # press w for web, i for iOS, a for Android, or scan with Expo Go
npx expo lint       # lint
npx tsc --noEmit    # typecheck
```

To build your own APK: `npx eas-cli@latest build -p android --profile preview`. The AWS stack is described in [`backend/template.yaml`](backend/template.yaml) and deployed with `backend/deploy.sh`. The web app goes out with `backend/deploy-web.sh`.

## Project structure

```
backend/          CloudFormation template, Lambda code, lab, gateway and runner images
lab-server/       Local Docker Lab API for development
src/
  app/            Screens and navigation (Expo Router): tabs, labs, lessons, guide, settings
  components/     Shared UI, lesson blocks, the Byte mascot and lab sticker art
  data/           Courses, lesson text and quick checks, quizzes, DSA problems, achievements
  services/       Service contracts, with mock, local and AWS implementations
  state/          App store: progress, XP, streak, heatmap history, cloud sync
  widgets/        Home screen widgets (iOS and Android)
  theme/          Design tokens
docs/             Screenshots, widget previews and planning notes
```

## Limits and what is next

We would rather you hear these from us.

- **Cloud features need Google sign-in.** The live Linux lab, Key Hunt rooms, System Design Lab and cloud progress sync run on AWS.
- **Capacity is capped on purpose** to protect cost: a few labs at once, and the design bench is a single machine. For a bigger rollout, the limits in the template are the first thing to raise.
- **Two System Design scenarios are live** (Results Day and Tatkal Booking). Five more are in progress and will switch on as each one is finished and tested on AWS.
- **Testing with real college students is under way.** Our own checks ran at phone size in a browser and against AWS for the Linux lab, Key Hunt and System Design Lab. Widget images are renderings, not device captures.
- **The screens above show a sample student.** Real accounts start at zero.
- **English only for now.**

**Next:** what we learn from student testing, the remaining System Design scenarios, weekly leagues and a leaderboard by college, a teacher view for classes, and more cloud labs.

## Team

<!-- team:start -->
<div align="center">

<img src="docs/team.png" alt="Team Stack Wars: Yashwant Gokul, Prodhosh VS, Sri Saidhakshini and Gowreesh VT" width="900">

</div>
<!-- team:end -->

---

<div align="center">

**Uptime**. Because everyone should get to touch a real computer.

</div>
