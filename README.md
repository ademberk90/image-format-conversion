# Image conversion service

Node.js (Express) microservice: downloads an image from a URL, converts it to JPEG with [Sharp](https://sharp.pixelplumbing.com/), saves it locally under `OUTPUT_DIR`, and returns metadata including a public URL under `/files`.

## Requirements

- Node.js **18+** (see `.nvmrc` for a suggested version)
- npm

## Setup

```bash
cp .env.example .env
npm install
npm run build
npm start
```

Development with auto-reload:

```bash
npm run dev
```

## Configuration

| Variable | Description |
|----------|-------------|
| `PORT` | HTTP port (default `3000`) |
| `PUBLIC_BASE_URL` | Origin used in `convertedUrl` in responses (no trailing slash) |
| `OUTPUT_DIR` | Directory for converted JPEG files (default `./output`) |
| `MAX_IMAGE_BYTES` | Max download size (default 25MB) |
| `DOWNLOAD_USER_AGENT` | Optional override for HTTP downloads |
| `DOWNLOAD_REFERER` | Optional referer for strict hotlink checks |

## API

**`POST /api/v1/images/convert`**

```json
{ "imageUrl": "https://example.com/image.webp" }
```

**`GET /health`** — liveness check.

## CI

GitHub Actions runs `npm ci` and `npm run build` on push and pull requests.

## License

Private / specify your license when publishing.
