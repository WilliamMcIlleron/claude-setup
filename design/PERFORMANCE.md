# Speed checklist

**Applies to every web build.** `site-build` builds to it and its gate measures
it with Lighthouse. A slow page loses the visitor before the design gets a
chance.

Animated shaders and canvas backgrounds count toward the budget: one live
shader per screen, paused when off-screen, a still frame under
`prefers-reduced-motion`.

## Static sites (client sites, demos, portfolio, waitlists)

On a CDN host such as Cloudflare Pages, compression and edge caching are
already there. What is left to the build:

- Images as WebP or AVIF, sized to the slot they fill, lazy-loaded below the fold.
- Fonts self-hosted, two weights at most, `font-display: swap`.
- Third-party scripts (analytics, chat, embeds) load after the page, not before.
- Long pages: split anything heavy so it loads only on the page that uses it.
- Test on a slow phone and a throttled network (DevTools "Slow 4G"), not only
  the laptop.

**Pass line (Google's "good"):** LCP 2.5 s or less, CLS 0.1 or less, TBT 200 ms
or less, measured on mobile.

## Apps with a database

In order of likely payoff:

- Skeleton screens instead of spinners while data loads.
- Database indexes on the columns every listing query filters or sorts by.
- Select only the columns a view needs; paginate listings; fix N+1 queries
  (one query per row in a loop).
- Debounce the search box; run independent requests in parallel.
- Timeouts on calls to outside services (payments, email), so one slow
  service does not hang a page.
- Stream AI responses, if AI features ever arrive.

## Not at this scale

Load balancing across instances, OpenTelemetry tracing, Redis caching, moving
servers next to the database. Worth knowing the words; not worth the setup
until traffic says so.
