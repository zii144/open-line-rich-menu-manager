# Getting Started

Set up and use the LINE Rich Menu Editor with your own Official Account.

## Prerequisites

1. **Node.js 20+**
2. **A LINE Official Account** — [manager.line.biz](https://manager.line.biz/)
3. **A Messaging API channel** — [developers.line.biz/console](https://developers.line.biz/console/)

## Step 1: Get your channel access token

1. Open the [LINE Developers Console](https://developers.line.biz/console/)
2. Select (or create) a provider and Messaging API channel
3. Open the **Messaging API** tab
4. Under **Channel access token**, click **Issue**
5. Copy the long-lived token

## Step 2: Install and configure

```bash
npm install
cp .env.example .env.local
```

Edit `.env.local`:

```env
LINE_CHANNEL_ACCESS_TOKEN=your_actual_channel_access_token_here
NEXT_PUBLIC_APP_NAME="LINE Rich Menu Editor"
```

Never commit `.env.local`.

## Step 3: Run

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Step 4: Create a rich menu

### Image specs

- PNG or JPEG, max 1 MB
- Full: 2500×1686, 1200×810, or 1040×585
- Half: 2500×843 or 1200×405

### Flow

1. Home → **建立新選單** (`/editor`)
2. Upload the menu image
3. Set name, chat bar text, and size
4. Add areas via templates or by drawing on the canvas
5. Configure each area’s action (URI, message, postback, datetime, switch)
6. Publish

### Manage menus

- Home → **管理選單** (`/library`)
- Set default with the star action
- Edit or delete from the card actions

## Common issues

| Symptom | Fix |
| ------- | --- |
| `LINE channel access token not configured` | Add a valid token to `.env.local` and restart `npm run dev` |
| Image upload failed | PNG/JPEG, under 1 MB, matching a supported size |
| Area too small | Enlarge the area (app enforces a minimum size percentage) |
| Menu not visible in LINE | Set as default; reopen the chat; wait up to ~1 minute |

## Commands

```bash
npm run dev
npm run build
npm start
npm run lint
```

## Further reading

- [FORKING.md](./FORKING.md) — rename and rebrand for a new project
- [使用指南.md](./使用指南.md) — Traditional Chinese walkthrough
- [LINE Messaging API docs](https://developers.line.biz/en/docs/messaging-api/)
