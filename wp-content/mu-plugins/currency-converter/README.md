# Currency Converter Block (`devtask/currency-converter`)

## 1. Task Overview & Requirements

**Goal:** Build a custom WordPress Gutenberg block named `devtask/currency-converter` for international money transfer currency conversions, where the initial form is rendered in TypeScript, exchange rates are fetched server-side, and conversions are processed and rendered via PHP Server-Side Rendering (SSR).

### Functional Requirements Covered

1. **Block Registration**
   - Registers custom block `devtask/currency-converter` (`devtask/currency-converter` in the **Widgets** category of the Gutenberg inserter).
   - Displays a functional interactive preview inside the Gutenberg editor.
   - Uses dynamic PHP rendering (`render.php`) for the frontend block mount and server-side PHP template rendering (`templates/calculator.php`) for currency conversions.
2. **Currency Converter Form & Results**
   - **Send From**: Country/currency dropdown (e.g., `United States - USD`).
   - **Amount**: Numeric/decimal input field.
   - **Send To**: Country/currency dropdown (e.g., `India - INR`).
   - **Convert**: Button that submits the conversion to the server.
   - Displays after conversion: **Converted amount**, **Source & destination countries/currencies**, **Exchange rate used**, and **Rate date**.
3. **Currency Conversion Functionality**
   - Fetches the latest exchange rate server-side from the Frankfurter API (`https://api.frankfurter.dev/v2/rate/{from}/{to}`).
   - Handles decimal values and rounds/formats amounts according to each currency's ISO 4217 minor-unit precision (`0` decimals for `JPY`/`KRW`, `3` for `KWD`, `2` for others).
4. **Input Validation & Error Handling**
   - Rejects and shows user-friendly messages for:
     - Empty or whitespace-only amount
     - Zero amount (`0`, `0.00`)
     - Negative amount
     - Invalid or non-numeric amount (e.g., `abc`)
     - Same source and destination currency
     - Unsupported currency code
     - External exchange rate API HTTP failure
     - Invalid / malformed / unexpected API response
     - Network timeout or connection failure (both server-side PHP and browser `fetch`)
5. **Frontend UI, UX & Security**
   - Responsive card layout across desktop, tablet, and mobile devices.
   - Loading indicator (`Fetching exchange rate…` / `Converting…`) while requests are in flight.
   - Duplicate submission prevention while a request is in progress.
   - Full support for multiple block instances on the same page using unique DOM ID prefixes.
   - WordPress sanitization, escaping (`esc_html`, `esc_attr`, `selected`), allow-list currency validation, and zero unnecessary third-party dependencies.

---

## 2. Why PHP + TypeScript (`.php` vs `.tsx`)?

- **PHP files** run on the **WordPress server**: registering the block, outputting the dynamic block mount (`render.php`), calling the external exchange rate API safely (without exposing API calls or logic in client JS), validating inputs, calculating conversions, and rendering the final PHP HTML template.
- **TypeScript / React files (`.ts`, `.tsx`)** run in the **browser**:
  - Gutenberg blocks always use JS/TS + React in the editor (`index.tsx`, `edit.tsx`) because the WordPress block editor runs client-side in React.
  - Because this task requires the initial frontend form to be rendered with TypeScript, React components using JSX use the `.tsx` extension (`form.tsx`, `view.tsx`, `edit.tsx`, `index.tsx`).
  - During `npm run build`, `@wordpress/scripts` compiles `.tsx` and `.scss` files into browser-ready `build/currency-converter/*.js` and `*.css` assets.

---

## 3. File-by-File Architecture & When Each File Runs

### Loader & Main Plugin Entry
| File | When It Runs | Purpose |
| :--- | :--- | :--- |
| `wp-content/mu-plugins/devtask-currency-converter-loader.php` | On every WordPress boot | WordPress auto-loads `.php` files in the `mu-plugins/` root. This file loads `currency-converter/currency-converter.php`. |
| `wp-content/mu-plugins/currency-converter/currency-converter.php` | Immediately after loader | Includes all files in `includes/` and registers `devtask/currency-converter` on `init` from `build/blocks-manifest.php`. |

### PHP Backend (`wp-content/mu-plugins/currency-converter/includes/` & `templates/`)
| File | When It Runs | Purpose |
| :--- | :--- | :--- |
| `includes/currencies.php` | Block render & REST conversion | Returns the 16 supported currencies (`USD`, `INR`, `EUR`, `GBP`, `JPY`, `AUD`, `CAD`, `CHF`, `CNY`, `SGD`, `NZD`, `ZAR`, `SEK`, `KRW`, `AED`, `KWD`) with country, name, symbol, and `decimals`. Acts as the single source of truth for dropdowns and validation. |
| `includes/class-devtask-rates-client.php` | On conversion (`POST /convert`) | `Devtask_Rates_Client::get_rate($from, $to)` checks WordPress transient cache `devtask_cc_rate_{FROM}_{TO}` (`HOUR_IN_SECONDS` TTL). On cache miss, calls `https://api.frankfurter.dev/v2/rate/{from}/{to}` via `wp_remote_get()` (5s timeout), detects timeouts (`rates_timeout`), connection failures (`rates_unreachable`), HTTP errors (`rates_api_failure`), and malformed/invalid responses (`rates_invalid_response`). |
| `includes/class-devtask-currency-converter.php` | On conversion (`POST /convert`) | `Devtask_Currency_Converter` runs `validate()` (currency allow-list, different currencies, numeric positive amount), calls `Devtask_Rates_Client::get_rate()`, calculates `round(amount * rate, decimals)`, and formats amounts (`format_money()`) and exchange rate (`format_rate()`). |
| `includes/render-template.php` | On conversion (`POST /convert`) | `devtask_cc_get_card_html()` prepares defaults and captures `templates/calculator.php` output via `ob_start()` / `ob_get_clean()`. |
| `includes/rest-route.php` | `rest_api_init` & `POST /wp-json/devtask/v1/convert` | Registers the public REST route (`devtask_cc_register_route`) and handles conversion requests (`devtask_cc_handle_convert`), returning rendered PHP SSR card HTML in `{ html }` for both successes and validation/API errors. |
| `templates/calculator.php` | On conversion (`POST /convert`) | The PHP SSR HTML template (`Currency Converter — Rendered by PHP`) containing the `<form>`, fields, and feedback/result/error markup. |

### Block Source (`wp-content/mu-plugins/currency-converter/src/currency-converter/`)
| File | When It Runs | Purpose |
| :--- | :--- | :--- |
| `block.json` | Build time & block registration | Defines block name (`devtask/currency-converter`), `apiVersion: 3`, category (`widgets`), icon (`money-alt`), and asset pointers (`index.js`, `view.js`, `render.php`, `style-index.css`, `index.css`). |
| `index.tsx` | Gutenberg editor load | Calls `registerBlockType( metadata, { edit: Edit } )` so the block appears in the inserter. |
| `edit.tsx` | Gutenberg editor canvas | Mounts `mountCurrencyConverter()` into a container ref so editors get a live functional preview inside the block editor. |
| `render.php` | Frontend page render (PHP) | Generates a unique prefix via `wp_unique_id( 'devtask-cc-' )` and writes `restUrl`, `currencies`, `defaultFrom`, `defaultTo`, and `idPrefix` into the block wrapper's `data-config` attribute for TypeScript to mount into. |
| `view.tsx` | Frontend `DOMContentLoaded` | Finds all `.wp-block-devtask-currency-converter[data-config]` elements on the page, validates config with `parseConfig()`, and calls `mountCurrencyConverter()` per block instance. |
| `config.ts` | Frontend mount | `parseConfig()` safely parses and validates the `data-config` JSON string so malformed attributes cannot crash the UI. |
| `types.ts` | TypeScript compile time | Defines `CurrencyOption`, `ConverterConfig`, `ConversionResult`, and `ConvertResponse`. |
| `form.tsx` | Frontend & Gutenberg editor | Exports `<CurrencyConverterForm />` (`Currency Converter — Rendered by TypeScript`) and `mountCurrencyConverter()`. Handles form state, duplicate-submit guard, 10-second `AbortController` timeout, and unmounts React to replace the container with PHP template HTML (`Currency Converter — Rendered by PHP`) upon conversion. |
| `style.scss` | Frontend & Gutenberg editor | Card, form, button, feedback, result, and responsive mobile styles. |
| `editor.scss` | Gutenberg editor only | Editor-specific input/select sizing rules. |

### Tests & Build Config
| File | Purpose |
| :--- | :--- |
| `tests/test-currency-converter.php` | WordPress + PHP CLI integration tests (35 assertions). |
| `src/currency-converter/test/config.test.js` | Jest unit tests for `parseConfig` (4 tests). |
| `package.json` | Build, watch, format, lint, typecheck, and test scripts. |
| `tsconfig.json` | TypeScript compiler configuration (`strict: true`, `noEmit: true`). |
| `jest.config.js` | Jest + Babel configuration with `@babel/preset-typescript`. |

---

## 4. Full End-to-End Execution Flow

```text
1. Page Load (Server - PHP mount container)
   render.php
     ├── Reads supported currencies from includes/currencies.php
     ├── Generates unique idPrefix via wp_unique_id('devtask-cc-')
     └── Outputs <div class="wp-block-devtask-currency-converter" data-config="...">

2. Browser Mounts TypeScript Form
   view.tsx -> config.ts (parseConfig) -> form.tsx (mountCurrencyConverter)
     ├── Renders <CurrencyConverterForm /> in TypeScript/React
     └── User sees heading: "Currency Converter — Rendered by TypeScript"

3. User Clicks "Convert"
   form.tsx (handleSubmit -> fetchConvertedHtml)
     ├── Checks isSubmitting.current (prevents duplicate submissions)
     ├── Disables inputs/button, shows "Converting…" & "Fetching exchange rate…"
     └── Sends POST /wp-json/devtask/v1/convert { amount, from, to, idPrefix }

4. Server Processes Conversion (PHP)
   rest-route.php (devtask_cc_handle_convert)
     ├── Sanitizes inputs
     ├── Devtask_Currency_Converter::convert() validates amount & currencies
     ├── Devtask_Rates_Client::get_rate() checks transient cache or calls:
     │     GET https://api.frankfurter.dev/v2/rate/{from}/{to}
     ├── Calculates rounded result + formatted strings
     └── Renders templates/calculator.php via devtask_cc_get_card_html()
         and returns JSON { html: "<div class='devtask-cc'>...</div>", ... }

5. TypeScript Replaces Form with PHP Template
   form.tsx (mountCurrencyConverter)
     ├── Unmounts the initial TypeScript React root (root.unmount())
     ├── Sets container.innerHTML = html (server-rendered PHP template)
     ├── User now sees heading: "Currency Converter — Rendered by PHP"
     │   along with converted amount, source/destination currencies, rate & date
     └── Attaches a submit listener on the PHP <form> using FormData so
         subsequent clicks disable the button and replace with fresh PHP HTML
```

---

## 5. Build, Lint & Typecheck Commands

Run all commands from the repository root (`d:\xampp\htdocs\aachal\Task 1`):

```bash
# Install Node dependencies (first time only)
npm install

# Production build (compiles TS/React/SCSS and copies block.json & render.php to build/)
npm run build

# Development watch mode (auto-rebuilds on file changes)
npm start

# TypeScript strict type checking
npm run typecheck

# Format JS/TS files with Prettier
npm run format

# Lint JS/TS and SCSS
npm run lint:js
npm run lint:css
```

---

## 6. Running Automated Tests

### Jest Unit Tests (TypeScript `config.ts`)
```bash
npm run test:unit
```
Runs `src/currency-converter/test/config.test.js` (verifies valid config parsing, empty/undefined input, malformed JSON, and missing fields).

### PHP & WordPress Integration Tests
```bash
npm run test:php
```
*(If `php` is not in your Windows `PATH`, run directly with XAMPP's PHP binary:)*
```powershell
d:\xampp\php\php.exe wp-content/mu-plugins/currency-converter/tests/test-currency-converter.php
```
Verifies (35 assertions):
- `devtask/currency-converter` block registration and `/devtask/v1/convert` REST route registration
- Initial block wrapper output (before conversion) and unique ID prefixes across multiple block instances
- Validation errors: empty, whitespace, zero, negative, non-numeric, same currency, unsupported source/destination
- Mocked Frankfurter API errors: timeout, connection failure, HTTP 500, malformed JSON, non-positive rate
- Decimal precision, JPY 0-decimal rounding, transient cache reuse, and PHP SSR HTML output (`Currency Converter — Rendered by PHP`, converted amount, currencies, and rate)

---

## 7. Manual Testing in WordPress (XAMPP)

1. Start **Apache** and **MySQL** in the XAMPP Control Panel.
2. Open WordPress Admin (`http://localhost/aachal/Task%201/wp-admin`). Because the plugin is loaded from `wp-content/mu-plugins/`, it is automatically active.
3. Go to **Pages → Add New**, click **`+`**, search for **Currency Converter** (under **Widgets**), and insert the block.
4. **Editor Test:** Enter `100`, select `United States - USD` → `India - INR`, and click **Convert** inside the editor to verify the functional preview.
5. **Frontend Test:** Publish/view the page:
   - On load, verify the heading **`Currency Converter — Rendered by TypeScript`**.
   - Click **Convert** and verify:
     - Loading state (`Converting…` / `Fetching exchange rate…`) appears and duplicate clicks are ignored.
     - The card replaces with **`Currency Converter — Rendered by PHP`** showing the formatted converted amount, `Send from`, `Send to`, `Exchange rate`, and `Rate date`.
   - Test error cases: empty amount, `0`, `-50`, `abc`, and same `From`/`To` currency.
   - Add two **Currency Converter** blocks on the same page and verify both work independently.
