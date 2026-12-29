<div align="center">

<img src="docs/assets/banner.svg" alt="OpenCountdown — New Year's Eve on your TV" width="100%">

# OpenCountdown

**A self-hosted New Year's Eve countdown and shared photo display for Smart TVs.**

[Português](README.md) · [Installation](docs/INSTALL.md) · [Contributing](CONTRIBUTING.md) · [MIT license](LICENSE)

</div>

Display a clock and photo slideshow on your TV, invite trusted guests to upload photographs through a recurring QR code, and celebrate the last ten seconds before midnight with a visual fireworks finale. Guests use their phone browser; no app installation is required.

## Features

- Configurable year, IANA timezone, colors, labels and QR timing.
- Locally generated QR code that returns throughout the slideshow.
- JPEG uploads, including browser-supported PNG and HEIC/HEIF conversion.
- Uncropped photos, upload queue, retry, priority for newly approved photos and live WebSocket updates.
- Per-room moderation: the first phone takes the role, approves/rejects photos and may release the role. Only approved photos reach the TV.
- Ten-second fullscreen countdown, thirty-second celebration and automatic return.
- Lightweight display mode and a rehearsal mode.

## Real screenshots

**New Year's countdown**

![OpenCountdown clock and countdown](docs/assets/contagem.jpg)

**Midnight celebration (rehearsal mode)**

![New Year's celebration with golden fireworks](docs/assets/celebracao.jpg)

## Quick start

Requires Node.js 22.22.2+ (LTS 22), 24.15+ (LTS 24) or 26+, npm and a Cloudflare account for hosting.

```bash
git clone https://github.com/Zhz-Pixel/OpenCountdown.git
cd OpenCountdown
npm ci
npm test
npm run dev
```

To deploy an independent Worker:

```bash
npx wrangler login
npm run deploy
```

Choose a unique Worker name if `open-countdown` already exists. Open its HTTPS URL on the TV. The host scans the QR first to become moderator, then guests upload photographs.

## Settings and routes

Edit `public/config.js` to change `targetYear`, `timeZone`, `locale`, `qr`, `visual` and `labels`. The resulting countdown is to January 1 at midnight in that timezone.

| Route | Purpose |
|---|---|
| `/` | TV presentation |
| `/?enviar=1` | Photo upload and moderator panel |
| `/?admin=1&k=my-party` | Host recovery (secret required) |
| `/?k=my-party` | Separate room album |
| `/?leve=1` | Lightweight mode |
| `/?ensaio=1` | Rehearsal after fifteen seconds |

The defaults are a sixty-second QR interval and fifteen-second display time, subject to slide boundaries. The countdown has priority.

## Architecture and privacy

The frontend is plain HTML, CSS and JavaScript. Cloudflare Workers serves Static Assets, routes each room to a SQLite-backed Durable Object and distributes album updates over WebSockets with an HTTP fallback. Photos are uploaded as JPEG, limited to 1.35 MB each and 200 per room. Account quotas also apply; review the official [Workers limits](https://developers.cloudflare.com/workers/platform/limits/) and [Durable Objects pricing](https://developers.cloudflare.com/durable-objects/platform/pricing/).

**Room codes are not authentication.** Anyone with a room link can view approved photos or upload pending photos. The first phone that opens the QR becomes the moderator; this is not verification of a physical identity. Pending images require the moderator's random device token. No login or automatic expiration; claim the role before sharing the QR. Share only with trusted guests, use a separate deployment when needed, and never include private photos or credentials in public issue reports.

To recover moderation, configure a strong secret (at least 32 characters) named `MODERATOR_RESET_TOKEN` in Worker Variables and Secrets, then open `/?admin=1&k=my-party`. A moderator can also release the role from the phone panel. Reset preserves both the approved album and pending queue. The next device opening the QR claims the role. Keep the secret out of URLs and source code. See the [full API contract](README.md#contrato-da-api).

QR rendering is local; HEIC conversion can require an external CDN library, and the interface optionally loads external fonts. The app does not include third-party audio.

## Contributing and license

Run `npm test` and `npm run dry-run` before proposing changes. Keep root preview copies and `public/` in sync. See [CONTRIBUTING.md](CONTRIBUTING.md), [SECURITY.md](SECURITY.md), [CHANGELOG.md](CHANGELOG.md), [MIT license](LICENSE) and [third-party notices](THIRD_PARTY_NOTICES.md).

## Support the project

OpenCountdown is free and open source. Optional contributions can help support development via [LivePix](https://livepix.gg/ciadasec). No payment is required to use the project.
