# MixKit — Concrete, Brick & Plaster, Weighed Right

Material estimator for home construction in India: cement bags, sand, aggregate, bricks, mortar, plaster and floor tiles — with rupee costs at your local prices. Free, no signup, saved only on your device.

**Live:** https://abhiramunni.github.io/mixkit/

## Tools
- Concrete estimator (M10–M25 nominal mixes, dry-volume factor 1.54, wastage, water guide)
- Brick wall estimator (modular 19×9×9 cm brick, openings, 1:4 / 1:6 mortar)
- Plaster estimator (12/15/20 mm, per-100-sq-ft rule)
- Floor tile estimator (tiles, boxes, skirting length)
- Editable local prices, saved estimates and a copyable shopping list
- Curing timeline, pour-day checklist, grade table and plain-language guides

## How it works
Single-page app (`index.html`) plus two photos. No backend, no account, no tracking. State lives in `localStorage` under `mixkit_v1`.

## Run locally
Open `index.html` in any browser.

## QA
34/34 headless jsdom assertions, `node --check` clean, zero uncaught JS errors.

## Disclaimer
Estimates use standard nominal-mix maths. Confirm quantities with your mason or engineer; never design structural work from an estimator.

## Licence
MIT — see LICENSE.
Built as part of a daily one-app-a-day series.
