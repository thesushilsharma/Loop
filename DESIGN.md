# Loop Design Rules

Project design rules captured from user corrections and confirmed choices. Every rule records its rationale and provenance.

## Color

- **Always define theme and component colors using OKLCH (`oklch(...)`) tokens in [src/app/globals.css](src/app/globals.css) and reference semantic CSS variables (`--primary`, `--destructive`, `--warning`, `--success`, `--chart-4`), never raw hex, `rgb()`, or `hsl()` literals in UI components.**
  Why: keeps perceived lightness consistent across light and dark themes and supports Display P3 widening (`@media (color-gamut: p3)`). (Viewport `themeColor` metadata in [src/app/layout.tsx](src/app/layout.tsx) is excluded.)
  <!-- 2026-12-19: "i prefer oklch @[src/app/globals.css] tailwind 4" -->

## Motion

- **Always use the custom easing tokens `--ease-out` (`cubic-bezier(0.23, 1, 0.32, 1)`), `--ease-snappy-in-out` (`cubic-bezier(0.77, 0, 0.175, 1)`), and `--ease-drawer` (`cubic-bezier(0.32, 0.72, 0, 1)`) from [src/app/globals.css](src/app/globals.css) for UI transitions, with `active:scale-[0.97]` press feedback and overlapping `grid` (`col-start-1 row-start-1`) width-locked labels on async submit buttons.**
  Why: custom curves deliver instant initial feedback without sluggish defaults, and overlapping idle/loading labels prevent horizontal jitter when entering pending states.
  <!-- 2026-12-19: "--ease-out: cubic-bezier / --ease-in-out: cubic-bezier will this will be good to use ?" + /emil-design-eng + /fix-layout-shift -->

## Surfaces

- **Always render university sentiment using `SentimentMeter` ([src/components/ui/sentiment-meter.tsx](src/components/ui/sentiment-meter.tsx)) and shared tiers in [src/lib/sentiment-tiers.ts](src/lib/sentiment-tiers.ts) (`Skip`, `Mixed`, `Go for it`, `Top Pick`), never an analog needle gauge and never a duplicate `Average Rating / 5` star box on pages that display a Campus Meter.**
  Why: keeps verdict distribution cohesive across reviews and dashboards without competing or redundant rating models on the same page. (Compact directory cards outside detail pages may retain compact rating badges.)
  <!-- 2026-12-19: "remove the previous meter concept", "src\\components\\ui\\meter.tsx what about this one ? -> yes pls", "no need of this we can make use of campus meter" -->

## Interaction

- **Author composers (`ReviewForm`, `PostForm`) share one card anatomy: single-row `flex-row` header (`Avatar` + `@handle` left, metadata or verdict selector right), `resize-none` inputs with live `tabular-nums` counters, a right-aligned `rounded-full` submit pill, and a `grid-cols-2 sm:inline-flex sm:rounded-full` segmented pill group below `sm`.**
  Why: keeps Reviews and Discussions consistent and prevents 4-option verdict selectors from wrapping awkwardly on `320px` screens.
  <!-- 2026-12-19: Moctale review layout + /emil-design-eng + "fix thix / align better" + /break-ui -->

## Spacing & layout

- **On `lg:grid-cols-3` detail pages, place `<Tabs>` (`TabsList`, `TabsContent`, forms, and `<Empty className="bg-card/50">`) on the same `lg:col-span-2 lg:col-start-1` track as main content above it (moving sidebar cards to `lg:col-start-3 lg:row-span-2`), and keep `@custom-variant data-horizontal` and `@custom-variant data-vertical` mapped to `[data-orientation="horizontal|vertical"]` in [src/app/globals.css](src/app/globals.css).**
  Why: Base UI exposes `data-orientation` rather than `data-horizontal`, and one shared column rail aligns tab bars, composers, and empty states flush left-to-right.
  <!-- 2026-12-19: "fix thix / align better" -->
