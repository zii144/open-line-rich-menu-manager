# API Smoke Checks

Use this checklist after configuring `.env.local` with your own `LINE_CHANNEL_ACCESS_TOKEN`.

## Quota (`GET /api/quota`)

```bash
curl http://localhost:3000/api/quota
```

Expected shape:

```json
{
  "quota": {
    "type": "limited",
    "value": 0
  },
  "consumption": {
    "totalUsage": 0
  }
}
```

`value` / `totalUsage` come from your channel — ignore the zeros above.

LINE docs:

- [Get message quota](https://developers.line.biz/en/reference/messaging-api/#get-message-quota)
- [Get consumption](https://developers.line.biz/en/reference/messaging-api/#get-consumption)

## Delivery stats (`GET /api/delivery-stats?date=YYYYMMDD`)

```bash
curl "http://localhost:3000/api/delivery-stats?date=20250101"
```

Use a past date; today’s stats often return `unready` / 「處理中」.

LINE docs:

- [Reply delivery](https://developers.line.biz/en/reference/messaging-api/#get-reply-message-delivery)
- [Push delivery](https://developers.line.biz/en/reference/messaging-api/#get-push-message-delivery)
- [Multicast delivery](https://developers.line.biz/en/reference/messaging-api/#get-multicast-message-delivery)
- [Broadcast delivery](https://developers.line.biz/en/reference/messaging-api/#get-broadcast-message-delivery)

## Rich menus

```bash
curl http://localhost:3000/api/richmenu
curl http://localhost:3000/api/richmenu-aliases
```

## Notes

- Token is read only from `LINE_CHANNEL_ACCESS_TOKEN` on the server.
- These routes are unauthenticated — run smoke tests locally or behind private network access.
- Quota page defaults to yesterday so delivery stats are more likely to be `ready`.
