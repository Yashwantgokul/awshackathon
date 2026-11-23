# Uptime website

The marketing site for Uptime: a static page with no build step.

| File | What it is |
| :--- | :--- |
| `index.html` | Landing page |
| `terms.html`, `privacy.html` | Legal pages |
| `styles.css` | All styles; tokens match the app's `src/theme/tokens.ts` |
| `main.js` | Menu, scroll reveals, the typing terminal and Byte's speech bubble |
| `assets/` | Byte poses, app screenshots, stickers and pixel badges |

## Preview

```bash
cd website && python3 -m http.server 4321
```

Then open http://localhost:4321.

## Links

Buttons read their targets from `LINKS` at the top of `main.js`:

- `app`: the web version of the app (planned at `app/`).
- `apk`: the Android APK (planned at `downloads/uptime.apk`).

Update them once the web app and APK are hosted.

## Hosting

Any static host works: AWS Amplify Hosting, S3 with CloudFront, Vercel or Netlify. Upload the `website/` folder as is.
