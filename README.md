# PayFlow — Custom WordPress Theme & Block Integration

A custom classic WordPress theme (**PayFlow**) built completely from scratch (no starter theme, no ready-made theme, no page builder), paired with a configured **Home** front page showcasing a Hero section and all blocks built in earlier assignments (**FAQ**, **Accordion**, **Currency Converter**, and **Carousel**).

---

## Table of Contents
1. [Task & Acceptance Criteria](#1-task--acceptance-criteria)
2. [Theme & Page Architecture Overview](#2-theme--page-architecture-overview)
3. [Directory Structure & File-by-File Breakdown](#3-directory-structure--file-by-file-breakdown)
4. [Header, Menus & Dropdown Behavior](#4-header-menus--dropdown-behavior)
5. [Footer Widgets, Menu & Dynamic Copyright](#5-footer-widgets-menu--dynamic-copyright)
6. [Home Page Blocks & Content](#6-home-page-blocks--content)
7. [Scripts, Styles & Block Asset Enqueuing](#7-scripts-styles--block-asset-enqueuing)
8. [Verification & Testing Commands](#8-verification--testing-commands)

---

## 1. Task & Acceptance Criteria

**Goal:** Build a custom WordPress theme from scratch with a header, menu, and footer; create a **Home** page, set it as the static front page, and render all custom/assignment blocks on it with sample content.

| Acceptance Criterion | How It Is Implemented |
|---|---|
| Custom theme from scratch (no starter/ready-made theme, no page builder) | Hand-written classic PHP theme in `wp-content/themes/payflow/` using native WordPress template hierarchy and Gutenberg blocks. |
| Installs & activates without errors or PHP warnings (`WP_DEBUG` on) | Strict `ABSPATH` guards, `esc_html()` / `esc_attr()` / `esc_url()` escaping, proper theme hooks, and verified with `WP_DEBUG`, `WP_DEBUG_LOG`, and `php -l` with zero warnings or errors. |
| Header with logo or site title & Primary Menu editable from **Appearance > Menus**, responsive mobile menu, and dropdown | `header.php` renders `the_custom_logo()` (or SVG mark + `bloginfo( 'name' )`), a mobile `.menu-toggle` button, and `wp_nav_menu( 'primary' )` using WordPress's built-in `.menu-item-has-children` & `.sub-menu` markup. |
| Footer with widget area or menu and dynamic copyright year | `footer.php` renders two widget areas (`footer-1`, `footer-2` editable from **Appearance > Widgets**), the `footer` nav menu (`Appearance > Menus`), and `&copy; {year} {site name}` powered by `wp_date( 'Y' )`. |
| Home page set as front page with Hero + FAQ, Accordion, Currency Converter, and Carousel blocks | Published **Home** page (`page_on_front`, `show_on_front = 'page'`) rendered via `front-page.php` containing the Hero section, `devtask/carousel`, `devtask/currency-converter`, `devtask/accordion`, and `devtask/faq`. |
| Responsive on mobile, tablet, and desktop; scripts and styles enqueued properly | Mobile-first responsive rules in `assets/css/main.css` across `< 640px`, `>= 640px`, `>= 768px`, and `>= 960px` breakpoints; `style.css`, `main.css`, and `navigation.js` enqueued via `wp_enqueue_scripts`. |

---

## 2. Theme & Page Architecture Overview

```text
WordPress Request (e.g. http://localhost/aachal/Task%201/)
  ├─ wp-content/mu-plugins/
  │    ├─ devtask-faq-loader.php                -> registers devtask/faq
  │    ├─ devtask-accordion-loader.php          -> registers devtask/accordion
  │    ├─ devtask-carousel-loader.php           -> registers devtask/carousel
  │    └─ devtask-currency-converter-loader.php -> registers devtask/currency-converter
  │
  └─ wp-content/themes/payflow/
       ├─ functions.php   -> theme supports, menus, footer sidebars, asset enqueuing
       ├─ front-page.php  -> renders static front page ("Home", ID 129)
       │    ├─ get_header() -> header.php (logo/title, hamburger toggle, Primary Menu + dropdown)
       │    ├─ the_content() -> Hero + devtask/carousel + devtask/currency-converter + devtask/accordion + devtask/faq
       │    └─ get_footer() -> footer.php (brand, footer-1 & footer-2 widgets, Footer Menu, wp_date('Y'))
       └─ Other templates -> page.php, single.php, index.php, 404.php
```

---

## 3. Directory Structure & File-by-File Breakdown

### Custom Theme (`wp-content/themes/payflow/`)

| File | Purpose / What It Does |
|---|---|
| `wp-content/themes/payflow/style.css` | WordPress theme header metadata (`Theme Name: PayFlow`, `Text Domain: payflow`, version, requirements) required for WordPress to recognize and install the theme. |
| `wp-content/themes/payflow/functions.php` | Core theme setup (`payflow_setup` on `after_setup_theme`), footer widget registration (`payflow_widgets_init` on `widgets_init`), and stylesheet & script enqueuing (`payflow_enqueue_assets` on `wp_enqueue_scripts`). |
| `wp-content/themes/payflow/header.php` | Outputs HTML5 `<head>`, `wp_head()`, `wp_body_open()`, skip-to-content link, sticky `.site-header` with custom logo or SVG brand mark + site title, mobile `.menu-toggle` button, and `<nav id="primary-navigation">` rendering the `primary` menu. |
| `wp-content/themes/payflow/footer.php` | Outputs `.site-footer` with brand/tagline column, `footer-1` and `footer-2` widget areas (`dynamic_sidebar()`), `footer` nav menu (`wp_nav_menu()`), dynamic copyright year (`wp_date( 'Y' )`), and `wp_footer()`. |
| `wp-content/themes/payflow/front-page.php` | Static front page template used when **Home** is set as the front page; runs the main loop and `the_content()` with full-width/wide block alignment support. |
| `wp-content/themes/payflow/page.php` | Standard template for individual WordPress pages (renders title, `the_content()`, and `wp_link_pages()`). |
| `wp-content/themes/payflow/single.php` | Single blog post template (renders title, publish date, author, featured image, content, and next/previous post links). |
| `wp-content/themes/payflow/index.php` | Fallback template for blog home, archives, and search results, including a clean "Nothing Found" state. |
| `wp-content/themes/payflow/404.php` | Custom 404 Not Found error page with a button linking back to the Home page. |
| `wp-content/themes/payflow/assets/css/main.css` | Main responsive stylesheet: CSS custom properties, sticky header, mobile drawer (`< 960px`), desktop hover/focus dropdowns (`>= 960px`), Hero stats/buttons, Currency Converter card polish, and responsive footer grid. |
| `wp-content/themes/payflow/assets/css/editor.css` | Editor stylesheet loaded via `add_editor_style( 'assets/css/editor.css' )` so Gutenberg block typography matches the frontend. |
| `wp-content/themes/payflow/assets/js/navigation.js` | Dependency-free vanilla JavaScript (`defer`) controlling the mobile hamburger menu drawer, outside-click & `Escape` key closing, anchor-link drawer closing on mobile, and resize cleanup across `960px`. |
| `wp-content/themes/payflow/assets/images/slide-instant-transfers.svg` | Vector illustration for Carousel slide 1 (*Instant Global Transfers*). |
| `wp-content/themes/payflow/assets/images/slide-transparent-fees.svg` | Vector illustration for Carousel slide 2 (*Transparent Pricing*). |
| `wp-content/themes/payflow/assets/images/slide-bank-security.svg` | Vector illustration for Carousel slide 3 (*Bank-Grade Security*). |
| `wp-content/themes/payflow/assets/images/slide-live-rates.svg` | Vector illustration for Carousel slide 4 (*Live Market Rates*). |

### Earlier Assignment Custom Blocks (`wp-content/mu-plugins/`)

WordPress automatically loads top-level loader files from `wp-content/mu-plugins/`:

| Loader & Folder | Block Name | Purpose & Documentation |
|---|---|---|
| `devtask-faq-loader.php` → `faq/` | `devtask/faq` | Accessible FAQ accordion block using native `<details>` / `<summary>` markup with server-side PHP rendering. See [wp-content/mu-plugins/faq/README.md](wp-content/mu-plugins/faq/README.md). |
| `devtask-accordion-loader.php` → `accordion/` | `devtask/accordion` | Simple collapsible accordion block with server-side PHP rendering (`render.php`), vanilla JS toggle (`view.js`), and `allowMultiple` / `openFirst` settings. |
| `devtask-carousel-loader.php` → `carousel/` | `devtask/carousel` | Responsive multi-slide carousel with Media Library images, arrows, dots, swipe support, autoplay pause rules, and vanilla JS frontend. See [wp-content/mu-plugins/carousel/README.md](wp-content/mu-plugins/carousel/README.md). |
| `devtask-currency-converter-loader.php` → `currency-converter/` | `devtask/currency-converter` | International money transfer calculator with TypeScript initial UI and PHP SSR conversion via Frankfurter live exchange rates API. See [wp-content/mu-plugins/currency-converter/README.md](wp-content/mu-plugins/currency-converter/README.md). |

### Root Workspace Files

| File | Purpose |
|---|---|
| `package.json` / `package-lock.json` | Node scripts (`build`, `start`, `lint:js`, `lint:css`, `test:unit`, `typecheck`) using `@wordpress/scripts` to compile and test the `faq`, `accordion`, `carousel`, and `currency-converter` blocks. |
| `tsconfig.json` | TypeScript compiler configuration for `currency-converter`. |
| `jest.config.js` | Jest test runner configuration for block unit tests. |
| `wp-config.php` | Local WordPress database and debug configuration (`WP_DEBUG`). |

---

## 4. Header, Menus & Dropdown Behavior

- **Theme Menu Locations** (registered in `payflow_setup()`):
  - `primary` (**Primary Menu**) — rendered in `header.php` inside `<nav id="primary-navigation">`.
  - `footer` (**Footer Menu**) — rendered in `footer.php` under Quick Links.
- **Configured Menu Structure** (editable in **WP Admin → Appearance → Menus**):
  - `Home` → Home page
  - `Solutions` → `#carousel` *(parent item with dropdown submenu)*:
    - `Carousel Showcase` (`#carousel`)
    - `Currency Converter` (`#converter`)
    - `Transfer Guide (Accordion)` (`#accordion`)
  - `FAQ` → `#faq`
  - `Send Money` → `#converter`
- **Responsive & Accessible Behavior**:
  - **Desktop (`>= 960px`)**: Horizontal navigation bar; dropdown opens automatically on hover or keyboard focus (`:focus-within`) with a pure CSS chevron indicator.
  - **Mobile / Tablet (`< 960px`)**: Collapses into a hamburger **Menu** button (`aria-expanded`, `aria-controls="primary-navigation"`). Clicking opens the full-width navigation drawer with nested `.sub-menu` items cleanly indented; pressing `Escape` or clicking outside closes it.

---

## 5. Footer Widgets, Menu & Dynamic Copyright

- **Footer Widget Areas** (editable in **WP Admin → Appearance → Widgets**):
  - `footer-1` (**Footer Column 1**) — populated with *Contact & Support*.
  - `footer-2` (**Footer Column 2**) — populated with *Security & Compliance*.
- **Footer Menu** (`footer` location) — Quick links to `Home`, `Why PayFlow`, `Currency Converter`, `Transfer Guide`, and `FAQ`.
- **Dynamic Copyright Year** — Rendered in `footer.php` using `wp_date( 'Y' )` (with `gmdate( 'Y' )` fallback) alongside `get_bloginfo( 'name' )`, updating automatically every year.

---

## 6. Home Page Blocks & Content

The **Home** page (`front-page.php`, set via **Settings → Reading → Your homepage displays: A static page → Home**) contains five sections from top to bottom:

1. **Hero Section (`#hero`)**: Trust badge, main `<h1>` headline, intro copy, two CTA buttons (`Calculate Transfer` and `Explore Features`), and a 3-column stats strip (`80+ Supported Countries`, `< 30 sec Instant Payout Rails`, `0% Hidden FX Markup`).
2. **Carousel Block (`#carousel` — `devtask/carousel`)**: 4 sample slides (*Instant Global Transfers*, *Transparent Pricing*, *Bank-Grade Security*, *Live Market Rates*) with custom theme SVGs, arrows, dots, autoplay, and responsive visible slide counts (`3` desktop / `2` tablet / `1` mobile).
3. **Currency Converter Block (`#converter` — `devtask/currency-converter`)**: Live international currency converter (`USD` → `INR` default) with TypeScript initial render and PHP SSR conversion.
4. **Accordion Block (`#accordion` — `devtask/accordion`)**: 3 collapsible accordion items (*1. Lock In Your Live Exchange Rate*, *2. Fund Securely via Bank or Card*, *3. Track Real-Time Local Settlement*) with `openFirst: true`, `allowMultiple: false`, PHP rendering, and vanilla JS toggle.
5. **FAQ Block (`#faq` — `devtask/faq`)**: 4 expandable sample Q&A items rendered via native `<details>` / `<summary>` elements.

---

## 7. Scripts, Styles & Block Asset Enqueuing

- **Theme Assets** (`wp-content/themes/payflow/functions.php` → `payflow_enqueue_assets()`):
  - `payflow-style` (`get_stylesheet_uri()`)
  - `payflow-main` (`assets/css/main.css`, versioned with `filemtime()`)
  - `payflow-navigation` (`assets/js/navigation.js`, loaded in footer with `strategy => 'defer'` and `filemtime()` cache-busting)
- **Editor Styles**: `assets/css/editor.css` loaded via `add_editor_style()`.
- **Block Assets**: Each MU-plugin block loads its compiled `build/` assets conditionally via `block.json` (`editorScript`, `editorStyle`, `style`, `viewScript`).

---

## 8. Verification & Testing Commands

Run commands from the repository root (`d:\xampp\htdocs\aachal\Task 1`):

```powershell
# 1. Build all custom Gutenberg blocks (faq, carousel, currency-converter)
npm run build

# 2. Run Jest unit tests for custom blocks
npm run test:unit
npm run test:unit:carousel
npm run test:unit:currency-converter

# 3. Lint all PayFlow theme PHP files for syntax errors
Get-ChildItem -Path "wp-content/themes/payflow" -Filter "*.php" -Recurse | ForEach-Object { & "D:\xampp\php\php.exe" -l $_.FullName }

# 4. Run Currency Converter & Carousel PHP unit/render tests
& "D:\xampp\php\php.exe" wp-content/mu-plugins/currency-converter/tests/test-currency-converter.php
& "D:\xampp\php\php.exe" wp-content/mu-plugins/carousel/tests/render-test.php
```

### Local Site URLs (XAMPP)
- **Frontend Home Page**: `http://localhost/aachal/Task%201/`
- **WordPress Admin**: `http://localhost/aachal/Task%201/wp-admin/`
- **Menus Management**: `http://localhost/aachal/Task%201/wp-admin/nav-menus.php`
- **Widgets Management**: `http://localhost/aachal/Task%201/wp-admin/widgets.php`
