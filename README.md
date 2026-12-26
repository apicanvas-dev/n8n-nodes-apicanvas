# n8n-nodes-apicanvas

[中文说明](./README_CN.md) | **English**

Official open-source **n8n community node & ready-to-import workflow templates** for **[API Canvas](https://apihuabu.cc/?lang=en)** — **600+ unified cloud AI video, image, 2K/4K upscale & audio generation endpoints** with **instant 0-second auto-refund** on failed or rejected jobs.

## What's Included
1. **n8n Community Node (`nodes/ApiCanvas/ApiCanvas.node.ts`)**:
   - `List Models`, `Quote Cost (/v1/quote)`, `Generate Image`, `Generate Video`, `Generate Audio / Music`, and `Get Task & Download URL`
   - Built-in idempotency via `requestKey` so automated retries never double-charge
2. **Plug-and-Play Workflow JSON Templates (`workflows/`)** (works immediately in **any** n8n instance using built-in HTTP Request nodes — no custom node installation required!):
   - `workflows/01-batch-short-video-auto-refund.json`: Pick live endpoint → submit idempotent video job → poll → retrieve signed MP4 download URL
   - `workflows/02-storyboard-image-to-video-plus-bgm.json`: Parallel 2K keyframe image + instrumental cinematic BGM generation

## Quick Start (Zero-Install Template Import)
1. Sign up with Google 1-click or email at **[https://apihuabu.cc/?lang=en](https://apihuabu.cc/?lang=en)** and create an API key (`sk-hb-...`).
2. Set environment variable `API_CANVAS_KEY=sk-hb-...` in your n8n instance.
3. Import either JSON file from `workflows/` directly into n8n (**Import from File**) and run!

## Compliance & Terms
All API requests follow the [API Canvas Terms of Service](https://apihuabu.cc/?lang=en) and automated safety moderation.

## License
MIT
