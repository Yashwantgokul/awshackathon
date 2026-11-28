<div align="center">

<img src="docs/uptime-banner.png" alt="UPTIME" width="520">

### Learn computers by using one. On the phone you already own.

A real Linux computer, a code editor and a cloud lab, in your pocket.

Built by **Team Stack Wars**

</div>

<p align="center">
  <img src="docs/screenshots/home.png" width="190">
  <img src="docs/screenshots/learn.png" width="190">
  <img src="docs/screenshots/hunt-terminal.png" width="190">
  <img src="docs/screenshots/progress.png" width="190">
</p>

## In 30 seconds

Many students own a smartphone and nothing else. Almost every skill in tech needs a computer to practise on, so they read about Linux, code and the cloud but never touch them.

**Uptime gives them the computer.** A student opens a short lesson, taps "Start virtual lab", and a private Linux machine starts in AWS and streams to the phone. They type real commands, get the work checked, and earn XP, streaks and badges. The same app has a code editor, a website builder, a coding path with hidden tests, an incident game and a system design lab that deploys and load-tests the student's design.

It is a React Native app (iOS, Android and web) on a serverless AWS backend, built so that ten students and ten thousand cost almost the same per student, and an idle app costs close to nothing.

## Try it in two minutes

| You have | Do this |
| --- | --- |
| An Android phone | [Download the APK](https://expo.dev/accounts/itzprodhosh/projects/learning-app/builds/42f3f8ed-117f-4fee-a83b-5e70f9b4a3e7), open it on the phone and allow installs from unknown sources. More in [Install it on your phone for free](#install-it-on-your-phone-for-free) |
| An iPhone | Install **Expo Go**, run `npx expo start` on a computer, scan the QR code |
| A computer only | `npm install` then `npx expo start`, press `w` |

The app opens straight into the lessons with **Continue without an account**, and everything works on the device. Signing in with Google switches on the real cloud features: the live Linux lab, Key Hunt rooms, the System Design Lab and cloud progress sync.

## Contents

1. [The problem](#the-problem)
2. [What we built](#what-we-built)
3. [What makes it different](#what-makes-it-different)
4. [See the app](#see-the-app)
5. [How it runs on AWS](#how-it-runs-on-aws)
6. [Scale, cost and security](#scale-cost-and-security)
7. [Tech stack](#tech-stack)
8. [Run it yourself](#run-it-yourself)
9. [Limits and what is next](#limits-and-what-is-next)
10. [Team](#team)

## The problem

A phone is not a computer, and most tech learning assumes one.

- **You cannot learn Linux by watching Linux.** Videos show someone else typing. The student never feels a wrong command or a fix.
- **Setup is a wall.** Installing a compiler, an editor, Docker or Linux is hard with a good laptop and impossible without one, so many people never start.
- **Practice has no feedback.** Reading about DNS, caches or databases is easy to forget. Nothing tells you whether you really understood.
- **The cloud is out of reach.** Deploying something real normally needs a card, an account and the nerve to risk a surprise bill.
- **The content is not made for them.** It skips the first steps (what a folder is) and rarely speaks the student's language.
- **Solo learning fades fast.** With no class, no streak and nobody checking in, most people stop in the first week.

## What we built

| The student wants to | Uptime gives them |
| --- | --- |
| Start from zero | Short conversational lessons in English and Tamil, with Byte, our mascot |
| Practise Linux | A private Linux desktop and terminal in the cloud, with automatic task checks |
| Learn to code | A phone code editor, plus DSA Quest with public and hidden tests |
| Build a website | A Web Lab with live preview that publishes to a link and QR code |
| Learn on-call skills | Kurinji Key Hunt (a Linux wargame) and RCA Arena (find the root cause of an outage) |
| Understand system design | A lab that deploys their design on real infrastructure and load-tests it |
| Keep going | Daily quests, streaks, coins, badges, ranks, a learning heatmap and home screen widgets |

## What makes it different

- **Real, not simulated.** The Linux machine is a real container. The design lab runs Postgres, Redis, Nginx and app servers and measures p95 latency and cost with k6. Students see real consequences of their choices.
- **Built for a phone.** Command chips, a keys bar, big tap targets and a layout that works one handed, on a weak connection.
- **Safe and cheap by design.** Lab sessions are capped, student code runs with no internet, and the expensive test bench only runs while someone uses it.
- **Learning that sticks.** Every module ends with doing the thing on a real system, checked by code, and the game loop gives a reason to come back tomorrow.

## See the app

### Learn

Courses and practice paths sit in one list, so DSA Quest, Key Hunt, RCA Arena and the System Design Lab feel like part of the same journey. Lessons are short conversations: the student asks, Byte answers.

| Home | Learn | Courses and paths | Lesson |
| :---: | :---: | :---: | :---: |
| <img src="docs/screenshots/home.png" width="180"> | <img src="docs/screenshots/learn.png" width="180"> | <img src="docs/screenshots/learn-paths.png" width="180"> | <img src="docs/screenshots/lesson.png" width="180"> |

| Quiz | Progress | Learning heatmap | Achievements |
| :---: | :---: | :---: | :---: |
| <img src="docs/screenshots/quiz.png" width="180"> | <img src="docs/screenshots/progress.png" width="180"> | <img src="docs/screenshots/heatmap.png" width="180"> | <img src="docs/screenshots/achievements.png" width="180"> |

### A real Linux computer in the cloud

Each student gets a private container with a terminal, a file manager and a full desktop, and the task is checked automatically. Key Hunt turns the same containers into a wargame.

| Lab intro | Files | Linux desktop | Key Hunt terminal | Room unlocked |
| :---: | :---: | :---: | :---: | :---: |
| <img src="docs/screenshots/lab.png" width="150"> | <img src="docs/screenshots/lab-files.png" width="150"> | <img src="docs/screenshots/desktop-real.png" width="150"> | <img src="docs/screenshots/hunt-terminal.png" width="150"> | <img src="docs/screenshots/hunt-cleared.png" width="150"> |

### Code, build and publish

Students write and run code on a phone, then build a web page and publish it to a shareable link.

| Code IDE | Web Lab editor | Live preview |
| :---: | :---: | :---: |
| <img src="docs/screenshots/ide-output.png" width="200"> | <img src="docs/screenshots/web-editor.png" width="200"> | <img src="docs/screenshots/web-preview.png" width="200"> |

### DSA Quest

A path from Big-O to interview problems, run against public and hidden tests in a sandbox with no internet.

| Path | Problem | Accepted |
| :---: | :---: | :---: |
| <img src="docs/screenshots/dsa-path.png" width="200"> | <img src="docs/screenshots/dsa-problem.png" width="200"> | <img src="docs/screenshots/dsa-accepted.png" width="200"> |

### On-call and system design

RCA Arena is a timed incident round. The System Design Lab deploys the student's design on real infrastructure and load-tests it.

| RCA Arena | Investigate | Round result | Design scenarios | Design builder |
| :---: | :---: | :---: | :---: | :---: |
| <img src="docs/screenshots/rca-brief.png" width="150"> | <img src="docs/screenshots/rca-investigate.png" width="150"> | <img src="docs/screenshots/rca-result.png" width="150"> | <img src="docs/screenshots/design-scenarios.png" width="150"> | <img src="docs/screenshots/design-builder.png" width="150"> |

### Home screen widgets

<p align="center"><img src="docs/widgets.png" width="420" alt="Streak, profile, continue learning and heatmap widgets"></p>

Four widgets (streak, profile, continue learning, learning heatmap) update whenever progress changes. They are built with `expo-widgets`, in SwiftUI for iOS and Jetpack Compose for Android, in `src/widgets/`. The image above is a preview rendered from the same layouts, colours and demo data, not a phone capture. Widgets are native, so they need the Android APK or a development build and do not appear in Expo Go. iOS widgets also need an Apple Developer account for the shared app group.

### Keep going

| Coin shop | Profile |
| :---: | :---: |
| <img src="docs/screenshots/shop.png" width="200"> | <img src="docs/screenshots/profile.png" width="200"> |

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
- The System Design test bench is one on-demand EC2 machine that stops when idle, and runs one test at a time.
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
| **UI** | react-native-svg, Reanimated, Plus Jakarta Sans, a custom design system and the Byte mascot |
| **Code editor** | CodeMirror 6 in a WebView on phones, bundled so it works offline |
| **On-device code running** | JavaScript natively, Python through Pyodide |
| **Home screen widgets** | `expo-widgets`, SwiftUI (iOS) and Jetpack Compose (Android) |
| **Auth** | Amazon Cognito with Google sign-in (OAuth code flow) |
| **API** | API Gateway HTTP API with a Cognito JWT authorizer |
| **Backend compute** | AWS Lambda (Node.js 22, arm64) |
| **Database** | Amazon DynamoDB (on demand) |
| **Virtual Linux lab** | Docker, Debian with XFCE, noVNC, ECS on Fargate, Application Load Balancer |
| **Safe code execution** | Isolated Lambda in a VPC with no internet route (JavaScript, Python, C, C++, Java) |
| **System design bench** | EC2 with Docker, Postgres, Redis, Nginx and k6 |
| **Hosting** | S3 and CloudFront |
| **Infrastructure as code** | AWS CloudFormation through AWS SAM |
| **Languages in the app** | English and Tamil |

## Run it yourself

You need Node 22. Docker Desktop is only needed for the local labs.

```bash
npm install
npx expo start
```

Press `w` for the web app, `i` for the iOS Simulator or `a` for Android. With no backend configured the app runs fully on the device and the virtual lab is simulated, so every lesson works straight away.

### Install it on your phone for free

No app store account or laptop is needed for the demo.

**iPhone and Android, with Expo Go:** install **Expo Go**, run `npx expo start` on a computer, and scan the QR code (iPhone: the Camera app, Android: inside Expo Go). Phone and computer must be on the same Wi-Fi.

**Android APK:** [download the latest build](https://expo.dev/accounts/itzprodhosh/projects/learning-app/builds/42f3f8ed-117f-4fee-a83b-5e70f9b4a3e7) and open it on an Android phone. To build your own:

```bash
npx eas-cli@latest build -p android --profile preview
```

This builds in Expo's cloud on their free plan (monthly build limit applies) and gives a link and QR code for an `.apk`. Open it on an Android phone and allow installs from unknown sources. Share the same file with anyone. A standalone iPhone install outside Expo Go needs a paid Apple Developer account, and Expo Go does not show home screen widgets, so install the APK to see them.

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
  components/     Shared UI, plus the Byte mascot
  data/           Courses, lessons, DSA content, achievements
  services/       Service contracts, with mock, local and AWS implementations
  state/          App store: progress, XP, streak, heatmap history, cloud sync
  widgets/        Home screen widgets (iOS and Android)
  theme/          Design tokens
docs/             Screenshots and planning notes
```

## Limits and what is next

We would rather you hear these from us.

- The cloud features (live lab, Key Hunt rooms, System Design Lab) need Google sign-in. Without it, the lab is simulated on the device.
- We tested the app in the browser at phone size and ran the live Linux lab and Key Hunt against AWS. It has not been tried on a physical phone yet, and the widget previews are renderings, not device captures.
- A new account starts with sample progress (a 5 day streak and 450 XP) so demos look lived in. It is demo data and easy to switch to zero.
- The Tamil interface text needs review by a fluent speaker, and lesson content is in English for now.
- Lab capacity is capped on purpose to protect cost. For a bigger rollout, the limits in the template are the first thing to raise.

**Next:** full Tamil lesson content, then Hindi. Weekly leagues, and a teacher view for classes.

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
