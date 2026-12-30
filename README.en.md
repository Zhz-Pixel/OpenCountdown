<div align="center">

<img src="docs/assets/banner.svg" alt="OpenCountdown — New Year's Eve on your TV" width="100%">

# OpenCountdown

**Turn the countdown to midnight into a celebration everyone can share.**

Live clock · New Year's countdown · QR photo sharing · Visual fireworks

[![Checks](https://github.com/Zhz-Pixel/OpenCountdown/actions/workflows/checks.yml/badge.svg?branch=main)](https://github.com/Zhz-Pixel/OpenCountdown/actions/workflows/checks.yml)
[![Latest release](https://img.shields.io/github/v/release/Zhz-Pixel/OpenCountdown?label=release&color=d4af37)](https://github.com/Zhz-Pixel/OpenCountdown/releases)
[![License MIT](https://img.shields.io/badge/license-MIT-2f9e66)](LICENSE)
[![Cloudflare Workers](https://img.shields.io/badge/Cloudflare-Workers-F38020?logo=cloudflare&logoColor=white)](https://workers.cloudflare.com/)
[![Stars](https://img.shields.io/github/stars/Zhz-Pixel/OpenCountdown?style=flat&color=d4af37)](https://github.com/Zhz-Pixel/OpenCountdown/stargazers)

[**Rehearse midnight in 15 seconds**](https://opencountdown.ciadasec.workers.dev/?k=demo-publico&ensaio=1) · [**Set up your own instance**](#quick-start) · [Português](README.md)

</div>

> [!NOTE]
> The demo room is public. Use synthetic photos only. For an actual event, deploy your own instance and share the room with trusted guests. The main branch contains the newest changes; GitHub releases are separately published snapshots.

## A New Year's Eve experience

OpenCountdown is an open-source display for a Smart TV, projector or monitor. Guests share photos from their phones while the clock runs, the host controls what appears, and everyone watches the same midnight celebration.

No mobile app installation, VPS, or computer that must remain running after deployment. A web browser and an internet connection are enough for the shared gallery.

| **TV experience** | **Phone experience** |
|---|---|
| Timezone-aware clock and countdown | Recurring QR code and multi-photo upload |
| Frames adapt to each photo's original aspect ratio | Preview, progress and individual retries |
| Memory mosaic for two or more distinct photos | JPEG, PNG and supported HEIC/HEIF conversion |
| Tap, click or remote OK/Enter to advance | Manual or optional automatic moderation |
| Animated fireworks with trails, glow and different patterns | Protected moderator recovery without deleting photos |
| Lightweight mode for less powerful devices | Browser-based access, no guest account |

## See it in action

<table>
<tr>
<td width="50%"><img src="docs/assets/contagem.jpg" alt="OpenCountdown clock and countdown" width="100%"></td>
<td width="50%"><img src="docs/assets/celebracao.jpg" alt="New Year's celebration in an earlier version" width="100%"></td>
</tr>
<tr><td align="center"><b>01 · Countdown</b></td><td align="center"><b>02 · Midnight celebration</b></td></tr>
</table>

*Real screenshots from an earlier version. The new fireworks and proportional frames are now available on the live site.*

| Experience | Live demonstration |
|---|---|
| Normal presentation | [Clock, QR and demo gallery](https://opencountdown.ciadasec.workers.dev/?k=demo-publico) |
| Midnight celebration | [45-second rehearsal](https://opencountdown.ciadasec.workers.dev/?k=demo-publico&ensaio=1) |
| Slower TVs | [Lightweight rehearsal](https://opencountdown.ciadasec.workers.dev/?k=demo-publico&ensaio=1&leve=1) |

## Navigation

[Quick start](#quick-start) · [Pre-party rehearsal](#pre-party-rehearsal) · [Photo moderation](#photo-moderation) · [Admin recovery](#admin-recovery) · [Settings](#settings) · [Smart TV](#smart-tv-tips) · [Architecture](#architecture-and-limits) · [Privacy](#privacy-and-safety) · [FAQ](#troubleshooting) · [Development](#development)

## How it works

| 01 · Set up the TV | 02 · Share the QR | 03 · Moderate | 04 · Celebrate |
|---|---|---|---|
| Open your room on the TV and enable fullscreen where supported. | The host scans first, then guests open the same QR. | Approve or reject uploads, or enable automatic approval for trusted guests. | At midnight the celebration takes priority and returns to the slideshow after 30 seconds. |

### The midnight sequence

| Time in the configured timezone | Display |
|---|---|
| Before 23:59:50 | Clock, QR, photos and mosaic in repeating cycles. |
| 23:59:50–23:59:59 | Final ten-second countdown; manual skipping is disabled. |
| 00:00:00–00:00:29 | New Year's greeting and animated Canvas fireworks, without audio. |
| From 00:00:30 | Automatic return to the presentation. |

The countdown uses the device clock and the configured time zone. Fireworks render only during the celebration; the previous SVG display remains available as a fallback on unsupported browsers or when reduced motion is requested.

## Quick start

Requirements: Git (or download the source), npm, a compatible Node.js version (`^22.22.2 || ^24.15.0 || >=26.0.0`), and a Cloudflare account for hosting. OpenCountdown is designed around free-tier infrastructure, subject to [Workers limits](https://developers.cloudflare.com/workers/platform/limits/) and [Durable Objects pricing](https://developers.cloudflare.com/durable-objects/platform/pricing/).

### 1. Run locally

```bash
git clone https://github.com/Zhz-Pixel/OpenCountdown.git
cd OpenCountdown
npm ci
npm test
npm run dev
```

Open the URL printed by Wrangler. Add `?k=local-rehearsal&ensaio=1` to rehearse the countdown after fifteen seconds. Local tests do not use the production album.

### 2. Deploy and configure recovery

Choose a unique Worker name in `wrangler.jsonc` if `open-countdown` is already in use. Do not reuse an unrelated event's storage.

```bash
npx wrangler login
npm run dry-run
npm run deploy
npx wrangler secret put MODERATOR_RESET_TOKEN
```

When prompted, enter a unique, strong random secret of at least 32 characters. Store it securely. This enables host recovery; see [Admin recovery](#admin-recovery).

### 3. Set up the TV and guests

Open your Worker's HTTPS URL on the TV, preferably with `?k=my-party`. Enable fullscreen where supported. The host must scan the QR first, then guests can join. Test a synthetic photo from a second phone, approve it, and verify the TV receives it. Remove rehearsal mode before the real event.

Use the published HTTPS URL for guests: localhost is not reachable from separate devices.

## Pre-party rehearsal

Use a separate test room, for example `/?k=family-rehearsal&ensaio=1`. The `ensaio` parameter changes the clock only; `k` separates album storage.

- [ ] Check the TV's automatic time and prevent sleep if needed.
- [ ] Have the host scan first and confirm access to the moderation panel.
- [ ] From another phone, upload two synthetic photos, one landscape and one portrait. Approve both and check the frames and mosaic.
- [ ] Click or use your remote's OK/Enter key to advance the presentation; the final countdown cannot be skipped.
- [ ] Run the rehearsal: countdown begins after about 5 seconds, midnight after 15, and regular presentation returns after 45 seconds.
- [ ] If the TV struggles, keep the same room code and add `&leve=1`.
- [ ] For the real celebration, open the actual room without `ensaio=1`.

> [!TIP]
> Example for a slower TV: `https://YOUR-WORKER.workers.dev/?k=my-party&leve=1`. A room code does not provide access control; anyone with the link can reach the room.

## Photo moderation

The first browser that opens a room's upload page takes the moderator role. By default, new uploads remain pending. Only manually or automatically approved photos are displayed on the TV.

**Host workflow**

1. Scan the QR before other guests.
2. Open **Moderação de fotos** (Photo moderation).
3. Press **Atualizar fila** (Refresh queue).
4. Use **Aprovar** (Approve) or **Recusar** (Reject); navigate through pages for more photos.

**Optional automatic approval:** in the moderator panel, select **Ativar aprovação automática** (Enable automatic approval) and confirm. New valid uploads immediately enter the TV gallery; existing pending images remain in the queue. Select **Voltar para manual** (Return to manual) to disable it. The setting is saved per room, resets to manual when the moderator is released or reset, and should only be used with trusted guests.

**Guest workflow:** choose images and tap **Enviar fotos** (Send photos). Failed images can be retried. In manual mode, wait for approval; in automatic mode, valid uploads are approved immediately.

The role belongs to a random browser token, not a verified identity. Clearing browser data or switching browsers may lose access. To hand over the role, the current moderator can press **Liberar moderação** (Release moderation) and confirm. The next browser opening the same room's upload page claims it.

## Admin recovery

Lost access to the moderator's browser or did someone scan the QR first? The recovery panel resets the role without removing any photos.

### Configure a recovery secret

In Cloudflare, open **Workers & Pages → your Worker → Settings → Variables and Secrets**. Add a **Secret** named `MODERATOR_RESET_TOKEN` with a strong random value (at least 32 characters). Save or deploy the configuration when prompted.

Alternatively, run:

```bash
npx wrangler secret put MODERATOR_RESET_TOKEN
```

Never put the secret in your repository, README, QR code or URL.

### Reset the moderator

Open the recovery panel on your own deployed Worker:

| Room | Example URL |
|---|---|
| Default room | `https://YOUR-WORKER.workers.dev/?admin=1` |
| Named room | `https://YOUR-WORKER.workers.dev/?admin=1&k=my-party` |

Replace the example domain with the real Worker URL and retain the exact same room code used on the TV.

1. Enter **Chave de recuperação** (Recovery key).
2. Press **Zerar moderador** (Reset moderator) and confirm.
3. Have the intended host scan the same room's QR again before anyone else.

The reset revokes the existing moderator, keeps the approved album **and pending queue**, restores manual approval, and allows the next browser opening the room's upload page to claim moderation. Opening the admin panel does not itself claim the moderator role.

If the panel reports that the recovery key is not configured, check the Worker secret. If the key is invalid, check the supplied value and the Worker URL.

## Settings

Edit [public/config.js](public/config.js). The countdown targets January 1 at midnight in the configured IANA timezone.

| Setting | Purpose |
|---|---|
| `targetYear` / `timeZone` | Countdown year and timezone |
| `locale` | Date and time formatting |
| `qr.intervalSeconds` / `durationSeconds` | QR interval and visibility duration |
| `visual` | Background and palette |
| `labels` | Title, subtitle and celebration text |

The default QR interval is sixty seconds and display time is fifteen seconds, subject to slide boundaries and countdown priority. Keep the root preview copy of `config.js` synchronized and redeploy to apply changes.

### URL shortcuts

| URL | Result |
|---|---|
| `/` | TV presentation |
| `/?enviar=1` | Upload and moderation |
| `/?admin=1` | Default room recovery (secret required) |
| `/?admin=1&k=my-party` | Named room recovery |
| `/?k=my-party` | Separate room album |
| `/?leve=1` | Lightweight mode |
| `/?ensaio=1` | Rehearsal after fifteen seconds (returns after ~45 s) |
| `/?k=family-rehearsal&ensaio=1` | Rehearse in a separate room |

Combine parameters with `&`, for instance `/?k=my-party&leve=1`. The QR retains the room and upload parameter only, not `admin`, `ensaio`, or `leve`.

## Smart TV tips

- Open the Worker in the TV's browser rather than mirroring the phone, if possible.
- Use lightweight mode on slower TVs. Inactive tabs pause presentation and the clock resynchronizes on return.
- Fireworks limit particle counts and adapt rendering load; lightweight mode uses smaller buffers. Canvas buffers are released at the end of the celebration.
- Frames in the single-photo view and mosaic adapt to portrait, landscape and square photos without cropping.
- Click/tap, press remote OK/Enter, right arrow or space to advance. The final countdown and celebration cannot be skipped. Buttons and links retain their own behavior.
- Test the actual TV and phones: older browsers may have limited fullscreen, WebSocket or image format support.

## Architecture and limits

```mermaid
flowchart TD
    TV["TV · clock and approved gallery"] <-->|"WebSocket / HTTP"| W["Cloudflare Worker"]
    G["Guest · upload"] --> W
    M["Moderator · approve / reject"] --> W
    A["Admin · recovery secret"] --> W
    W <-->|"Per room"| DO["Durable Object · SQLite"]
    DO --> P["Pending queue"]
    DO --> B["Approved album"]
    W --> S["Static Assets"]
```

Plain HTML, CSS and JavaScript; a Worker serves Static Assets and routes each room to its own SQLite-backed Durable Object. Moderator election and decisions are transactional. Uploads use SHA-256 deduplication, WebSocket hibernation and HTTP fallback. No cron needed for the clock, no KV or D1. QR rendering is local; HEIC conversion may load a CDN library and external fonts have fallbacks. Fireworks and transitions run client-side: animation does not call the Worker on every frame. Photo uploads and viewing still consume account quotas; monitor your Cloudflare usage.

| Application limit | Value |
|---|---|
| Photos per room | 200 total (approved + pending) |
| JPEG upload | 1.35 MB per compressed image |
| Room code | Up to 128 characters: letters, digits, `_`, `-` |
| Hosting | Cloudflare account quotas apply |

See the [full API contract](README.md#contrato-da-api) for routes, authorization headers and legacy upload behavior.

## Privacy and safety

**Room codes are not authentication.** Anyone with a room link can upload images and view approved images. In automatic mode, new valid uploads are published without review. The first browser opening the upload page can claim the role. Moderation is not a substitute for access control, identity verification or a retention policy; photos do not automatically expire.

Use trusted guests only, have the host claim the role before sharing the QR, use a hard-to-guess room code and keep personal room links private. Do not upload confidential images. Never include credentials, private photos or room links in public issues. See [SECURITY.md](SECURITY.md).

## Troubleshooting

| Symptom | What to check |
|---|---|
| QR not visible | Wait for the next cycle; slides and midnight celebration take priority. |
| Photo missing | Same room code and approved status. |
| No moderator panel | Another browser may have claimed it; use admin recovery. |
| Recovery key not configured | Set the Worker secret, not a public configuration value. |
| HEIC/HEIF cannot open | Export JPEG if the browser or converter cannot decode it. |
| Album full or photo too large | 200 total photos and 1.35 MB per JPEG. |
| TV animation stutters | Use `?leve=1` and test the TV browser directly. |
| A photo appears twice | The mosaic requires two distinct photos; normal album loops may repeat photos. Reload if your TV has an old version. |
| Fireworks are missing | Check time and rehearsal; older browsers or reduced-motion settings use the SVG fallback. |
| Rehearsal used the real album | `ensaio` changes time, not storage; use a separate `k`. |
| Wrong midnight timing | Check configured year, timezone and device clock. |

Read the [installation guide](docs/INSTALL.md) for the pre-party checklist.

## Development

```bash
npm ci
npm test
npm run dry-run
```

The current main branch has **43 automated tests**, including manual navigation, photo deduplication, proportional frames, fireworks, lightweight mode and presentation resumption. Automated tests do not replace a physical TV rehearsal.

The `public/` directory holds the TV and mobile interface; `worker.js` handles storage, moderation and real-time updates; `tests/` covers countdown, upload, QR and moderation. Root preview files mirror `public/`. Keep them synchronized when editing.

Fork the repository, create a focused branch, test changes, and submit a pull request. The main branch is protected and changes go through review and checks.

[Contributing](CONTRIBUTING.md) · [Issues](https://github.com/Zhz-Pixel/OpenCountdown/issues/new/choose) · [Changelog](CHANGELOG.md) · [Releases](https://github.com/Zhz-Pixel/OpenCountdown/releases) · [GitHub Actions](https://github.com/Zhz-Pixel/OpenCountdown/actions)

### Documentation and maintenance

| Document | Contents |
|---|---|
| [Installation guide](docs/INSTALL.md) | Deploy and pre-party checklist |
| [Contribution guide](CONTRIBUTING.md) | PR guidelines and checks |
| [Security policy](SECURITY.md) | Report a vulnerability without exposing data |
| [Changelog](CHANGELOG.md) and [releases](https://github.com/Zhz-Pixel/OpenCountdown/releases) | Published version history |
| [Third-party notices](THIRD_PARTY_NOTICES.md) | Library licenses |

## Support

OpenCountdown is free and open source. Optional contributions through [LivePix](https://livepix.gg/ciadasec) are welcome; no payment is required to use it.

## License

[MIT](LICENSE). Third-party libraries and icons retain their respective licenses; see [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md).

<div align="center">

**Make the next countdown a memory worth keeping.**

If OpenCountdown helped your celebration, consider starring the repository.

</div>
