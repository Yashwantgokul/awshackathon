# EduCloud

**Your first computer, in your pocket.**

EduCloud teaches practical computer skills to students who have a smartphone but little or no access to a computer. Short lessons explain one idea at a time, and when a lesson needs hands-on practice, students open a temporary Linux computer right inside the app, complete a real task, and have their work checked.

This repository holds the mobile app, built with React Native, Expo and TypeScript, and a local Docker Lab API for development. The app runs on iOS, Android and the web. Without the Lab API, the virtual lab is simulated on the device. The service layer is ready to switch to an AWS backend.

## Screenshots

| Onboarding | Pick your avatar | Home | Learn |
| :---: | :---: | :---: | :---: |
| <img src="docs/screenshots/onboarding.png" width="200"> | <img src="docs/screenshots/avatar.png" width="200"> | <img src="docs/screenshots/home.png" width="200"> | <img src="docs/screenshots/learn.png" width="200"> |

| Course | Chapter badges | Lesson | Quiz |
| :---: | :---: | :---: | :---: |
| <img src="docs/screenshots/course.png" width="200"> | <img src="docs/screenshots/course-badges.png" width="200"> | <img src="docs/screenshots/lesson.png" width="200"> | <img src="docs/screenshots/quiz.png" width="200"> |

| Progress | Learning heatmap | Profile | Achievements |
| :---: | :---: | :---: | :---: |
| <img src="docs/screenshots/progress.png" width="200"> | <img src="docs/screenshots/heatmap.png" width="200"> | <img src="docs/screenshots/profile.png" width="200"> | <img src="docs/screenshots/achievements.png" width="200"> |

### Learn with Nila

Every lesson is a conversation. The student's own avatar asks the question, and **Nila**, EduCloud's learning companion, answers. Her line types out while her mouth moves; she blinks, bobs and changes expression. She also reacts to quiz answers. Diagrams, steps and tips follow her answer.

| Student asks, Nila answers | Mid-sentence | Quiz reactions |
| :---: | :---: | :---: |
| <img src="docs/screenshots/lesson.png" width="200"> | <img src="docs/screenshots/lesson-typing.png" width="200"> | <img src="docs/screenshots/quiz-nila.png" width="200"> |

### Daily quests and the coin shop

Three quests a day pay out coins, with a bonus chest for clearing all of them. Coins buy streak freezes, Double XP boosts and a gold avatar frame.

| Daily quests | Coin shop |
| :---: | :---: |
| <img src="docs/screenshots/quests.png" width="200"> | <img src="docs/screenshots/shop.png" width="200"> |

### Build your own avatar

Students design a face that appears on their profile and across the app. Pick one of three art styles (Pop, Sketch or Doodle), then change every part one at a time: hair, eyes, brows, mouth, nose, ears, shirt, glasses, earrings and beard. Each part shows a live preview grid. You can also recolour skin, hair, glasses and clothing, pick a background, shuffle for a random look, or reset.

| Styles and parts | Every part, previewed | Colours | Background |
| :---: | :---: | :---: | :---: |
| <img src="docs/screenshots/avatar-builder.png" width="200"> | <img src="docs/screenshots/avatar-sketch.png" width="200"> | <img src="docs/screenshots/avatar-colours.png" width="200"> | <img src="docs/screenshots/avatar-background.png" width="200"> |

### The virtual lab

| Lab intro | Launching | Files | Terminal |
| :---: | :---: | :---: | :---: |
| <img src="docs/screenshots/lab.png" width="200"> | <img src="docs/screenshots/lab-launching.png" width="200"> | <img src="docs/screenshots/lab-files.png" width="200"> | <img src="docs/screenshots/lab-terminal.png" width="200"> |

| Task check | Rewards | Badge reveal |
| :---: | :---: | :---: |
| <img src="docs/screenshots/lab-verify.png" width="200"> | <img src="docs/screenshots/complete.png" width="200"> | <img src="docs/screenshots/badge-reveal.png" width="200"> |

With the Lab API running, each student gets a real Linux desktop in a private container, controlled by touch.

| Real Linux desktop |
| :---: |
| <img src="docs/screenshots/desktop-real.png" width="200"> |

### DSA Quest

A daily path from Big-O to interview problems. Short drills build up to real coding problems, which are run against public and hidden tests.

| Learning path | Trace the code | Parsons puzzle | Problem |
| :---: | :---: | :---: | :---: |
| <img src="docs/screenshots/dsa-path.png" width="200"> | <img src="docs/screenshots/dsa-lesson.png" width="200"> | <img src="docs/screenshots/dsa-parsons.png" width="200"> | <img src="docs/screenshots/dsa-problem.png" width="200"> |

| Visualise an example | Write the solution | Accepted, with rewards |
| :---: | :---: | :---: |
| <img src="docs/screenshots/dsa-visualise.png" width="200"> | <img src="docs/screenshots/dsa-code.png" width="200"> | <img src="docs/screenshots/dsa-accepted.png" width="200"> |

### Code IDE and Web Lab

Students write and run code on a phone, then build a web page and share it with a link and QR code.

| IDE | Program output | Web Lab editor | Live preview | Published site |
| :---: | :---: | :---: | :---: | :---: |
| <img src="docs/screenshots/ide-code.png" width="160"> | <img src="docs/screenshots/ide-output.png" width="160"> | <img src="docs/screenshots/web-editor.png" width="160"> | <img src="docs/screenshots/web-preview.png" width="160"> | <img src="docs/screenshots/web-live.png" width="160"> |

### Kurinji Key Hunt

A Linux wargame where each room is unlocked with real commands.

| The rooms | Real terminal | Room unlocked |
| :---: | :---: | :---: |
| <img src="docs/screenshots/hunt-trail.png" width="200"> | <img src="docs/screenshots/hunt-terminal.png" width="200"> | <img src="docs/screenshots/hunt-cleared.png" width="200"> |

### Competitive RCA

Timed incident rounds where students gather evidence, name the root cause and compare their score with simulated players.

| Round brief | Investigate | Round report |
| :---: | :---: | :---: |
| <img src="docs/screenshots/rca-brief.png" width="200"> | <img src="docs/screenshots/rca-investigate.png" width="200"> | <img src="docs/screenshots/rca-result.png" width="200"> |

### System Design Lab

Students choose a design, deploy it to practice containers and load-test it with k6.

| Scenarios | Design builder | Measured report |
| :---: | :---: | :---: |
| <img src="docs/screenshots/design-scenarios.png" width="200"> | <img src="docs/screenshots/design-builder.png" width="200"> | <img src="docs/screenshots/design-report.png" width="200"> |

## The student journey

Open EduCloud → pick a learning path → start a lesson → read the steps → launch a virtual computer → complete the task → check the work → earn XP → see progress update.

The core journey works on local data, with no backend.

## Features

- **Onboarding**: three intro slides, English or Tamil, and a choice of avatar.
- **Avatar builder**: three art styles and ten customisable parts, each with a live preview grid, plus skin, hair and clothing colours, backgrounds, shuffle and reset. The avatar earns the Main Character achievement.
- **Home dashboard**: streak, XP and level, a continue-learning card, quick actions, a daily challenge, picks for you and recent activity.
- **Learn**: search, category filters and course cards with progress.
- **Courses and lessons**: modules with completed, current and locked lessons. Lessons are conversations: the student asks, and Nila, an animated companion, answers, followed by illustrations, steps, tips and commands.
- **Quizzes**: multiple choice with instant feedback, explanations, Nila's reactions and a final score.
- **Daily quests and shop**: three daily goals with coin rewards and a quest chest. Coins buy streak freezes, Double XP and a gold avatar frame.
- **DSA Quest**: a gamified path from Big-O to interview problems. Units 1 to 3 are complete, with 12 lessons and 18 problems. Units 4 to 12 are visible but locked. Lessons mix concept cards, code tracing, drag puzzles, bug fixing and complexity questions. Problems have Run and Submit, hidden tests, three levels of hints, example animations and editorials.
- **Code IDE**: a mobile code editor for Python, C, C++, Java and JavaScript, with input, output, saved files, snippets and a coding keys bar.
- **Web Lab**: build a page with HTML, CSS and JavaScript, see a sandboxed live preview, follow four guided steps, and publish it with a link and QR code.
- **Virtual lab**: a launch sequence with error and retry, a file manager, a terminal and automatic task checking. With the Lab API, each student gets a private Linux container with a real XFCE desktop.
- **Kurinji Key Hunt**: a gamified Linux wargame where students unlock rooms using real commands.
- **Competitive RCA**: timed root-cause analysis rounds with a score, rating and percentile.
- **System Design Lab**: students choose an architecture, then Docker runs it and k6 load-tests it to measure latency, errors and estimated cost.
- **Gamification**: XP with count-up rewards, spinning gold coins, daily streaks, levels and five ranks (Bronze, Silver, Gold, Platinum, Diamond) with crests. DSA Quest adds energy, gems, crowns and a daily problem. Every module awards a pixel-art chapter badge and every course a golden badge, revealed with light rays and confetti. Nineteen achievements to unlock, from First Step to Legend.
- **Progress**: weekly and monthly activity charts, a GitHub-style learning heatmap of the last 12 weeks, skills and course progress.
- **Profile and settings**: a stat card for XP, rank, badges and streak, plus a coin wallet and profile editing. Settings cover language, reminders, achievement alerts, larger text, reduced motion and a demo reset. The main app is light-theme, and coding screens are dark.

## What runs for real today

| Area | Current behaviour |
| --- | --- |
| DSA Quest and IDE | JavaScript and Python run on the device. Python needs internet and downloads about 6 MB when first used. C, C++ and Java show labelled sample output until Judge0 is linked. |
| Web Lab | The editor and preview work on the device. Publishing needs the Lab API and serves sites at `http://<site>.localhost:8790`. |
| Virtual lab and Key Hunt | Simulated on the device by default. They use real, locked-down Docker containers when the Lab API is running. |
| System Design Lab | Needs the Lab API and Docker. |
| Competitive RCA | Runs on the device with simulated rivals. |
| Saved progress | DSA Quest progress and code files stay on the device. Other XP and course progress reset when the app restarts. |

Known gaps:

- The app has been tested in Chrome at phone size, but not yet on a physical phone.
- A published site's QR code opens only on the PC running the Lab API, until sites are hosted on AWS or shared over a trusted Wi-Fi network.
- DSA Quest's hidden tests ship inside the app until Judge0 is linked, so it has no ranked rewards yet.
- Lesson and problem content is in English. The Tamil interface text still needs review by a fluent speaker.

## Tech stack

- React Native with Expo (SDK 58) and Expo Router
- TypeScript throughout
- CodeMirror 6, bundled for offline use and hosted in a WebView on phones
- Pyodide for Python on the device
- react-native-svg for icons, illustrations and charts
- Plus Jakarta Sans
- Docker, XFCE, noVNC and k6 for the local Lab API

**Planned backend:** AWS Lambda, API Gateway, DynamoDB, S3, CloudFront, EC2 with Docker for the disposable Linux workspaces, and Judge0 for cloud code execution.

## Getting started

```bash
npm install
npx expo start
```

Then press `w` for web, `i` for the iOS Simulator or `a` for Android. You can also scan the QR code with Expo Go.

### Run the real labs

You need Docker Desktop and Node 22.

```bash
npm run lab:build            # first time, or after changing lab-server
cp .env.example .env.local   # first time
npm run lab                  # terminal 1
npx expo start               # terminal 2
```

The Lab API controls Docker, so never expose it to the internet. See [lab-server/README.md](lab-server/README.md) for limits and phone testing.

### Try the DSA Quest demo

1. Open `http://localhost:8081/dsa`, or go to **Learn > DSA Quest**.
2. Complete **Counting steps** and watch XP and the streak update.
3. Under Unit 3, tap **Know this already? Take the checkpoint**.
4. Open **Two Sum**, then use **Run** and **Submit**.

### Before committing

```bash
npx tsc --noEmit
npx expo lint
```

After changing anything in `src/editor`, rebuild the bundled editor:

```bash
npm run editor:build
```

## Project structure

```
assets/game/      Pixel art for badges, ranks and coins
lab-server/       Local Docker Lab API, desktop, design lab and site hosting
scripts/          Builds the offline code editor
src/
  app/            Screens and navigation (Expo Router)
    (tabs)/       Home, Learn, IDE, Progress, Profile
    onboarding/   Intro, language, avatar
    lab/          Virtual lab intro, launch, workspace, task check
    dsa/          DSA Quest path, lessons, problems and checkpoints
    web-lab/      Web Lab and My Sites
    hunt/         Kurinji Key Hunt
    rca/          Competitive RCA
    design/       System Design Lab
  avatar/         Avatar styles, rendering and presets
  components/     Shared UI and feature components
  data/           Courses, lessons, DSA content, achievements, user
  editor/         CodeMirror setup and generated offline bundle
  i18n/           English and Tamil interface text
  services/       Service contracts, mock, local and Docker implementations
  state/          App store (progress, XP, settings, lab session)
  theme/          Design tokens
  utils/          Shared helpers, including DSA rules and the test harness
```

## Roadmap

See [docs/NEXT_STEPS.md](docs/NEXT_STEPS.md). Highlights:
- Move site publishing, progress and accounts to AWS.
- Link Judge0 for C, C++, Java, server-side hidden tests and the DSA runtime graph.
- Add DSA Quest units 4 to 12, weekly leagues and server-side scoring.
- Nila reads her lines aloud in English and Tamil, and gives hints inside the lab.

## Connecting the backend

Screens talk to the interfaces in `src/services/contracts.ts`. `src/services/index.ts` chooses the implementation, so swapping a mock or local Docker service for an AWS-backed client doesn't touch the UI. This covers courses, labs, code running, the DSA path and judge, and site publishing.
