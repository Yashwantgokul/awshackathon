# EduCloud Lab API (local Docker)

Gives each student a temporary, locked-down Linux container for the Virtual Lab and Kurinji Key Hunt.

## Run it

You need Docker Desktop and Node 22.

```bash
npm run lab:build                       # first time, or after changing this folder
cp .env.example .env.local              # first time
npm run lab                             # terminal 1
npx expo start                          # terminal 2, restart it after changing .env.local
```

Remove `EXPO_PUBLIC_LAB_API_URL` from `.env.local` to go back to the simulated lab.

## Container limits

Every lab has no network and runs as a non-root user with no Linux capabilities and a read-only system. Commands stop after 10 seconds. Labs end after 45 minutes, or after 15 idle minutes.

| Lab | Memory | CPU | Processes | Home storage |
| --- | --- | --- | --- | --- |
| Virtual Lab with desktop | 512 MB | 1 | 256 | 64 MB |
| Key Hunt | 128 MB | 0.25 | 64 | 20 MB |

## Linux desktop

The Virtual Lab runs a real XFCE desktop with a file manager, terminal, text editor, image viewer and task manager. The desktop starts when the student first opens the Desktop tab and uses about 120 MB with an app open. Two desktops can run at once by default. Change this with `LAB_MAX_DESKTOPS`.

The picture streams through `docker exec`, so the container keeps `--network none` and opens no ports. Only the viewer page served by this API can connect, and it needs a private key issued to that lab. If the desktop image is missing, labs fall back to Files and Terminal until you run `npm run lab:build`.

## System Design Lab

Each student gets a live system: private Docker networks with Postgres, an Nginx load balancer, app servers, and any Redis, workers or extra services the design needs. It is served at `/live/<id>/` while a simulated crowd uses it, and design changes are deployed to it while it runs. A system stops after 25 minutes, or after 2 minutes with nobody watching. Two can run at once by default (`LAB_LIVE_MAX`). Latency and errors are measured on small practice containers, so compare designs with each other rather than treating them as production numbers. Costs are estimates from sample cloud prices.

The AWS test bench runs the same engine (`design-live.mjs`) through `backend/design/design-server.mjs`, and allows 12 systems at once.

## Student websites

The Web Lab's Deploy button uses the same three steps planned for AWS: start, upload with signed URLs, then commit. Sites are stored in `lab-server/.sites-data/` and served at `http://<site>.localhost:8790`, a separate origin from the app.

`sites-rules.mjs` holds the file limits and phishing checks with no storage code, so the deploy Lambda can reuse it. To move to AWS, implement `SiteDeployService` against API Gateway and switch it in `src/services/index.ts`.

A QR code on `localhost` only opens on this PC. To scan it from a phone on the same trusted Wi-Fi, set `LAB_SITES_HOST=0.0.0.0` and `LAB_SITES_DOMAIN=<your-ip-with-dashes>.nip.io:8790`.

## Testing on a phone

The API only listens on localhost by default because it controls Docker. For a phone on the same trusted Wi-Fi, set a long random token on both sides:

```bash
# Server
LAB_HOST=0.0.0.0 LAB_ACCESS_TOKEN=<token> npm run lab

# .env.local
EXPO_PUBLIC_LAB_API_URL=http://<your-pc-ip>:8787
EXPO_PUBLIC_LAB_ACCESS_TOKEN=<token>
```

Do not expose this server to the internet. It is a local development tool, and shared-kernel containers need a stronger sandbox such as gVisor before hosting untrusted users.
