# Custom Gutenberg Carousel Block (`devtask/carousel`)

A custom, accessible, responsive Gutenberg carousel (slider) block implemented as a WordPress must-use (MU) plugin. Admins manage slides and layout settings in the block editor, WordPress renders the markup server-side in PHP (`save()` returns `null`), and a dependency-free vanilla JavaScript controller powers the frontend only on pages where the block is used.

---

## Table of Contents
1. [Task & Acceptance Criteria](#1-task--acceptance-criteria)
2. [End-to-End Architecture & Flow](#2-end-to-end-architecture--flow)
3. [Directory Structure & File-by-File Breakdown](#3-directory-structure--file-by-file-breakdown)
4. [Block Attributes & Data Bridge](#4-block-attributes--data-bridge)
5. [Frontend Behavior, Accessibility & Security](#5-frontend-behavior-accessibility--security)
6. [Development, Build & Testing Commands](#6-development-build--testing-commands)

---

## 1. Task & Acceptance Criteria

**Goal:** Build a custom Gutenberg carousel block (`devtask/carousel`) where an admin can add slides—each containing an image, heading, short text, and optional button link—with PHP rendering on the frontend.

| Requirement | How It Is Implemented |
|---|---|
| Add, remove, and reorder slides in editor | Card-based slide editor in `edit.js` backed by immutable helpers in `utils.js` (Move Up/Down buttons, pointer drag handle `⋮⋮`, and Delete with confirmation on populated slides) |
| Media Library image + alt text | `MediaUpload` + `MediaUploadCheck` pre-fills `imageId`, `imageUrl`, and `imageAlt` from Media Library metadata, with an editable Alt Text `TextControl` |
| Block settings | Inspector Sidebar controls for `autoplay`, `autoplaySpeed`, `showArrows`, `showDots`, and `slidesDesktop` / `slidesTablet` / `slidesMobile` |
| Arrows, dots, and touch swipe | Vanilla JS handlers for Prev/Next buttons, Tablist dots, and horizontal swipe via `PointerEvent` (`pointerdown`/`pointermove`/`pointerup`/`pointercancel`) |
| Vanilla JS & CSS (no jQuery), conditional loading | `view.js` uses only standard DOM APIs (`view.asset.php` has `dependencies => []`) and is registered via `block.json` `"viewScript"`, so WordPress enqueues it only on pages containing `devtask/carousel` |
| Keyboard accessibility & ARIA | `role="region"`, `aria-roledescription="carousel"`, slide `role="group"`, `role="tablist"`/`role="tab"` dots, `ArrowLeft`/`ArrowRight`/`Tab` navigation, `tabindex="-1"` on off-screen slide links, and `aria-live` status updates |
| Autoplay pause rules | Autoplay automatically pauses on hover (`mouseenter`), focus within the block (`focusin`), hidden browser tab (`visibilitychange`), and `prefers-reduced-motion: reduce` |
| Multiple carousels, responsive, lazy loading | Unique per-instance IDs via `wp_unique_prefixed_id()`, isolated controller state per `.wp-block-devtask-carousel` element, responsive CSS flex widths, and `loading="lazy"` on all `<img>` tags |
| Escaped output & `save()` returns `null` | `save: () => null` in `index.js`; `render.php` sanitizes/escapes all strings, attributes, and URLs via `esc_html()`, `esc_attr()`, `esc_url()`, and `get_block_wrapper_attributes()` |

---

## 2. End-to-End Architecture & Flow

```text
WordPress Boot
  └─ wp-content/mu-plugins/devtask-carousel-loader.php
       └─ requires carousel/carousel.php
            └─ init hook -> devtask_carousel_block_init()
                 └─ wp_register_block_types_from_metadata_collection( build/, build/blocks-manifest.php )
                      │
                      ├──[ Block Editor (Admin) ]──────────────────────────────────────────
                      │   Loads: build/carousel/index.js + index.css + style-index.css
                      │   • src/carousel/index.js registers edit (Edit) & save (() => null)
                      │   • src/carousel/edit.js + utils.js manage slides & sidebar settings
                      │   • Post saves ONLY serialized block comment JSON:
                      │     <!-- wp:devtask/carousel {"slides":[...], "autoplay":...} /-->
                      │
                      └──[ Frontend Page Request ]─────────────────────────────────────────
                          If page does NOT contain devtask/carousel:
                            • render.php does NOT run; view.js & style-index.css do NOT enqueue.
                          If page DOES contain devtask/carousel:
                            1. WordPress executes build/carousel/render.php per block instance
                               • Validates & escapes all slide fields and settings
                               • Generates unique ID (devtask-carousel-1, -2, ...)
                               • Outputs semantic HTML + data-* attributes + CSS custom properties
                            2. WordPress auto-enqueues build/carousel/style-index.css & view.js
                            3. view.js runs initAllCarousels() -> initCarousel(root) per block
                               • Reads data-* config, observes viewport resize, binds controls/swipe/keys
                               • Manages active slide transform, ARIA states, and autoplay timers
```

### Step-by-Step Request Lifecycle

1. **MU-Plugin Discovery**: WordPress automatically loads top-level PHP files inside `wp-content/mu-plugins/`. `devtask-carousel-loader.php` loads `carousel/carousel.php`.
2. **Block Registration (`init` hook)**: `devtask_carousel_block_init()` calls `wp_register_block_types_from_metadata_collection()` pointing to `build/` and `build/blocks-manifest.php`. WordPress reads the compiled `block.json` metadata and automatically registers:
   - `editorScript` (`build/carousel/index.js`) — loaded only in the block editor.
   - `editorStyle` (`build/carousel/index.css`) — loaded only in the block editor.
   - `style` (`build/carousel/style-index.css`) — loaded in editor and on frontend pages using the block.
   - `viewScript` (`build/carousel/view.js`) — loaded **only** on frontend pages where `devtask/carousel` is rendered.
   - `render` (`build/carousel/render.php`) — server-side render callback.
3. **Editing & Saving**: In Gutenberg, `edit.js` stores slides and settings in block attributes. Because `index.js` defines `save: () => null`, Gutenberg saves no static HTML to `post_content`—only the block attributes JSON comment.
4. **Server-Side Rendering (`render.php`)**: When a page containing the block is viewed, WordPress passes `$attributes`, `$content`, and `$block` to `render.php`. PHP filters out completely empty slides, clamps numeric settings, generates a unique ID with `wp_unique_prefixed_id( 'devtask-carousel-' )`, renders responsive lazy-loaded images, escapes all content, and emits `data-*` attributes and CSS variables (`--devtask-slides-desktop`, `--devtask-slides-tablet`, `--devtask-slides-mobile`) on the wrapper `<div>`.
5. **Frontend Hydration (`view.js`)**: When `view.js` runs on `DOMContentLoaded` (or immediately if the DOM is already ready), `initAllCarousels()` finds every `.wp-block-devtask-carousel` element and initializes an independent controller (`initCarousel(root)`) with a `data-initialized="true"` guard.

---

## 3. Directory Structure & File-by-File Breakdown

```text
wp-content/mu-plugins/
├── devtask-carousel-loader.php              # MU-plugin entry point (required by WP automatically)
└── carousel/
    ├── carousel.php                         # Registers block type from build/blocks-manifest.php
    ├── README.md                            # This documentation
    ├── TESTING.md                           # Manual & automated verification checklist
    ├── .editorconfig                        # WP coding style rules (tabs, LF)
    ├── .gitignore                           # Ignores logs, node_modules, coverage, etc.
    ├── build/                               # Compiled output generated by `npm run build:carousel`
    │   ├── blocks-manifest.php              # Block metadata collection manifest
    │   └── carousel/
    │       ├── block.json                   # Copied block metadata
    │       ├── render.php                   # Copied PHP render template
    │       ├── index.js / .css / .asset.php # Compiled editor bundle
    │       ├── style-index.css / -rtl.css   # Compiled shared/frontend styles
    │       └── view.js / .asset.php         # Compiled vanilla JS frontend bundle (0 dependencies)
    ├── tests/
    │   └── render-test.php                  # Standalone PHP unit tests for render.php (8 tests)
    └── src/carousel/                        # Source files
        ├── block.json                       # Block schema, attributes, supports, asset pointers
        ├── index.js                         # Block registration (edit + save: () => null)
        ├── edit.js                          # Gutenberg React editor UI & InspectorControls
        ├── utils.js                         # Pure editor slide CRUD & reorder helpers
        ├── render.php                       # Server-side PHP HTML renderer & escaping
        ├── view.js                          # Vanilla JS frontend carousel controller
        ├── frontend-utils.js                # Pure frontend math, responsive & autoplay helpers
        ├── style.scss                       # Frontend + shared carousel styling
        ├── editor.scss                      # Editor-only slide card & drag-handle styling
        └── test/
            ├── utils.test.js                # Jest unit tests for editor helpers (13 tests)
            └── frontend-utils.test.js       # Jest unit tests for frontend helpers (12 tests)
```

### Detailed File Reference

#### `wp-content/mu-plugins/devtask-carousel-loader.php`
- WordPress only auto-scans the root of `wp-content/mu-plugins/` (not subdirectories).
- Guards against direct access (`if ( ! defined( 'ABSPATH' ) ) exit;`) and loads `carousel/carousel.php`.

#### `wp-content/mu-plugins/carousel/carousel.php`
- Defines `devtask_carousel_block_init()` hooked to `init`.
- Registers the block collection from `__DIR__ . '/build'` and `__DIR__ . '/build/blocks-manifest.php'` using `wp_register_block_types_from_metadata_collection()`.

#### `src/carousel/block.json`
- Declares `"apiVersion": 3`, `"name": "devtask/carousel"`, `"supports": { "html": false, "align": [ "wide", "full" ] }`.
- Defines all 8 block attributes (`slides` + 7 settings) and wires `editorScript`, `editorStyle`, `style`, `viewScript`, and `render`.

#### `src/carousel/index.js`
- Imports `./style.scss`, `Edit` from `./edit`, and `metadata` from `./block.json`.
- Calls `registerBlockType( metadata.name, { edit: Edit, save: () => null } )`.

#### `src/carousel/utils.js`
Pure, immutable functions used by `edit.js`:
- `createEmptySlide()` — returns a blank slide template (`imageId: 0`, `imageUrl: ''`, `imageAlt: ''`, `heading: ''`, `text: ''`, `buttonText: ''`, `buttonUrl: ''`, `buttonNewTab: false`).
- `addSlide( slides )` — appends a new empty slide.
- `updateSlide( slides, index, fieldOrPatch, value )` — updates either one field or a partial object (used when Media Library selection updates `imageId`, `imageUrl`, and `imageAlt` atomically).
- `removeSlide( slides, index )` — removes the slide at `index` if valid.
- `reorderSlides( slides, from, to )` — moves a slide from `from` to `to`, returning the original array reference on invalid or no-op moves.
- `isSlideEmpty( slide )` — returns `true` when all slide fields are empty/unset (used to skip delete confirmation on blank slides).
- `extractMediaData( media )` — extracts `imageId`, preferred URL (`sizes.large.url` → `sizes.medium_large.url` → `sizes.full.url` → `url`), and `alt` from a WP Media Library object.

#### `src/carousel/edit.js`
- **InspectorControls**:
  - *Carousel Settings* panel: `Autoplay` toggle, `Autoplay speed (ms)` range (`1000`–`15000`, step `500`, disabled when autoplay is off), `Show arrows` toggle, `Show dots` toggle.
  - *Slides Visible* panel: `Desktop (≥ 1024px)` (`1`–`6`), `Tablet (768px – 1023px)` (`1`–`4`), `Mobile (< 768px)` (`1`–`3`).
- **Slide Editor List**:
  - Header showing slide count, configured desktop/tablet/mobile counts, and `Add Slide` button.
  - Per-slide action bar: pointer drag handle (`⋮⋮` using `onPointerDown` / `onPointerMove` / `onPointerUp` with `setPointerCapture`), `Move up` / `Move down` keyboard-accessible buttons, and `Delete` (immediate if empty, or `Confirm delete` / `Cancel` if populated).
  - Media pane: preview thumbnail, `MediaUploadCheck` + `MediaUpload` (`allowedTypes={['image']}`), `Remove image` button, and editable `Alt text` `TextControl`. Both selecting and removing an image update `imageId`, `imageUrl`, and `imageAlt` atomically via `handleUpdateSlide()`.
  - Content pane: `Heading` (`TextControl`), `Short text` (`TextareaControl`), `Button label (optional)`, `Button URL (optional)`, and `Open link in new tab` toggle (shown when `buttonUrl` is non-empty).

#### `src/carousel/render.php`
- Loops over `$attributes['slides']`, validates types, trims invalid UTF-8 (`wp_check_invalid_utf8()`), and discards slides that have no image, heading, text, or valid button.
- Returns early with no output if `$total_slides === 0`.
- Renders slide images directly from the escaped `imageUrl` as `<img class="devtask-carousel__image" src="..." alt="..." loading="lazy" decoding="async" />` (falling back to attachment `_wp_attachment_image_alt` meta if `imageAlt` was omitted).
- Strips unsafe URL protocols via `esc_url()` (e.g., `javascript:` becomes `''`) and only renders the CTA `<a>` when both `buttonUrl` and `buttonText` are non-empty; adds `target="_blank"` when `buttonNewTab` is true.
- Renders arrows when `$show_arrows && $total_slides > 1` and dot `role="tab"` buttons when `$show_dots && $total_slides > 1`.

#### `src/carousel/frontend-utils.js`
Pure functions bundled into `view.js` and tested independently in Jest:
- `DESKTOP_MIN_WIDTH = 1024`, `TABLET_MIN_WIDTH = 768`.
- `clampInt( value, fallback, min, max )` — safely parses and bounds integer `data-*` attributes.
- `getSlidesVisible( width, counts )` — picks `desktop` (`>= 1024`), `tablet` (`768–1023`), or `mobile` (`< 768`).
- `getMaxIndex( totalSlides, slidesVisible )` — returns `max( 0, totalSlides - slidesVisible )` so multi-slide views never scroll past empty space.
- `normalizeIndex( index, maxIndex, wrap )` — wraps around modulo `maxIndex + 1` (for arrows/autoplay/swipe) or clamps to `[0, maxIndex]` (for resize/dots).
- `shouldAutoplayRun( state )` — returns `true` only if `enabled && maxIndex > 0 && !isHovered && !isFocused && !prefersReducedMotion && !isDocumentHidden`.
- `getSwipeDirection( dx, dy, threshold = 40 )` — returns `1` (next), `-1` (prev), or `0` (ignore vertical scrolls or taps `< 40px`).

#### `src/carousel/view.js`
- Runs `initAllCarousels()` on `.wp-block-devtask-carousel` elements, attaching isolated state per carousel.
- Computes pixel-accurate LTR track offsets from `slides[currentIndex].offsetLeft - slides[0].offsetLeft`, and recalculates on `ResizeObserver`.
- Hides/disables arrows and dots dynamically if `maxIndex === 0` (e.g., 3 slides with `slidesDesktop = 3` on desktop, while showing them on mobile where `slidesVisible = 1`), and hides dots beyond `maxIndex`.
- Updates `aria-hidden` on slides and toggles `tabindex="-1"` / `removeAttribute('tabindex')` on `a[href], button` inside off-screen/visible slides.
- Handles `click` on arrows/dots, `keydown` (`ArrowLeft`, `ArrowRight`), `mouseenter`/`mouseleave`, `focusin`/`focusout`, `matchMedia('(prefers-reduced-motion: reduce)')` live changes, `visibilitychange`, and `PointerEvent` (`pointerdown`/`pointermove`/`pointerup`/`pointercancel`) swipe with live drag feedback.

#### `src/carousel/style.scss` & `editor.scss`
- `style.scss` defines responsive CSS variables (`--devtask-slides-visible` switching at `768px` and `1024px`), flex slide sizing `calc((100% - (var(--devtask-slides-visible) - 1) * var(--devtask-carousel-gap)) / var(--devtask-slides-visible))`, `touch-action: pan-y` on `.devtask-carousel__viewport` (allows vertical page scroll while capturing horizontal swipes), shared `@mixin devtask-focus-ring` `:focus-visible` outlines, `@media (forced-colors: active)`, and `@media (prefers-reduced-motion: reduce)`.
- `editor.scss` styles the Gutenberg slide cards, drag states (`.is-drag-source`, `.is-over`), media placeholder/thumbnail, and responsive two-column slide form.

#### Root `package.json`
Contains `:carousel` scripts pointing `--webpack-src-dir` to `wp-content/mu-plugins/carousel/src` and `--output-path` to `wp-content/mu-plugins/carousel/build`.

> **Important Note on `build/`**: The repository root `.gitignore` ignores `build/`. Whenever you clone or pull the repository into a fresh environment, run `npm install && npm run build:carousel` so `wp-content/mu-plugins/carousel/build/` exists for WordPress at runtime.

---

## 4. Block Attributes & Data Bridge

| Attribute | Type | Default | Valid Range / Format | Passed to Frontend As |
|---|---|---|---|---|
| `slides` | `array` | `[]` | Array of slide objects (`imageId`, `imageUrl`, `imageAlt`, `heading`, `text`, `buttonText`, `buttonUrl`, `buttonNewTab`) | Rendered server-side HTML in `render.php` |
| `autoplay` | `boolean` | `false` | `true` / `false` | `data-autoplay="true\|false"` |
| `autoplaySpeed` | `integer` | `5000` | `1000`–`15000` ms (step `500`) | `data-autoplay-speed` |
| `showArrows` | `boolean` | `false` | `true` / `false` | Controls rendering of `.devtask-carousel__arrow` buttons |
| `showDots` | `boolean` | `false` | `true` / `false` | Controls rendering of `.devtask-carousel__dots` tablist |
| `slidesDesktop` | `integer` | `1` | `1`–`6` (≥ 1024px) | `data-slides-desktop` & `--devtask-slides-desktop` |
| `slidesTablet` | `integer` | `1` | `1`–`4` (768px–1023px) | `data-slides-tablet` & `--devtask-slides-tablet` |
| `slidesMobile` | `integer` | `1` | `1`–`3` (< 768px) | `data-slides-mobile` & `--devtask-slides-mobile` |

---

## 5. Frontend Behavior, Accessibility & Security

- **Accessibility (WAI-ARIA Carousel Pattern)**:
  - Root: `role="region"`, `aria-roledescription="carousel"`, `aria-label="Featured slides"`.
  - Slides: `role="group"`, `aria-roledescription="slide"`, `aria-label="Slide X of Y"`; off-screen slides get `aria-hidden="true"` and their focusable descendants get `tabindex="-1"`.
  - Pagination dots: `role="tablist"` container with `role="tab"` buttons (`aria-selected`, `aria-controls`, roving `tabindex`).
  - Status live region (`.devtask-carousel__status.screen-reader-text`): `aria-live="off"` while autoplay is actively ticking (prevents screen-reader spam) and `aria-live="polite"` when paused or on manual navigation (`"Slide X of Y"` or `"Showing slides X to Y of Z"`).
- **Security**:
  - Direct file access blocked in all PHP files (`if ( ! defined( 'ABSPATH' ) ) exit;`).
  - Plain text fields (`heading`, `text`, `buttonText`) stripped of invalid UTF-8 and escaped with `esc_html()`.
  - Attributes (`id`, `alt`, `aria-*`, `data-*`) escaped via `esc_attr()` / `get_block_wrapper_attributes()`.
  - URLs (`imageUrl`, `buttonUrl`) sanitized/escaped with `esc_url()`, blocking `javascript:` / unsafe protocols.

---

## 6. Development, Build & Testing Commands

Run all commands from the repository root (`d:\xampp\htdocs\aachal\Task 1`):

```bash
npm install                   # Install @wordpress/scripts and dev dependencies
npm run start:carousel        # Development build with file watcher
npm run build:carousel        # Production build into wp-content/mu-plugins/carousel/build/
npm run lint:js:carousel      # WordPress ESLint + Prettier check
npm run lint:css:carousel     # WordPress Stylelint check on SCSS files
npm run format:carousel       # Auto-format carousel JS/JSON files
npm run test:unit:carousel          # Run all Jest unit tests (utils.test.js & frontend-utils.test.js)
npm run test:unit:carousel:utils    # Run only editor helper unit tests (13 tests)
npm run test:unit:carousel:frontend # Run only frontend helper unit tests (12 tests)
D:\xampp\php\php.exe wp-content/mu-plugins/carousel/tests/render-test.php  # Run standalone PHP tests for render.php (8 tests)
```

For the full automated & manual QA checklist, see [TESTING.md](TESTING.md).
