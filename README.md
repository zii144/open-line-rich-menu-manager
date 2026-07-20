# LINE Rich Menu Editor

A web-based visual editor for creating and managing [LINE Official Account rich menus](https://developers.line.biz/en/docs/messaging-api/rich-menus-overview/), built with Next.js and TypeScript.

Fork this repo, set your own channel access token, and optionally rename the app via environment variables. See [FORKING.md](./FORKING.md).

## Features

- Visual canvas editor for tappable areas
- Image upload with client-side compression (LINE 1 MB limit)
- Action types: URI, message, postback, datetime picker, rich menu switch
- Grid templates for common layouts
- Rich menu library: list, edit, delete, set default
- Alias management for menu switching
- Message quota and delivery stats pages

## LINE Rich Menu Requirements

| Aspect Ratio | Width (px) | Height (px) |
| ------------ | ---------- | ----------- |
| Full         | 2500       | 1686        |
| Full         | 1200       | 810         |
| Full         | 1040       | 585         |
| Half         | 2500       | 843         |
| Half         | 1200       | 405         |

- **Format**: JPEG or PNG
- **File size**: Max 1 MB (after compression)
- **Max areas**: 20

## Tech Stack

- Next.js 15 (App Router)
- TypeScript
- Tailwind CSS
- Browser Canvas API for image processing

## Project Structure

```
src/
├── app/
│   ├── layout.tsx
│   ├── page.tsx                 # Home
│   ├── editor/page.tsx          # Visual editor
│   ├── library/page.tsx         # Menu library
│   ├── quota/page.tsx           # Quota & delivery stats
│   └── api/
│       ├── richmenu/            # CRUD + default + image
│       ├── richmenu-aliases/    # Alias CRUD
│       ├── quota/
│       └── delivery-stats/
├── components/
│   ├── editor/                  # Canvas, AreaEditor, …
│   └── library/                 # MenuCard
├── lib/
│   ├── app-config.ts            # Fork-friendly branding
│   ├── line-api.ts
│   ├── validators.ts
│   └── constants.ts
└── types/
    └── line.ts
```

## Environment Variables

Copy the example file and fill in your token:

```bash
cp .env.example .env.local
```

| Variable | Required | Description |
| -------- | -------- | ----------- |
| `LINE_CHANNEL_ACCESS_TOKEN` | Yes | Long-lived Messaging API channel access token |
| `NEXT_PUBLIC_APP_NAME` | No | App title / header (default: `LINE Rich Menu Editor`) |
| `NEXT_PUBLIC_APP_DESCRIPTION` | No | Meta description |

## Getting Started

```bash
npm install
cp .env.example .env.local
# Edit .env.local with your LINE channel access token
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

More detail: [GETTING_STARTED.md](./GETTING_STARTED.md) · [使用指南.md](./使用指南.md)

## Security

This app is a **single-tenant admin tool**:

- The channel access token stays on the server (never sent to the browser).
- API routes are **not authenticated by default**. Anyone who can reach the deployment can call LINE APIs as your OA.
- Do **not** expose a public deployment without putting auth in front (e.g. VPN, Cloudflare Access, Vercel Deployment Protection, or your own auth layer).

## References

- [Rich Menus Overview](https://developers.line.biz/en/docs/messaging-api/rich-menus-overview/)
- [Using Rich Menus](https://developers.line.biz/en/docs/messaging-api/using-rich-menus/)
- [Messaging API Reference](https://developers.line.biz/en/reference/messaging-api/)

## License

Use and modify for your own Official Account. Add a license file if you publish a public fork.
