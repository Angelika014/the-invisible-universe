# The Invisible Universe

A private-by-link educational gift experience for Krzyś.

## Local preview

Run a local static server from this directory:

```bash
python3 -m http.server 8000
```

Then open http://localhost:8000.

## Deployment plan (not performed)

1. Create a separate GitHub repository, proposed name: `the-invisible-universe`.
2. Publish this directory using GitHub Pages from the repository root.
3. Set the Pages custom domain to `universe.wodnicka.pl`.
4. Add a DNS CNAME record: `universe` → `Angelika014.github.io`.
5. Enable HTTPS after DNS validation.

Do not alter the existing `Angelika014/portfolio` repository or its `wodnicka.pl` CNAME.

## Privacy

The page includes `noindex, nofollow`. This is not access control; anyone with the URL can visit it. No sitemap or robots.txt rule is included.

## Notes

The spectrum analyser is a generated simulation, not live RTL-SDR measurements. The page uses native HTML, CSS, Canvas and SVG; no build step or external JavaScript library is required.
