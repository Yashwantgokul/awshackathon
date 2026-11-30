# AWS handoff: the live System Design Lab

**Goal:** make the new live lab work on our AWS link. Submission closes **30 Nov, 11:59 PM IST**.
Get Results Day working first. Tatkal is a bonus.

## Status: deployed on 29 Nov

Everything below is deployed from branch `design-live-aws`. The sections after this note are the original task list.

- Results Day and Tatkal ran end to end on AWS (invoking the API function as a test student): start, live site forms, crowd, redeploy, check and stop. A stopped test machine reached "live" in about 33 seconds.
- The live site worked in headless Chrome, opened directly and framed on the web address, and could not read the app's storage.
- Profile card publish and removal, and the terminal keeping its shell after a reconnect, passed on AWS.
- Differences from the notes: a sleeping machine shows as "starting" instead of asking the student to retry; app routes are rewritten by a CloudFront function, so the live site keeps its own error pages; live pages are sandboxed by the gateway.
- Still to check by hand, signed in: the System Design screen on the web address and on a phone, "Share my profile card", certificates, and the terminal or desktop choice.
- Older app builds call `/design/runs`, which no longer exists. Build the APK again.

## Where things stand (29 Nov)

- The app calls `/design/live`. The deployed API returns 404 for it and only has the old `/design/runs`.
- The new engine is [lab-server/design-live.mjs](../lab-server/design-live.mjs). The local Lab API already uses it, so [lab-server/server.mjs](../lab-server/server.mjs) is the working example to copy.
- None of the changes below are started. The new lab has not been run on AWS.

## Get the right code first

- The new lab is on branch `yg`. You should see `lab-server/design-app/scenarios/tatkal.mjs`. If you don't, the latest work has not been pushed yet.
- `main` has newer commits that `yg` does not (31 on 29 Nov). Merge the two before deploying. Expected conflicts:
  - `src/app/design/[id].tsx`: keep the live lab version.
  - `src/components/design/run-progress.tsx` and `run-report.tsx`: deleted by the live lab, edited on `main`.

## Changes

### 1. Test machine: [backend/design/design-server.mjs](../backend/design/design-server.mjs)

- Replace `createDesignRunner` (its file is deleted) with `createLiveLab` and `createLiveRoutes`.
- Create the lab with `requireKey: true`.
- Call `live.serve(...)` **before** the `x-design-access` check. A student's browser opening the live site has no access token.
- Use `live.missingImages()`, `live.cleanup()`, and `live.active()` in the idle shutdown (the old Docker label no longer applies).

### 2. Packaging: [backend/build-design-bundle.sh](../backend/build-design-bundle.sh)

- Copy `lab-server/design-live.mjs` instead of `design-runner.mjs`.

### 3. Machine start script: `UserData` in [backend/template.yaml](../backend/template.yaml)

- Build `educloud-design-app:2` (it builds `:1` today). k6 is no longer needed.
- **`UserData` runs only on an instance's first boot.** Updating the stack will not rewrite the script on the existing machine. Replace the instance, or edit `/usr/local/bin/uptime-design-start` over SSM.
- The script skips the build if the image tag already exists. After changing `design-app`, remove the image or bump the tag (also in `LIVE_IMAGES`).

### 4. API: [backend/src/design.mjs](../backend/src/design.mjs) and the template

Routes the app needs:

| Route | Body |
| --- | --- |
| `POST /design/live` | `{ scenarioId, decisions }`, returns `{ id }` |
| `GET /design/live/{id}` | |
| `DELETE /design/live/{id}` | |
| `POST /design/live/{id}/design` | `{ decisions }` |
| `POST /design/live/{id}/traffic` | `{ level }` |
| `POST /design/live/{id}/check` | |

- The machine serves the same paths under `/v1`.
- Send `studentKey` (the Cognito user id) when creating a session.
- Creating returns `token` and `proxyKey`. Store both in DynamoDB with the machine's private IP and the owner. Do not return them to the app. Send `token` to the machine as `Authorization: Bearer`.
- Live state contains `url: /live/<id>/`. Return it as the full CloudFront address (add `WEB_HOST`, as `LabFunction` does).
- Simplest way to handle a sleeping machine: start it and answer "The lab is waking up, try again in a minute." Use the machine's own session id.

### 5. Live site link: gateway and CloudFront

- In [backend/gateway/server.mjs](../backend/gateway/server.mjs), proxy all HTTP methods on `/live/<id>/...` to `http://<privateIp>:8787`, keeping the path and adding the `x-live-key` header.
- Add a `/live/*` cache behaviour in CloudFront, copied from `/terminal/*`.
- The distribution turns every 403 and 404 into `index.html`. This will also hide the live site's own error pages.
- Rebuild and push the gateway image.

## Also to deploy: virtual lab

These are separate from the System Design Lab, and quick.

- **Terminal keeps its shell after a dropped connection** (tmux, in `backend/lab`): run `./push-lab-image.sh lab` from `backend/`. Lab sessions started after the push use the new image.
  - Tested locally on amd64 only, not on AWS. Known cost: with tmux, long fast output cannot always be fully scrolled back.
  - Check: in the terminal run `cd /tmp`, turn mobile data off and on (tap Reconnect if asked), then run `pwd`. It should still say `/tmp`.
- **Terminal or desktop choice** (app only): run `backend/deploy-web.sh` once the branches are merged.

## Also to deploy: profile cards

New `CardFunction` in `template.yaml` with `backend/src/card.mjs`. Tested with stand-in AWS services only.

- Run `backend/deploy.sh` (it also builds `src/card-bundle.mjs`), then `backend/deploy-web.sh`.
- Check: `<ApiUrl>/card/000000000000000000000000.svg` should say "This card does not exist.", and `<ApiUrl>/me/card` without a login should return 401.
- Then, signed in: open Profile, tap "Share my profile card", create the links, and paste both into a test README on GitHub.
- `GET /card/{id}` is public on purpose, so GitHub can load the picture.

## Also: lesson certificates (app only)

No AWS changes. Two libraries were added (`expo-print`, `expo-sharing`), so run `npm install` after pulling and before `backend/deploy-web.sh`.

## Also: two fixes (app only)

`backend/deploy-web.sh` covers both. `main` does not have the first one fully, or the second at all.

- The home screen error about two activity entries with the same key. `main` already makes new ids unique; this also repairs ids already saved.
- The last quiz of five courses (`lx-6-3`, `git-3-3`, `srv-1-3`, `aws-3-3`, `oc-2-4`) showed "Lesson not found". Check: `<web address>/lesson/oc-2-4` opens.

## Done when

- [ ] `GET /design/live/000000000000000000000000` without a login returns 401, not 404.
- [ ] A signed-in student on the CloudFront URL can start Results Day and reach "live".
- [ ] The live site link opens on a phone and its forms submit.
- [ ] Changing a choice, changing the crowd and running the check all work.
- [ ] Stop removes the containers, and the machine shuts down after 20 idle minutes.

## Also to deploy: certificate verification

Certificates now carry an ID and a QR code that opens `GET /verify/{id}`. Two routes were added to `CardFunction` in `template.yaml`:

- `POST /me/certificate` (signed in): registers a finished lab or course, but only if the student's saved progress says it is done.
- `GET /verify/{id}` (public): the page the QR code opens.

Run `backend/deploy.sh` (it rebuilds `src/card-bundle.mjs`), then `backend/deploy-web.sh`. Check: finish a lab, open its certificate and see "Verified", then open `<ApiUrl>/verify/<the printed ID>` in a browser. Until the stack is deployed, the app shows the certificate as not verified and still lets the student download a copy.
