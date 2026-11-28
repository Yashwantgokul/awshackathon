<div align="center">

<img src="docs/uptime-banner.png" alt="UPTIME" width="520">

### Learn computers by using one. On the phone you already own.

Real Linux, real code, real cloud, in your pocket.

Built by **Team Stack Wars**

</div>

<p align="center">
  <img src="docs/screenshots/home.png" width="190">
  <img src="docs/screenshots/learn.png" width="190">
  <img src="docs/screenshots/lab-terminal.png" width="190">
  <img src="docs/screenshots/progress.png" width="190">
</p>

---

## Contents

1. [The problem](#the-problem)
2. [Our solution](#our-solution)
3. [Why it works, and why it scales](#why-it-works-and-why-it-scales)
4. [See the app](#see-the-app)
5. [How it runs on AWS](#how-it-runs-on-aws)
6. [Tech stack](#tech-stack)
7. [Run it yourself](#run-it-yourself)
8. [What is next](#what-is-next)
9. [Honest limits](#honest-limits)
10. [Team](#team)

---

## The problem

A lot of students have a smartphone and nothing else. No laptop, no desktop, no spare machine to break and learn from.

That gap matters, because almost everything worth learning in tech needs a computer to practise on:

- **You cannot learn Linux by watching Linux.** Video tutorials show someone else typing commands. The student never gets the feel of a terminal, a wrong command, or a fix.
- **Setting up is a wall.** Installing a compiler, an editor, Docker or a Linux install is hard even with a good laptop. With no laptop it is impossible, so many people never start.
- **Practice has no feedback.** Reading about DNS, load balancers or databases is easy to forget. Nothing tells you if you actually understood it.
- **The cloud is out of reach.** Deploying anything real normally needs a credit card, an account and the confidence to avoid a surprise bill.
- **Most content is not written for them.** It assumes an English-first, laptop-first learner and skips the very first steps, like what a file or a folder is.
- **It is hard to stay motivated alone.** With no class, no streak and no one checking in, most self-learners drop off in the first week.

## Our solution

**Uptime** is a mobile app that turns a phone into a learning computer.

A student opens a short lesson, and when it is time to practise, the app starts a **real, temporary Linux computer in the cloud**, streams it to the phone, and checks the work. No install, no laptop, no cost to the student.

Everything is wrapped in a friendly loop: **Byte**, our cloud mascot, explains one idea at a time, the student practises it straight away, and the app celebrates progress with XP, streaks, badges and a heatmap.

| What the student wants | What Uptime gives them |
| --- | --- |
| Learn from zero | Short conversational lessons, in English and Tamil |
| Practise Linux | A private Linux desktop and terminal in the cloud, with auto task checking |
| Learn to code | A phone code editor and a judge that runs hidden tests (DSA Quest) |
| Build a website | A Web Lab that previews live and publishes to a shareable link and QR code |
| Learn real ops skills | Key Hunt (a Linux wargame), RCA Arena (find the root cause of an outage) |
| Understand system design | A lab that deploys the student's design and load-tests it for real |
| Keep going | Daily quests, streaks, coins, badges, ranks and a learning heatmap |

## Why it works, and why it scales

**It is hands-on, not a video.** Every module ends with the student doing the thing, on a real system, with the result checked by code.

**It is real, not simulated.** The Linux machine is a real container. The System Design Lab really deploys Postgres, Redis, Nginx and app servers, hits them with k6 and reports the measured p95 latency and cost. Students see actual consequences of their choices.

**It fits the device students have.** Touch friendly terminal with command chips, a coding keys bar, big tap targets, light on data.

**It is built to scale cheaply, and safely.**

- The backend is **serverless**. API Gateway, Lambda and DynamoDB bill per request, so ten students and ten thousand students use the same design, and an idle app costs almost nothing.
- Student progress sits in **DynamoDB on demand capacity**, one item per user. There is nothing to size or patch.
- The web app is served by **S3 and CloudFront**, so it is fast everywhere and does not need servers.
- **Costly resources are capped by design.** Lab containers are limited by session count, a 30 minute ceiling and a 10 minute idle timeout. The System Design test bench is one EC2 machine that only runs while someone is using it.
- **Student code is isolated.** Programs run in a Lambda inside a VPC with no internet route and a role that can only write logs. Published student sites live on their own CloudFront domain, so a student page can never read the app's data.
- **Sign-in is handled by Amazon Cognito** with Google, and every API call is checked with a JWT authorizer. We store no passwords.
- Everything is described in **one CloudFormation (SAM) template**, so the whole stack can be rebuilt in a new account with one script.

## See the app

### Learn

Courses and practice paths sit side by side in Learn, so DSA Quest, Key Hunt, RCA Arena and the System Design Lab feel like part of the same journey. Lessons are conversations: the student asks, Byte answers.

| Home | Learn | Practice paths | Course |
| :---: | :---: | :---: | :---: |
| <img src="docs/screenshots/home.png" width="180"> | <img src="docs/screenshots/learn.png" width="180"> | <img src="docs/screenshots/learn-paths.png" width="180"> | <img src="docs/screenshots/course.png" width="180"> |

| Lesson with Byte | Quiz | Progress | Learning heatmap |
| :---: | :---: | :---: | :---: |
| <img src="docs/screenshots/lesson.png" width="180"> | <img src="docs/screenshots/quiz.png" width="180"> | <img src="docs/screenshots/progress.png" width="180"> | <img src="docs/screenshots/heatmap.png" width="180"> |

### The virtual Linux lab

Each student gets a private Linux computer for a short session. They can use the terminal, browse files, or open a full desktop, then have the task checked automatically.

| Lab intro | Launching | Files | Terminal |
| :---: | :---: | :---: | :---: |
| <img src="docs/screenshots/lab.png" width="180"> | <img src="docs/screenshots/lab-launching.png" width="180"> | <img src="docs/screenshots/lab-files.png" width="180"> | <img src="docs/screenshots/lab-terminal.png" width="180"> |

| Task check | Rewards | Real Linux desktop |
| :---: | :---: | :---: |
| <img src="docs/screenshots/lab-verify.png" width="180"> | <img src="docs/screenshots/complete.png" width="180"> | <img src="docs/screenshots/desktop-real.png" width="180"> |

### Code and build

| Code IDE | Program output | Web Lab editor | Live preview | Published site |
| :---: | :---: | :---: | :---: | :---: |
| <img src="docs/screenshots/ide-code.png" width="150"> | <img src="docs/screenshots/ide-output.png" width="150"> | <img src="docs/screenshots/web-editor.png" width="150"> | <img src="docs/screenshots/web-preview.png" width="150"> | <img src="docs/screenshots/web-live.png" width="150"> |

### DSA Quest

A path from Big-O to interview problems. Short drills lead into real problems that run against public and hidden tests.

| Path | Problem | Visualise | Write the solution | Accepted |
| :---: | :---: | :---: | :---: | :---: |
| <img src="docs/screenshots/dsa-path.png" width="150"> | <img src="docs/screenshots/dsa-problem.png" width="150"> | <img src="docs/screenshots/dsa-visualise.png" width="150"> | <img src="docs/screenshots/dsa-code.png" width="150"> | <img src="docs/screenshots/dsa-accepted.png" width="150"> |

### Kurinji Key Hunt, RCA Arena and the System Design Lab

| Key Hunt rooms | Key Hunt terminal | RCA Arena | Investigate clues | Design scenarios |
| :---: | :---: | :---: | :---: | :---: |
| <img src="docs/screenshots/hunt-trail.png" width="150"> | <img src="docs/screenshots/hunt-terminal.png" width="150"> | <img src="docs/screenshots/rca-brief.png" width="150"> | <img src="docs/screenshots/rca-investigate.png" width="150"> | <img src="docs/screenshots/design-scenarios.png" width="150"> |

| Design builder | Measured report |
| :---: | :---: |
| <img src="docs/screenshots/design-builder.png" width="180"> | <img src="docs/screenshots/design-report.png" width="180"> |

### Home screen widgets

Four widgets keep learning one glance away. They update on their own whenever progress changes, so the streak on the home screen is always today's.

| Widget | Size | Shows |
| --- | --- | --- |
| **Streak** | Small | Day streak, XP and level |
| **Continue learning** | Medium | The next lesson, its course and how far through you are |
| **Learning heatmap** | Medium | The last 12 weeks as a contribution style grid, with active days and hours |
| **My profile** | Small | Name, rank, level, XP and streak |

They are built with `expo-widgets`, with a SwiftUI version for iOS and a Jetpack Compose version for Android (`src/widgets/`). Widgets are native, so they appear in the Android APK or a development build, and not in Expo Go, where the app simply runs without them. iOS widgets also need an Apple Developer account for the shared app group.

### Stay motivated

| Achievements | Coin shop | Profile |
| :---: | :---: | :---: |
| <img src="docs/screenshots/achievements.png" width="180"> | <img src="docs/screenshots/shop.png" width="180"> | <img src="docs/screenshots/profile.png" width="180"> |

## How it runs on AWS

The whole backend is one CloudFormation stack (`educloud-backend`, region `ap-south-1`), defined in [`backend/template.yaml`](backend/template.yaml) and deployed with [`backend/deploy.sh`](backend/deploy.sh).

### The big picture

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
        bench["Design bench<br/>EC2 + k6"]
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

### What each AWS service does

| AWS service | Used for |
| --- | --- |
| **Amazon Cognito** | Google sign-in, issues the tokens every API call must carry |
| **API Gateway (HTTP API)** | One front door with a JWT authorizer, so only signed-in students reach the backend |
| **AWS Lambda** | The State, Lab, Code and judge, Sites and Design functions, plus the sandboxed code runner |
| **Amazon DynamoDB** | Each student's progress, XP, streak, history, quests, inventory and game state, saved as one item per user |
| **Amazon S3** | The web app, the published student sites, and the design bundle |
| **Amazon CloudFront** | HTTPS delivery of the web app, live lab streaming, and student sites on a separate domain |
| **Amazon ECS on Fargate** | The student's Linux computer (XFCE desktop and terminal) and the gateway that streams it |
| **Application Load Balancer** | Routes live terminal and desktop traffic to the gateway |
| **Amazon EC2** | The System Design test bench, started on demand and stopped when idle |
| **Amazon ECR** | Stores the lab, gateway and runner container images |
| **AWS Secrets Manager** | The shared token between the API and the design test bench |
| **AWS CloudFormation (SAM)** | Describes and deploys all of the above in one stack |

### How a Linux lab session works

```mermaid
sequenceDiagram
    autonumber
    actor S as Student
    participant A as API Gateway
    participant L as Lab Lambda
    participant E as ECS Fargate
    participant G as Gateway
    S->>A: Start virtual lab (JWT)
    A->>L: Verify token, check session limits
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

### How progress is saved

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

Progress is saved on the device first, so the app works with a weak connection. When a student is signed in, the same snapshot is written to DynamoDB, and signing in on another phone brings it back.

## Tech stack

| Layer | Technology |
| --- | --- |
| **Mobile and web app** | React Native 0.88, Expo SDK 58, Expo Router, TypeScript |
| **UI** | react-native-svg, Reanimated, Plus Jakarta Sans, a custom design system and the Byte mascot |
| **Code editor** | CodeMirror 6 in a WebView on phones, bundled so it works offline |
| **On-device code running** | JavaScript natively, Python through Pyodide |
| **Auth** | Amazon Cognito with Google sign-in (OAuth code flow) |
| **API** | Amazon API Gateway HTTP API with a Cognito JWT authorizer |
| **Backend compute** | AWS Lambda (Node.js 22, arm64) |
| **Database** | Amazon DynamoDB (on demand) |
| **Virtual Linux lab** | Docker, Debian with XFCE, noVNC, ECS on Fargate, Application Load Balancer |
| **Safe code execution** | Isolated Lambda in a VPC with no internet route |
| **System design bench** | EC2 with Docker, Postgres, Redis, Nginx and k6 |
| **Hosting** | S3 and CloudFront |
| **Infrastructure as code** | AWS CloudFormation through AWS SAM |
| **Home screen widgets** | `expo-widgets` with SwiftUI (iOS) and Jetpack Compose (Android) |
| **Languages in the app** | English and Tamil |

## Run it yourself

You need Node 22. Docker Desktop is only needed for the local labs.

```bash
npm install
npx expo start
```

Press `w` for the web app, `i` for the iOS Simulator or `a` for Android. You can also scan the QR code with Expo Go.

With no backend configured, the app runs fully on the device and the virtual lab is simulated, so you can explore every lesson straight away.

### Install it on your phone for free

You do not need an app store account or a laptop for the demo.

**iPhone and Android, with Expo Go (free):**

1. Install **Expo Go** from the App Store or Google Play.
2. On a computer run `npx expo start`.
3. Scan the QR code (iPhone: the Camera app, Android: inside Expo Go). Phone and computer must be on the same Wi-Fi.

**Android APK, free:**

```bash
npx eas-cli@latest build -p android --profile preview
```

This builds in Expo's cloud on their free plan (monthly build limit applies) and gives you a link and QR code for an `.apk`. Open it on an Android phone and allow "install from unknown sources". Share the same file with anyone.

A standalone iPhone install outside Expo Go needs a paid Apple Developer account, so for the demo use Expo Go on iOS. Expo Go does not show the home screen widgets. Install the APK to see them.

### Use the local Lab API (Docker)

```bash
npm run lab:build            # first time only
cp .env.example .env.local   # first time only
npm run lab                  # terminal 1
npx expo start               # terminal 2
```

The local Lab API controls Docker, so keep it on your own machine. See [lab-server/README.md](lab-server/README.md).

### Deploy to AWS

```bash
cd backend
./deploy.sh              # creates or updates the CloudFormation stack
./push-lab-image.sh      # builds and pushes the lab, gateway and runner images to ECR
./deploy-web.sh          # builds the web app and publishes it to S3 and CloudFront
```

`deploy.sh` finds the default VPC itself and asks for the Google client secret with hidden input, so the secret never lands in shell history or git.

### Before you commit

```bash
npx tsc --noEmit
npx expo lint
```

## Project structure

```
backend/          CloudFormation template, Lambda code, lab, gateway and runner images
lab-server/       Local Docker Lab API for development
src/
  app/            Screens and navigation (Expo Router)
    (tabs)/       Home, Learn, IDE, Progress, Profile
    lab/          Virtual lab: intro, launch, workspace, task check
    dsa/          DSA Quest
    hunt/         Kurinji Key Hunt
    rca/          RCA Arena
    design/       System Design Lab
    web-lab/      Web Lab and My Sites
  components/     Shared UI, plus the Byte mascot
  data/           Courses, lessons, DSA content, achievements
  services/       Service contracts, with mock, local and AWS implementations
  state/          App store: progress, XP, streak, heatmap history, cloud sync
  theme/          Design tokens
docs/             Screenshots and planning notes
```

## What is next

- Full Tamil lesson content, then Hindi.
- Weekly leagues and a teacher view for classes.

## Honest limits

We would rather you hear these from us.

- Opening the virtual lab, Key Hunt rooms and System Design Lab against AWS needs a Google sign-in. Without it, the lab is simulated on the device.
- A brand new account starts with sample progress (a 5 day streak and 450 XP) so the app looks lived in during demos. It is demo data and easy to switch to zero.
- C, C++ and Java run in the cloud sandbox. Python and JavaScript can also run on the device.
- The Tamil interface text still needs review by a fluent speaker, and lesson content is in English for now.
- We tested the app in the browser at phone size and ran the live Linux lab and Key Hunt against AWS. It has not been tried on a physical phone yet.
- Lab capacity is capped on purpose to protect cost. For a larger rollout, the limits in the template are the first thing to raise.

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
