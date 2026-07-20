# Forking this project

Checklist for turning this repo into a new LINE OA rich menu tool.

## 1. Create your fork / copy

- Clone or fork the repository under a new name.
- Update the remote (`git remote set-url origin …`) to your new repo.
- Optionally rename the local folder.

## 2. Branding

| What | Where |
| ---- | ----- |
| npm package name | `package.json` → `name` |
| Display name | `.env.local` → `NEXT_PUBLIC_APP_NAME` |
| Meta description | `.env.local` → `NEXT_PUBLIC_APP_DESCRIPTION` |
| Defaults (if env unset) | `src/lib/app-config.ts` |

UI copy is Traditional Chinese (`zh-TW`) by default. Change strings in `src/app/**` and `src/components/**` if you need another locale.

## 3. Secrets

```bash
cp .env.example .env.local
```

1. Issue a **new** channel access token for **your** Messaging API channel.
2. Put it in `.env.local` as `LINE_CHANNEL_ACCESS_TOKEN`.
3. Never commit `.env.local`.
4. If you previously used a shared or leaked token, rotate it in the LINE Developers Console.

## 4. Clean client-specific data

- `data/` is gitignored except `.gitkeep`. Do not commit real `richMenuId` values.
- Replace `favicon.ico` / `public/` assets if you want custom branding.

## 5. Deploy safely

- Keep the app private or behind auth (see README Security).
- Set the same env vars on your host (Vercel, Docker, etc.).
- One deployment = one LINE channel (single-tenant).

## 6. Optional cleanup

- Remove or rewrite verification notes (`API_VERIFICATION.md`) after your own smoke tests.
- Drop Chinese-only guides if your team is English-only, or vice versa.
- Add a proper `LICENSE` before making the fork public.
