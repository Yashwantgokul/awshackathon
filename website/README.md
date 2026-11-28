# Uptime website

The marketing site for Uptime. Next.js 16 with static export, Tailwind 4, motion and Lenis.

```bash
cd website
npm install
npm run dev      # http://localhost:4321
npm run build    # writes ./out, ready for any static host
```

| Path | What it is |
| :--- | :--- |
| `src/content/site.ts` | Every word on the site, the stages, practice paths, FAQ and the button links |
| `src/components/home/` | One file per section of the home page |
| `src/components/Phone.tsx` | The phone frame around real app screens |
| `assets/screens/` | Real app screens, captured from the app at iPhone size (393 x 852) |
| `scripts/optimize-images.mjs` | Turns `assets/` PNGs into responsive WebP in `public/img/` (runs before every build) |
| `src/lib/og.tsx` | Open Graph cards, rendered at build time for each page |

## Updating screens

Drop a new PNG into `assets/screens/` with the same name and run `npm run images`. Screens are shown with `<Phone screen="s-name" />`.

## Before you host it

- Set `NEXT_PUBLIC_SITE_URL` to the real domain when building, so canonical URLs, the sitemap and OG images point to it.
- Update `site.links` in `src/content/site.ts` once the web app has its own URL. `links.apk` already points to the EAS build page of the Android APK.
