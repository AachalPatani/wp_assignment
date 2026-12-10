# Test Plan: `devtask/carousel` block

- Delivered as a must-use plugin (`wp-content/mu-plugins/devtask-carousel-loader.php` and `wp-content/mu-plugins/carousel/`)

## 1. Automated checks
Run from the repository root:

| ID | Command | Expected result |
|---|---|---|
| A1 | `npm run lint:js:carousel` | 0 errors |
| A2 | `npm run lint:css:carousel` | 0 errors |
| A3 | `npm run test:unit:carousel` (or `:utils` / `:frontend`) | 2 suites, 25 unit tests pass (13 utils + 12 frontend) |
| A4 | `npm run build:carousel` | Production bundle builds with zero errors and empty `view.asset.php` dependencies |
| A5 | `php -l` on `devtask-carousel-loader.php`, `carousel.php`, `render.php`, and `tests/render-test.php` | No PHP syntax errors |
| A6 | `D:\xampp\php\php.exe wp-content/mu-plugins/carousel/tests/render-test.php` | 8 passed, 0 failed |

## 2. Manual browser verification checklist

### 2.1 Block registration & editor
1. Open **Plugins > Must-Use** and confirm **DevTask Carousel Loader** is active.
2. Create/edit a page, insert the **Carousel** block (`devtask/carousel`), and check Code Editor shows `<!-- wp:devtask/carousel ... /-->` (confirming `save()` returns `null`).
3. Add multiple slides, pick images from the Media Library, edit alt text, heading, short text, and optional button label/URL.
4. Reorder slides with **Move up** / **Move down** buttons and the `⋮⋮` drag handle; delete an empty slide (immediate) and a populated slide (requires confirmation).
5. Adjust Inspector settings: Autoplay on/off, Autoplay speed, Show arrows, Show dots, and Slides Visible (Desktop, Tablet, Mobile).

### 2.2 Frontend behavior & accessibility
1. Verify `carousel/build/carousel/view.js` is loaded only on pages containing `devtask/carousel` and not on pages without it (DevTools > Network).
2. Confirm no jQuery dependency is loaded for the block and zero console errors appear.
3. Verify Previous/Next arrows, Dot navigation, and horizontal touch swipe work.
4. Confirm keyboard navigation (`Tab`, `ArrowLeft`, `ArrowRight`) and visible focus outlines; confirm off-screen slide links have `tabindex="-1"`.
5. Enable Autoplay and confirm it advances slides automatically, pauses on mouse hover, pauses on keyboard focus inside the carousel, and stays paused when `prefers-reduced-motion: reduce` is enabled.
6. Place two carousels on the same page with different settings and confirm each operates independently.
7. Verify responsive slide counts at 1280px (desktop), 820px (tablet), and 375px (mobile) with no horizontal overflow, and confirm `<img>` tags include `loading="lazy"`.

### 2.3 Security & escaping
1. Enter `<script>alert(1)</script>` in heading/text/alt fields and `javascript:alert(1)` in button URL; verify output is escaped / unsafe URLs are stripped.
2. Access `render.php` directly via HTTP and verify it exits cleanly without errors (`ABSPATH` guard).
