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

## The student journey

Open EduCloud → pick a learning path → start a lesson → read the steps → launch a virtual computer → complete the task → check the work → earn XP → see progress update.

All of it works today on local data, with no backend.

## Features

- **Onboarding**: three intro slides, English or Tamil, and a choice of avatar.
- **Avatar builder**: three art styles and ten customisable parts, each with a live preview grid, plus skin, hair and clothing colours, backgrounds, shuffle and reset. The avatar earns the Main Character achievement.
- **Home dashboard**: streak, XP and level, a continue-learning card, quick actions, a daily challenge, picks for you and recent activity.
- **Learn**: search, category filters and course cards with progress.
- **Courses and lessons**: modules with completed, current and locked lessons. Lessons are conversations: the student asks, and Nila, an animated companion, answers, followed by illustrations, steps, tips and commands.
- **Quizzes**: multiple choice with instant feedback, explanations, Nila's reactions and a final score.
- **Daily quests and shop**: three daily goals with coin rewards and a quest chest. Coins buy streak freezes, Double XP and a gold avatar frame.
- **Virtual lab**: a launch sequence with error and retry, a mobile-first Linux desktop, a file manager, a practice terminal (`pwd`, `ls`, `cd`, `mkdir`, `touch`, `echo`, `whoami`, `help`, `clear`) and automatic task checking.
- **Gamification**: XP with count-up rewards, spinning gold coins, daily streaks, levels and five ranks (Bronze, Silver, Gold, Platinum, Diamond) with crests. Every module awards a pixel-art chapter badge and every course a golden badge, revealed with light rays and confetti. Thirteen achievements to unlock, from First Step to Rising Star.
- **Progress**: weekly and monthly activity charts, a GitHub-style learning heatmap of the last 12 weeks, skills and course progress.
- **Profile and settings**: a stat card for XP, rank, badges and streak, plus a coin wallet and profile editing. Settings cover language, reminders, achievement alerts, larger text, reduced motion and a demo reset. The app is intentionally light-theme only.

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

## Roadmap

See [docs/NEXT_STEPS.md](docs/NEXT_STEPS.md). Highlights:
- Nila reads her lines aloud in English and Tamil, and gives hints inside the lab.
- Weekly leagues and a real day rollover for quests and streaks.
- A premium system design lab, where students' design choices are deployed to the cloud, load-tested with k6 and scored on real latency and cost.

## Connecting the backend

Screens talk to the interfaces in `src/services/contracts.ts`. `src/services/index.ts` chooses the implementation, so swapping the mock course, progress and lab services for AWS-backed clients doesn't touch the UI. The lab's terminal and task checker are simulated on the device and never run commands on a real machine.
