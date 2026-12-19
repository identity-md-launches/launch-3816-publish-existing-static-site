# Publication report: modelhub

Date: 2026-12-19 (UTC). The site name is `modelhub`.

## Summary

| | Status |
| --- | --- |
| Source | `identity-md-launches/goal-3809-build-modelhub-web-static-ipfs-deployabl` at `4056e5b3723b90ff039aa8acbc111d35b8505c88` (main), extracted with `git archive`, no changes |
| Restore, build, verify | All three passed (exit 0) with Node v22.24.0 and no `VITE_*` set |
| Verifier message | `OK: dist/ matches release/manifest.json (7 files, built from 443cab6d99c08192a59baf1bba58792fef0be670)` |
| Rebuilt `dist/` vs. committed `dist/` | Byte-identical (`diff -r` printed nothing) |
| Computed CID | `bafybeih2up7nbko4fpad6ffaixzua76mvivjk34fjskaa5blwgcoxcfckq`. This matches `release/manifest.json`. |
| Pinned | **No, not in this job.** See [Pinning and hosting](#pinning-and-hosting). |
| imd.site URL | **Not assigned yet.** `https://modelhub.imd.site/` was requested; it answered `404 "Nothing is published as modelhub.imd.site."` at 13:57 UTC |
| Gateway link | `https://gateway.pinata.cloud/ipfs/bafybeih2up7nbko4fpad6ffaixzua76mvivjk34fjskaa5blwgcoxcfckq/`. **Not working yet** (timed out, because nothing is pinned) |
| Screenshots | 12 real PNGs, made against `dist/` served locally at an origin root and under `/ipfs/<CID>/`. They are not from the published URLs. |
| Console errors, page errors | 0 and 0 in each of the 4 combinations (local serving) |

## Build and verification

These commands ran in a clean checkout of the commit above, with Node 22 (`node -v` → `v22.24.0`, npm 11.19.1) and no `VITE_` variable in the environment (`env | grep ^VITE_` printed nothing):

```
node scripts/restore.mjs   → "Validated 344 integrity-pinned package resolutions from package-lock.json."  exit 0
npm run build              → tsc --noEmit passed; vite v7.3.8 "✓ built in 1.41s"                            exit 0
node release/verify.mjs    → "OK: dist/ matches release/manifest.json (7 files, built from 443cab6d…)"      exit 0
```

The rebuild produced the same 7 files as the committed `dist/`, byte for byte (`diff -r` against a copy made before the build). The `src/`, `release/manifest.json`, `release/verify.mjs` and `dist/` files are delivered exactly as they are at `4056e5b`. Nothing was patched or minified, and no scripts or analytics were added.

Extra checks on the same tree: `npx vitest run` passed 29 test files and 704 tests.

## CID and import options

| Tool | Command | Root CID |
| --- | --- | --- |
| Repository tool | `node release/cid.mjs --car site.car` (wrote an 11-block CAR, 906,131 bytes) | `bafybeih2up7nbko4fpad6ffaixzua76mvivjk34fjskaa5blwgcoxcfckq` |
| Kubo 0.32.1, independent | `ipfs add -r --cid-version 1 --only-hash dist` | `bafybeih2up7nbko4fpad6ffaixzua76mvivjk34fjskaa5blwgcoxcfckq` (`dist` line) |

Import options: UnixFS directory, CIDv1, raw leaves, 262144-byte fixed-size chunks, sha2-256, dag-pb directory nodes. These are the Kubo defaults for `--cid-version 1`. `dist/` itself is the root, so the root lists `index.html` and `assets/` with no wrapping directory. The computed CID matches the expected CID, so there is no difference to explain.

The per-file CIDs Kubo printed:

```
bafkreia7peidsa2ob57rna7q3qz2ia7p7ex7mgvsu364ctzwjwz32mr4xe dist/assets/Markdown-CW24ZKHm.js
bafkreia76gb4ovtykelagzgtcunjjguanjynibenpvgiyxt3kyam26luge dist/assets/ccip-9nOnTjK0.js
bafkreihckww3zb5qwxt4u73rgvvz3dzizxfwzxtabh7so3wmsebl6kyuse dist/assets/content-BKaW_VT9.js
bafybeif26gotkpboxsor3vqpvgatcjlv3udw5l4v4fndegkdpjg6b4n7qa dist/assets/index-0iMyJd91.js
bafkreihymn2xidf44bcrubh4zjisi24y3fn4kmbudvceqkgulr6rix4a64 dist/assets/index-29J_XPLq.css
bafkreibieqo346rco5e27vhlkfs5akttvnxdnswokvl6aye5tkykj2ew5y dist/assets/react-ByobQcLz.js
bafkreifyuczrj7bw45iienw4iykojeocybbzqazlynwke5wkaf7w6freq4 dist/index.html
bafybeiev424pmqei33j6c2s45e4tzhr7d25xd5rnjrv646exkuj5amcwwi dist/assets
bafybeih2up7nbko4fpad6ffaixzua76mvivjk34fjskaa5blwgcoxcfckq dist
```

## Pinning and hosting

**Nothing was pinned and nothing was hosted in this job.** A computed CID is not evidence of pinning. The reasons:

- This job's machine has no pinning-service account and no long-lived IPFS node. The Kubo binary above ran with `--only-hash`, which stores and announces nothing.
- This job may not run publishing commands. Under the network's process, the platform pins the committed `dist/` and assigns the `imd.site` name after the job is accepted.

What I saw on the live URLs at 2026-12-19 13:57 UTC:

- `https://modelhub.imd.site/` → HTTP 404, body "No such site. Nothing is published as modelhub.imd.site."
- `https://gateway.pinata.cloud/ipfs/bafybeih…cfckq/` → no answer within 30–40 s (curl exit 28).
- `https://ipfs.io/ipfs/bafybeih…cfckq/` and `https://dweb.link/ipfs/bafybeih…cfckq/` → HTTP 429 "This IPFS gateway is switching to a service worker gateway only". These path gateways cannot be used for the check.

**After publication, the person publishing must still:**

1. Confirm the pin reports `bafybeih2up7nbko4fpad6ffaixzua76mvivjk34fjskaa5blwgcoxcfckq`. If it reports a different CID, the files were chunked differently. In that case, upload the CAR from `node release/cid.mjs --car site.car`.
2. Record the actual assigned URL. `https://modelhub.imd.site/` is the preferred one.
3. Re-run the same checks against the live URLs:
   `node docs/publication/capture.mjs <outDir> https://modelhub.imd.site/ https://gateway.pinata.cloud/ipfs/bafybeih2up7nbko4fpad6ffaixzua76mvivjk34fjskaa5blwgcoxcfckq/`
   This captures the 12 shots, the console and page errors, and the served-bytes comparison.

## Browser checks (done locally, before publication)

Script: [`capture.mjs`](capture.mjs), run twice with the same results. Browser: Playwright Chromium 154.0.8037.0, headless, deviceScaleFactor 1. Sepolia reads went to the default RPC `https://ethereum-sepolia-rpc.publicnode.com`, and manifests went to `https://gateway.pinata.cloud/ipfs/`. These were live network requests, not fixtures.

The same `dist/` files were served at two base URLs by a minimal Node static server on loopback:

- **root**: `http://127.0.0.1:4801/`. `dist/` is at the origin root, the same way a subdomain such as `modelhub.imd.site` serves it.
- **gateway**: `http://127.0.0.1:4802/ipfs/bafybeih2up7nbko4fpad6ffaixzua76mvivjk34fjskaa5blwgcoxcfckq/`. `dist/` is under a gateway-style subpath.

### Served files against the verified dist

For both bases, every one of the 7 manifest files was fetched over HTTP and returned 200. Each one's size and sha256 matched `release/manifest.json` (`served root true`, `served gateway true`). These checks cover the local server only. The live hosts have not been checked.

### Results per combination

| Base | Viewport | `#/` models from Sepolia | Model card | Files tab: "Manifest verified" | Console errors | Uncaught page errors | Failed requests | HTTP ≥400 | Horizontal overflow |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| root | 1280×800 | yes, 3 | yes | yes, visible | 0 | 0 | 0 | 0 | no |
| root | 390×844 | yes, 3 | yes | yes, visible | 0 | 0 | 0 | 0 | no |
| gateway | 1280×800 | yes, 3 | yes | yes, visible | 0 | 0 | 0 | 0 | no |
| gateway | 390×844 | yes, 3 | yes | yes, visible | 0 | 0 | 0 | 0 | no |

The models listed from the Sepolia registry were `e2e-test/demo-base`, `e2e-test/demo-ft` and `archive/huggingfacetb/smollm2-135m-instruct`. The heading on `#/model/0x60b4db8204edba600219df0d07243a9edca6b897717d8c58a498263a15c878ee` was `archive/huggingfacetb/smollm2-135m-instruct`. The Files view was opened by clicking the **Files** tab, which sets the hash to `…/files`. It then showed "Manifest verified. Your browser can check files under 2 GB without uploading them." No console warnings were logged.

### Screenshots

All 12 files are in [`screenshots/`](screenshots/), along with the raw record in [`capture-report.json`](screenshots/capture-report.json). Each is a viewport screenshot. The explorer shots are scrolled so the first model row is in view.

| File | URL | Viewport | Captured (UTC) |
| --- | --- | --- | --- |
| `root-1280-explorer.png` | `http://127.0.0.1:4801/#/` | 1280×800 | 2026-12-19T13:56:14.184Z |
| `root-1280-model-card.png` | `http://127.0.0.1:4801/#/model/0x60b4…78ee` | 1280×800 | 2026-12-19T13:56:16.237Z |
| `root-1280-files.png` | `http://127.0.0.1:4801/#/model/0x60b4…78ee/files` | 1280×800 | 2026-12-19T13:56:17.365Z |
| `root-390-explorer.png` | `http://127.0.0.1:4801/#/` | 390×844 | 2026-12-19T13:56:26.775Z |
| `root-390-model-card.png` | `http://127.0.0.1:4801/#/model/0x60b4…78ee` | 390×844 | 2026-12-19T13:56:28.816Z |
| `root-390-files.png` | `http://127.0.0.1:4801/#/model/0x60b4…78ee/files` | 390×844 | 2026-12-19T13:56:29.923Z |
| `gateway-1280-explorer.png` | `http://127.0.0.1:4802/ipfs/bafybeih…cfckq/#/` | 1280×800 | 2026-12-19T13:56:38.333Z |
| `gateway-1280-model-card.png` | `http://127.0.0.1:4802/ipfs/bafybeih…cfckq/#/model/0x60b4…78ee` | 1280×800 | 2026-12-19T13:56:40.382Z |
| `gateway-1280-files.png` | `http://127.0.0.1:4802/ipfs/bafybeih…cfckq/#/model/0x60b4…78ee/files` | 1280×800 | 2026-12-19T13:56:41.498Z |
| `gateway-390-explorer.png` | `http://127.0.0.1:4802/ipfs/bafybeih…cfckq/#/` | 390×844 | 2026-12-19T13:56:50.908Z |
| `gateway-390-model-card.png` | `http://127.0.0.1:4802/ipfs/bafybeih…cfckq/#/model/0x60b4…78ee` | 390×844 | 2026-12-19T13:56:52.946Z |
| `gateway-390-files.png` | `http://127.0.0.1:4802/ipfs/bafybeih…cfckq/#/model/0x60b4…78ee/files` | 390×844 | 2026-12-19T13:56:54.055Z |

## Unverified checks

- The site has not been opened through an `imd.site` URL or a public IPFS gateway, because neither serves it yet.
- No pin has been confirmed.
- The bytes served by the live hosts have not been compared with `dist/`.
- WebKit was not tested. Only Chromium was.

## Design review (Better Interface, design-critic probe)

The brief says "Website only: do not change the app's code, design or behaviour", and the verifier requires `dist/` to match the manifest byte for byte. Every finding below is therefore **recorded and not fixed**. A fix would change the bundle and the CID. All references are to the source at `4056e5b`.

The probe ran as `node .imd/reads/skills/design-critic/scripts/taste.mjs` on the export at widths 320, 390 and 1440. These checks passed: render (no script errors and no missing local files), contrast (all measured text ≥ 4.5:1, or 3:1 for large text), targets (24 controls ≥ 24 px; 9 are under the comfortable 44 px), glyphs, slogans, repetition, copy budget (42 prose words on the first screen at 390), chrome, and motion (no endless animation under reduced motion). These checks failed:

| Check | Finding | Source |
| --- | --- | --- |
| share | `dist/index.html` has a title and description but no favicon, `og:title` or `og:image` | `index.html:4-8` |
| first screen at 390 | The hero and the filters fill the first screen; the first model row starts below the fold (see the 390 explorer shot) | `src/base.css:34` (`.hero` min-height 300px), `src/base.css:71` (330px under 640px) |
| eyebrows, casing, tracking | `p.eyebrow` "OPEN MODELS · OPEN NETWORK" is tracked at 0.18em above the h1 | `src/base.css:36` |
| type sizes | 8–9 sizes in use, against a target of at most 6. The `ui.css` kit keeps 6 tokens, but `base.css` adds 9–13 px and 25/31/42/58 px one-offs | `src/base.css`, `src/ui/ui.css:2-8` |
| type faces | 4 families: Arial, system-ui, ui-monospace, Space Grotesk. Space Grotesk is not bundled, so it falls back | `src/base.css:2,46` and Arial in `src/base.css:21,38` |
| layout | The hero art's `.core` "M" is clipped by `.hero { overflow: hidden }` at 320 and 390 | `src/base.css:34,46,72` |
| colors (source review) | `explorer.css` uses the undefined `--border` and `--danger` tokens, so the `#444` and `#c0392b` fallbacks render | `src/views/explorer/explorer.css:8,10,13` |

Better Interface coverage. These source checks ran without a browser:

- **Accessibility:** focus-visible ring, forced-colors rules, 44 px kit targets, and `aria-current`/`aria-selected` tabs.
- **Layout:** 640/480/360 breakpoints, and no horizontal overflow at 320, 390, 1280 or 1440.
- **Writing:** plain copy and no em dashes.
- **Typography:** see above.
- **Colors:** see above.
- **UI states:** loading, empty and verified states seen in the browser.

The rendered checks were made in headless Chromium, as listed above. These remain limitations: no WebKit pass, no screen-reader pass, and contrast measured only by the probe.
