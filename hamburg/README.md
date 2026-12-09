# Hamburg — OpenRockets MAPLE

Target: https://hamburg.openrockets.com/

This standalone page lives in a separate directory so existing OpenRockets website and Pages settings are not affected.

## Prepare the static site

From the repository root:

```sh
python -m pip install Pillow
python hamburg/build_slides.py
```

The nine original homepage slides are converted to 64 × 36 WebP images in `hamburg/slides/`. The page preferentially loads these tiny images; without them it falls back to loading and downsampling the original images one at a time. Only the hero receives the heavy blur.

## Publish in a separate GitHub Pages repository

Create a separate repository in OpenRocketsMAPLE named `hamburg.openrockets.com`, copy `hamburg/index.html` and the generated `hamburg/slides/` to its publishing root, and configure GitHub Pages for that repository. Set the custom domain to `hamburg.openrockets.com` and add a DNS-only Cloudflare CNAME named `hamburg` pointing to `openrocketsmaple.github.io` after verifying that this is the Pages owner host. Verify domain ownership and enable HTTPS when ready. Do not change the existing root website's Pages domain.

## Shared account integration

The header markup and shared asset references are taken from the original homepage. The sign-in fallback routes to the existing OpenRockets auth start endpoint with the new domain as the return URL. Confirm the auth backend explicitly allows this exact HTTPS origin, supports the existing cross-subdomain session mechanism, and returns to the event page following a genuine sign-in. Do not weaken redirect validation or expose session tokens.

## Remaining checks

- The final workshop logo has not been provided. A hidden insertion slot is ready.
- The counter targets 28 December 2026 at 10:00 CET, the Young Hackers Day programme start, not an assigned presentation time. Workshop acceptance has not been established.
- Test mobile navigation, logged-in and logged-out account states, footer links, contrast, keyboard navigation and real countdown animation on the deployed host.
- The source homepage references shared header CSS/JS; their availability on the live domain and visual parity must be tested in a browser.
- DNS and Pages have not been configured by this branch.
