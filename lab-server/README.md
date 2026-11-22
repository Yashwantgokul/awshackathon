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

Each lab has no network, 128 MB of memory, 0.25 CPU, 64 processes and 20 MB of storage. It runs as a non-root user with no Linux capabilities and a read-only system. Commands stop after 10 seconds. Labs end after 45 minutes, or after 15 idle minutes.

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
