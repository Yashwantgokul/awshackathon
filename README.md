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

**Uptime gives them the computer.** A student opens a short lesson, taps "Start virtual lab", and a private Linux machine starts in AWS and streams to the phone. They type real commands, get the work checked, and earn XP, streaks and badges. The same app has a code editor, a website builder, a coding path with hidden tests, an incident game and a system design lab where students run a live website, break it with a crowd and fix it.

It is a React Native app (iOS, Android and web) on a serverless AWS backend, built so that ten students and ten thousand cost almost the same per student, and an idle app costs close to nothing.

## Try it in two minutes

| You have | Do this |
| --- | --- |
| An Android phone | [Download the APK](https://expo.dev/accounts/itzprodhosh/projects/learning-app/builds/42f3f8ed-117f-4fee-a83b-5e70f9b4a3e7), open it and allow installs from unknown sources. This build [lacks the newest features](#limits-and-what-is-next) |
| An iPhone | Install **Expo Go**, run `npx expo start` on a computer, scan the QR code |
| A computer only | `npm install` then `npx expo start`, press `w` |

Tap **Continue without an account** to go straight to the lessons. Lessons, quizzes, RCA Arena, coding practice, the Web Lab preview and certificates work without signing in. Signing in with Google switches on the cloud features: the live Linux lab, Key Hunt, the System Design Lab, publishing websites, profile card links and cloud progress sync.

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
| Understand system design | A live website on real servers that they redesign while a crowd uses it |
| Keep going | Daily quests, streaks, coins, badges, ranks, a learning heatmap and home screen widgets |
| Show what they learned | Certificates for lessons and courses, and a profile card for their GitHub README |

## What makes it different

- **Real, not simulated.** The Linux machine is a real container. The design lab runs a live site on Postgres, Redis, Nginx and app servers, which students break and fix while a simulated crowd uses it. Students see real consequences of their choices.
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

- **Terminal or desktop.** The student chooses how to connect. The terminal is offered first because it uses much less internet, and in terminal mode the desktop loads only when asked for.
- **Survives a dropped connection.** The terminal runs inside tmux, so after reconnecting the student is back in the same shell.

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

RCA Arena is a timed incident round. In the System Design Lab the student runs a real website, then redesigns it while a simulated crowd is using it.

1. **Go live.** Postgres, an Nginx load balancer, app servers and any extras the design needs start as containers, behind a live link.
2. **Add traffic.** The student turns the crowd up from calm to peak. Server health, database counts and a plain-language event feed show what is breaking.
3. **Redesign.** Change a choice and deploy it to the running system. The link stays the same.
4. **Pass the check.** A graded run at peak traffic decides whether the goal is met. The first pass earns XP and coins.

| Scenario | What goes wrong | What the student learns |
| --- | --- | --- |
| **Results Day** | 1,00,000 students want their marks at 10 AM, and the servers run out of memory and crash | Crashes, indexes, caching and waiting rooms |
| **Tatkal Booking** | Two passengers get a confirmed ticket for the same berth | Transactions and locking |

Five more scenarios are listed in the app as coming soon: fee payment, a scholarship deadline, hospital slots, a live train tracker and a village ration shop.

| RCA Arena | Investigate | Round result | Design scenarios | Results Day |
| :---: | :---: | :---: | :---: | :---: |
| <img src="docs/screenshots/rca-brief.png" width="150"> | <img src="docs/screenshots/rca-investigate.png" width="150"> | <img src="docs/screenshots/rca-result.png" width="150"> | <img src="docs/screenshots/design-scenarios.png" width="150"> | <img src="docs/screenshots/design-brief.png" width="150"> |

### Widgets that keep you coming back

Four home screen widgets keep the daily habit in sight: your streak, your profile, the lesson to pick up next and a learning heatmap. They update whenever progress changes.

<details>
<summary><b>Show the four widgets</b></summary>
<br>
<table align="center">
  <tr>
    <td align="center"><img src="docs/widget-streak.png" width="170" alt="Streak widget"></td>
    <td align="center"><img src="docs/widget-profile.png" width="170" alt="Profile widget"></td>
    <td align="center"><img src="docs/widget-continue.png" width="260" alt="Continue learning widget"></td>
    <td align="center"><img src="docs/widget-heatmap.png" width="260" alt="Learning heatmap widget"></td>
  </tr>
</table>
</details>

Built with `expo-widgets` (SwiftUI on iOS, Jetpack Compose on Android) in `src/widgets/`. The images are previews rendered from the same layouts and demo data. Widgets are native, so install the Android APK to see them; Expo Go does not show them.

### Show what you learned

- **Certificates.** Students earn one for each lesson and course they finish, and quizzes must be passed. They are drawn on the device and download as a PDF on phones or a PNG on the web. Each one says it is a record of learning, not an accredited qualification.
- **Profile cards.** A signed-in student can create two links for a GitHub README: a live card drawn from their latest saved progress, and a saved copy in S3. A card never shows school, class, bio or email, and the student can remove it at any time.

| Certificate | Profile card preview |
| :---: | :---: |
| <img src="docs/screenshots/certificate.png" width="250"> | <img src="docs/screenshots/profile-card.png" width="250"> |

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
        cardFn["Profile cards"]
        apigw --> stateFn
        apigw --> labFn
        apigw --> codeFn
        apigw --> sitesFn
        apigw --> designFn
        apigw --> cardFn
    end

    subgraph targets["4. Where the work happens"]
        direction TB
        ddb[("DynamoDB<br/>progress")]
        labTask["Linux lab<br/>ECS Fargate"]
        runner["Code runner<br/>Lambda, no internet"]
        sitesS3[("S3<br/>student sites<br/>and cards")]
        bench["Design bench<br/>EC2 + Docker"]
    end

    gateway["Live gateway<br/>on Fargate"]

    student --> signin
    student --> web
    student --> apigw
    cf -->|"terminal, desktop,<br/>design sites"| gateway
    gateway --> labTask
    gateway --> bench

    stateFn --> ddb
    labFn --> labTask
    codeFn --> runner
    sitesFn --> sitesS3
    designFn --> bench
    cardFn --> ddb
    cardFn --> sitesS3

    classDef user fill:#F29B5B,stroke:#B5602B,color:#1d1d20
    classDef aws fill:#EFEAFF,stroke:#7C79E0,color:#1d1d20
    classDef store fill:#FFF3D6,stroke:#C9A227,color:#1d1d20
    class student user
    class cognito,google,cf,apigw,stateFn,labFn,codeFn,sitesFn,designFn,cardFn,labTask,runner,bench,gateway aws
    class webS3,ddb,sitesS3 store
```

| AWS service | Used for |
| --- | --- |
| **Amazon Cognito** | Google sign-in. Issues the tokens every API call must carry |
| **API Gateway (HTTP API)** | One front door with a JWT authorizer. Only signed-in students reach the backend, apart from the public live profile card |
| **AWS Lambda** | State, Lab, Code and judge, Sites, Design and Profile card functions, plus the sandboxed code runner |
| **Amazon DynamoDB** | Each student's progress, XP, streak, heatmap history, quests and game state in one item per user, plus session and profile card records |
| **Amazon S3** | The web app, published student sites, saved profile cards and the design bundle |
| **Amazon CloudFront** | HTTPS delivery of the web app, live lab streaming, live design sites and, on a separate domain, student sites |
| **Amazon ECS on Fargate** | The student's Linux computer (XFCE desktop and terminal) and the gateway that streams it |
| **Application Load Balancer** | Routes live terminal, desktop and design site traffic to the gateway |
| **Amazon EC2** | The System Design test bench that runs the live systems, started on demand and stopped when idle |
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
- The System Design test bench is one on-demand EC2 machine. It runs two live systems at once by default and stops after 20 idle minutes.
- A live system stops after 25 minutes, or after 2 minutes with nobody watching.
- Every container is deleted when its session ends.

**Security**

- Sign-in is Cognito with Google. We store no passwords, and every API call is checked by a JWT authorizer except the live profile card, which is public so GitHub can load it.
- Student programs run in a Lambda inside a VPC with no internet route and a role that can only write logs. It never sees the hidden tests.
- Published student sites live on their own CloudFront domain with a strict content policy, so a student page can never read the app's data.
- Live design sites are sandboxed by the gateway, so they cannot read the app's storage. Their access keys stay on the server.
- The web and site buckets are private and only readable through CloudFront. Secrets live in Secrets Manager.

## Tech stack

| Layer | Technology |
| --- | --- |
| **App** | React Native 0.88, Expo SDK 58, Expo Router, TypeScript |
| **UI** | react-native-svg, Reanimated, Plus Jakarta Sans, a custom design system and the Byte mascot |
| **Code editor** | CodeMirror 6 in a WebView on phones, bundled so it works offline |
| **On-device code running** | JavaScript natively, Python through Pyodide |
| **Home screen widgets** | `expo-widgets`, SwiftUI (iOS) and Jetpack Compose (Android) |
| **Certificates and profile cards** | SVG drawn in TypeScript, `expo-print` and `expo-sharing` for PDFs on phones |
| **Auth** | Amazon Cognito with Google sign-in (OAuth code flow) |
| **API** | API Gateway HTTP API with a Cognito JWT authorizer |
| **Backend compute** | AWS Lambda (Node.js 22, arm64) |
| **Database** | Amazon DynamoDB (on demand) |
| **Virtual Linux lab** | Docker, Ubuntu with XFCE (Debian when run locally), noVNC, tmux, ECS on Fargate, Application Load Balancer |
| **Safe code execution** | Isolated Lambda in a VPC with no internet route (JavaScript, Python, C, C++, Java) |
| **System design bench** | EC2 with Docker, Postgres, Redis and Nginx |
| **Hosting** | S3 and CloudFront |
| **Infrastructure as code** | AWS CloudFormation through AWS SAM |
| **Languages in the app** | English and Tamil |

## Run it yourself

You need Node 22.

```bash
npm install
npx expo start
```

Press `w` for the web app, `i` for iOS or `a` for Android, or scan the QR code with **Expo Go**. Lessons work straight away, and signing in with Google connects to our deployed AWS backend.

To run the virtual lab, Key Hunt and the System Design Lab on your own computer with Docker instead, follow [`lab-server/README.md`](lab-server/README.md).

**Android APK:** [download it](https://expo.dev/accounts/itzprodhosh/projects/learning-app/builds/42f3f8ed-117f-4fee-a83b-5e70f9b4a3e7) and share the same link with anyone. iPhone users can use Expo Go. To build your own APK:

```bash
npx eas-cli@latest build -p android --profile preview
```

The AWS stack is described in [`backend/template.yaml`](backend/template.yaml) and deployed with `backend/deploy.sh`. `backend/build-design-bundle.sh` uploads the design test bench, and `backend/deploy-web.sh` publishes the web app.

## Project structure

```
backend/          CloudFormation template, Lambda code, lab, gateway and runner images
lab-server/       Local Docker Lab API and the live System Design Lab engine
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

- The cloud features (live lab, Key Hunt, System Design Lab, publishing and profile card links) need Google sign-in.
- The linked Android APK was built before the live System Design Lab, profile cards, certificates and the terminal or desktop choice. Its System Design Lab no longer works with the backend. Use the web app or Expo Go for these until a new APK is built.
- We tested the app in the browser at phone size and ran the live Linux lab and Key Hunt against AWS. Results Day and Tatkal Booking (called as a test student), profile card publishing and terminal reconnect also passed on AWS. The signed-in System Design screen, the card sharing button, certificates and the terminal or desktop choice still need a check by hand.
- The app has not been tried on a physical phone yet, and the widget previews are renderings, not device captures.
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
