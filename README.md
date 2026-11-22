# EduCloud

**Your first computer, in your pocket.**

EduCloud teaches practical computer skills to students who have a smartphone but little or no access to a computer. Short lessons explain one idea at a time, and when a lesson needs hands-on practice, students open a temporary Linux computer right inside the app, complete a real task, and have their work checked.

This repository holds the mobile frontend, built with React Native, Expo and TypeScript. It runs on iOS, Android and the web. The virtual lab is simulated on the device today, and the service layer is ready to switch to an AWS backend.

## Screenshots

| Onboarding | Pick your avatar | Home | Learn |
| :---: | :---: | :---: | :---: |
| <img src="docs/screenshots/onboarding.png" width="200"> | <img src="docs/screenshots/avatar.png" width="200"> | <img src="docs/screenshots/home.png" width="200"> | <img src="docs/screenshots/learn.png" width="200"> |

| Course | Chapter badges | Lesson | Quiz |
| :---: | :---: | :---: | :---: |
| <img src="docs/screenshots/course.png" width="200"> | <img src="docs/screenshots/course-badges.png" width="200"> | <img src="docs/screenshots/lesson.png" width="200"> | <img src="docs/screenshots/quiz.png" width="200"> |

| Progress | Profile | Achievements | Avatar builder |
| :---: | :---: | :---: | :---: |
| <img src="docs/screenshots/progress.png" width="200"> | <img src="docs/screenshots/profile.png" width="200"> | <img src="docs/screenshots/achievements.png" width="200"> | <img src="docs/screenshots/avatar-builder.png" width="200"> |

### The virtual lab

| Lab intro | Launching | Files | Terminal |
| :---: | :---: | :---: | :---: |
| <img src="docs/screenshots/lab.png" width="200"> | <img src="docs/screenshots/lab-launching.png" width="200"> | <img src="docs/screenshots/lab-files.png" width="200"> | <img src="docs/screenshots/lab-terminal.png" width="200"> |

| Task check | Rewards | Badge reveal |
| :---: | :---: | :---: |
| <img src="docs/screenshots/lab-verify.png" width="200"> | <img src="docs/screenshots/complete.png" width="200"> | <img src="docs/screenshots/badge-reveal.png" width="200"> |

## The student journey

Open EduCloud → pick a learning path → start a lesson → read the steps → launch a virtual computer → complete the task → check the work → earn XP → see progress update.

All of it works today on local data, with no backend.

## Features

- **Onboarding**: three intro slides, English or Tamil, and a choice of avatar.
- **Avatar builder**: three art styles, with every face part, colour and background customisable.
- **Home dashboard**: streak, XP and level, a continue-learning card, quick actions, a daily challenge, picks for you and recent activity.
- **Learn**: search, category filters and course cards with progress.
- **Courses and lessons**: modules with completed, current and locked lessons, plus illustrated lessons with steps, tips and commands.
- **Quizzes**: multiple choice with instant feedback, explanations and a final score.
- **Virtual lab**: a launch sequence with error and retry, a mobile-first Linux desktop, a file manager, a practice terminal (`pwd`, `ls`, `cd`, `mkdir`, `touch`, `echo`, `whoami`, `help`, `clear`) and automatic task checking.
- **Gamification**: XP with count-up rewards, spinning gold coins, daily streaks, levels and five ranks (Bronze, Silver, Gold, Platinum, Diamond) with crests. Every module awards a pixel-art chapter badge and every course a golden badge, revealed with light rays and confetti. Thirteen achievements to unlock, from First Step to Rising Star.
- **Progress, profile and settings**: weekly and monthly activity, skills, course progress, profile editing, notifications, larger text and reduced motion.

## Tech stack

- React Native with Expo (SDK 58) and Expo Router
- TypeScript throughout
- react-native-svg for icons, illustrations and charts
- Plus Jakarta Sans

**Planned backend:** AWS Lambda, API Gateway, DynamoDB, and EC2 with Docker for the disposable Linux workspaces.

## Getting started

```bash
npm install
npx expo start
```

Then press `w` for web, `i` for the iOS Simulator or `a` for Android. You can also scan the QR code with Expo Go.

Run the checks before committing:

```bash
npx tsc --noEmit
npx expo lint
```

## Project structure

```
assets/game/      Pixel art for badges, ranks and coins
src/
  app/            Screens and navigation (Expo Router)
    (tabs)/       Home, Learn, Progress, Profile
    onboarding/   Intro, language, avatar
    lab/          Virtual lab intro, launch, workspace, task check
  avatar/         Avatar styles, rendering and presets
  components/     Shared UI, dashboard, courses, lessons, lab, progress, game
  data/           Mock courses, lessons, quizzes, achievements, user
  services/       Service contracts and mock implementations
  state/          App store (progress, XP, settings, lab session)
  theme/          Design tokens
```

## Connecting the backend

Screens talk to the interfaces in `src/services/contracts.ts`. `src/services/index.ts` chooses the implementation, so swapping the mock course, progress and lab services for AWS-backed clients doesn't touch the UI. The lab's terminal and task checker are simulated on the device and never run commands on a real machine.
