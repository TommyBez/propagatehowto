# About

## Sub-features
Editorial About page. Header nav item labeled "About". Satori OG PNG at `/about/opengraph-image`.

## How to get to it (user POV)
Header "About", footer "About", or `/about`.

## Driving it with control-propagatehowto
`node $C snapshot <preview> /about` then `node $C compare <preview> /about`. Proof: status 200, H1 "About Propagate How-To", canonical `/about`. `curl -sI <preview>/about/opengraph-image` is `image/png`.

## Gotchas
`ogTitle` and `twitterTitle` are the site name ("Propagate How-To"); this page does not set `openGraph.title`. `/privacy` and `/affiliate` are footer/sitemap pages, not this feature — HEAD them from seo-output.md.
