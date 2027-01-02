# Miracle Makers Lab website

The website of **Miracle Makers Lab**, an independent game studio in India, and the home of the studio's privacy policy. The studio's first game is **Sort Rogue**.

- **Live:** <https://sunilpalariya.github.io/miraclemakerslab/>
- **Privacy policy:** <https://sunilpalariya.github.io/miraclemakerslab/privacy.html> (this is the URL for Google Play, AdMob and Firebase)
- **Later:** <https://miraclemakerslab.com/> (see [Moving to miraclemakerslab.com](#moving-to-miraclemakerslabcom))

It's a plain static site: HTML, one CSS file and one small script of its own, with no build step and no external CDNs, fonts or scripts. GitHub Pages serves it from the root of the `main` branch.

## What's here

| Path | What it is |
|---|---|
| `index.html` | Home: Sort Rogue with a playable board, the studio, contact and support. It holds the Google Search Console tag: [keep it](#google-search-console). |
| `privacy.html` | The privacy policy for the studio's apps and this website. |
| `404.html` | "Page not found", which GitHub Pages serves for every missing URL. |
| `assets/css/site.css` | All the styles: Sort Rogue's bars, lettering and buttons, and its painted worlds. |
| `assets/js/tiny-run.js` | The tiny Rogue Run on the home page. It stores nothing and sends nothing. |
| `assets/fonts/fredoka/` | Fredoka, the game's font (a subset, in WOFF2), and its licence, `OFL.txt`. |
| `assets/img/home/` | The garden on the first and the last screen, for wide and for tall windows: the game's home scene, extended with mirrored pieces of its own edges. |
| `assets/img/worlds/` | Seven of the game's painted scenes, for the sections, the six doors and the board. |
| `assets/img/sort-rogue/` | The app icon, the emblem, five screenshots, and three pictures of the Rogue Run cut from the store screenshots (540 px wide, WebP). |
| `assets/img/orbs.svg` | The row of orbs under the privacy policy's title. |
| `assets/img/og-image.jpg` | The image for link previews (1200 × 630). |
| `favicon.ico`, `apple-touch-icon.png` | Icons made from the Sort Rogue app icon. |
| `robots.txt` | Lets every crawler in. It only takes effect at a domain's root, so after the move. |
| `.nojekyll` | Tells GitHub Pages to publish the files as they are, without Jekyll. |

## Editing

Edit the files directly; there's nothing to build. A few rules keep the site working:

- **Keep every internal link and asset path relative**, like `privacy.html`, `./#games` or `assets/css/site.css`, never starting with `/`. The site must work both under `/miraclemakerslab/` and at the root of a domain. The only exceptions:
  - the Open Graph tags `og:url` and `og:image` must be absolute URLs (see step 7 of [the move](#moving-to-miraclemakerslabcom));
  - `404.html` works out the site's root with a small inline script, because GitHub Pages serves it at any depth (`/miraclemakerslab/a/b/c` too). It knows the `/miraclemakerslab/` path, and needs no change after the move.
- **Keep text contrast at 4.5:1 or more.** Every text colour in `site.css` passes against the part of the background it sits on (the lowest is white on the pink ribbon, 4.9:1). Headings in the game's lettering carry their own violet outline. Check again with any WCAG contrast checker if you change a colour.
- **Images:** resize screenshots to 540 px wide and save them as WebP, for example `cwebp -q 80 -resize 540 0 in.png -o out.webp`. Give every image `width`, `height` and meaningful `alt` text. Keep the home page under 1.5 MB in total; it's about 1.1 MB now, of which a phone loads about 0.35 MB before scrolling.
- **Headings in the game's lettering** (class `lettering`) hold their text twice: as text, and in `data-t`, which draws the outline. Change both.
- **Keep the ids `about`, `games` and `contact`** on the home page: the menus of `privacy.html` and `404.html` link to them.
- **Say only what is true of the game.** Its facts are in the store listing (`docs/store/LISTING.md` in the game's repository); the perks and the boss in `tiny-run.js` use the game's own names and rules. If you change a board there, make sure it can be won within its budget.
- **Movement and scripts are extras.** Everything that moves stops for visitors who ask for reduced motion, and the page reads fully without JavaScript.
- **The store badge:** when Sort Rogue launches, replace the two "Coming soon to Google Play" notes in `index.html` (HTML comments mark the spots) with the official [Google Play badge](https://play.google.com/intl/en_us/badges/), linking to the store listing, and follow Google's badge guidelines.
- **The font:** `fredoka.woff2` is Fredoka's variable font cut down to width 100, weights 400–700 and Latin characters. To rebuild it from `Fredoka-Variable.ttf` with [fontTools](https://github.com/fonttools/fonttools) (`pip install fonttools brotli`):

  ```sh
  fonttools varLib.instancer Fredoka-Variable.ttf wdth=100 wght=400:700 -o fredoka-wdth100.ttf
  pyftsubset fredoka-wdth100.ttf --flavor=woff2 --output-file=assets/fonts/fredoka/fredoka.woff2 \
    --layout-features='*' --name-IDs='*' \
    --unicodes="U+0020-007E,U+00A0-00FF,U+0152-0153,U+2010-2014,U+2018-201A,U+201C-201E,U+2022,U+2026,U+2039-203A,U+20AC,U+20B9,U+2122,U+2190-2193,U+2212"
  ```

  Keep `OFL.txt` next to the font: the licence requires it.

## Previewing locally

From the repository's folder:

```sh
python3 -m http.server 8000
```

Then open <http://localhost:8000/>: that's the site as it will be at the root of miraclemakerslab.com.

To see it as it is on github.io, under `/miraclemakerslab/`, serve a parent folder that links to this one:

```sh
mkdir -p /tmp/pages && ln -sfn "$PWD" /tmp/pages/miraclemakerslab
python3 -m http.server 8001 --directory /tmp/pages
```

Then open <http://localhost:8001/miraclemakerslab/>.

Python's server shows its own page for a missing URL, where GitHub Pages shows `404.html`; open <http://localhost:8001/miraclemakerslab/404.html> to see it.

## Publishing

GitHub Pages publishes the root of `main` automatically. Merge a pull request into `main`, and the site updates a minute or two later; the repository's **Actions** tab shows the "pages build and deployment" run.

## Google Search Console

`index.html` carries a `<meta name="google-site-verification" …>` tag in its `<head>`. **Keep it there, exactly as it is, permanently.** Search Console checks it again from time to time, and removing it loses the verification.

After moving to miraclemakerslab.com, verify the new domain in Search Console with a **DNS TXT record**: add a **Domain** property for `miraclemakerslab.com`, and add the TXT record that Search Console gives you at your DNS provider ([Search Console Help](https://support.google.com/webmasters/answer/9008080)).

## Moving to miraclemakerslab.com

These steps follow GitHub's documentation, checked on 14 December 2026: [Managing a custom domain](https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site/managing-a-custom-domain-for-your-github-pages-site), [Verifying your custom domain](https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site/verifying-your-custom-domain-for-github-pages) and [Securing your site with HTTPS](https://docs.github.com/en/pages/getting-started-with-github-pages/securing-your-github-pages-site-with-https).

1. **Buy the domain.**
2. **Verify it for your GitHub account first.** This stops anyone else from using it for their own Pages site. Click your profile picture → **Settings** → **Pages** → **Add a domain**, enter `miraclemakerslab.com`, and add the TXT record that GitHub shows (named `_github-pages-challenge-sunilpalariya.miraclemakerslab.com`) at your DNS provider. Then click **Verify**. Keep that TXT record for good.
3. **Add the domain to this repository:** the repository's **Settings** → **Pages** → **Custom domain** → `miraclemakerslab.com` → **Save**. GitHub then commits a `CNAME` file, containing `miraclemakerslab.com`, to the root of `main`. Don't delete it.
4. **Add the DNS records** at your DNS provider. First remove any default or parking records it created, and don't use wildcard records such as `*.miraclemakerslab.com`.

   | Type | Name | Value |
   |---|---|---|
   | `A` | `@` (the apex, `miraclemakerslab.com`) | `185.199.108.153` |
   | `A` | `@` | `185.199.109.153` |
   | `A` | `@` | `185.199.110.153` |
   | `A` | `@` | `185.199.111.153` |
   | `AAAA` | `@` | `2606:50c0:8000::153` |
   | `AAAA` | `@` | `2606:50c0:8001::153` |
   | `AAAA` | `@` | `2606:50c0:8002::153` |
   | `AAAA` | `@` | `2606:50c0:8003::153` |
   | `CNAME` | `www` | `sunilpalariya.github.io` (without the repository name) |

   With all of them, GitHub redirects `www.miraclemakerslab.com` to `miraclemakerslab.com`.
5. **Wait, then check.** DNS changes can take up to 24 hours. Check them with:

   ```sh
   dig miraclemakerslab.com +noall +answer -t A
   dig miraclemakerslab.com +noall +answer -t AAAA
   dig www.miraclemakerslab.com +nostats +nocomments +nocmd
   ```

6. **Enforce HTTPS:** **Settings** → **Pages** → tick **Enforce HTTPS**. The option can take up to 24 hours to appear while GitHub gets the certificate.
7. **Update the absolute URLs.** The Open Graph tags (`og:url` and `og:image`) in `index.html` and `privacy.html` change from `https://sunilpalariya.github.io/miraclemakerslab/…` to `https://miraclemakerslab.com/…`. Find them with `grep -rn "sunilpalariya.github.io" --include="*.html" .`. Nothing else needs to change: every other path is relative.
8. **Update the URLs everywhere else:** the website and the privacy policy URL in the Play Console, and the same URLs in AdMob and Firebase. Then verify the domain in [Search Console](#google-search-console) and add [`app-ads.txt`](#at-launch-app-adstxt).
9. **Check the old address.** GitHub should now redirect `https://sunilpalariya.github.io/miraclemakerslab/` to the new domain. Open the old privacy policy URL to make sure, since Google's consoles may still link to it.

## At launch: app-ads.txt

AdMob uses an `app-ads.txt` file to confirm who may sell your app's ads. AdMob looks for it at the **root of the hostname** of the developer website on Sort Rogue's Google Play listing, never inside a folder: for `https://sunilpalariya.github.io/miraclemakerslab/`, it would look at `https://sunilpalariya.github.io/app-ads.txt`, which this repository can't serve. With the custom domain, the file lives here, at `https://miraclemakerslab.com/app-ads.txt`. ([AdMob Help](https://support.google.com/admob/answer/9363762))

If the app launches before the domain is ready, either serve the file from a GitHub user site (a repository named `sunilpalariya.github.io`, which publishes at that hostname's root), or use one of the other hosts AdMob suggests, such as Firebase Hosting.

1. In AdMob, go to **Apps** → **app-ads.txt** → **How to set up app-ads.txt**, and copy your line. It looks like `google.com, pub-0000000000000000, DIRECT, f08c47fec0942fa0`, with your own publisher ID.
2. Save it in a file named `app-ads.txt` at the root of this repository, next to `index.html`, and merge it into `main`.
3. In the Play Console, set the developer website to `https://miraclemakerslab.com/` (**Grow users** → **Store presence** → **Store settings** → **Store listing contact details**).
4. Wait for AdMob to crawl it (allow at least a day), then check its status under **Apps** → **app-ads.txt**.

If you add ad networks through AdMob mediation, add their lines to `app-ads.txt` too.

## Keeping the privacy policy accurate

`privacy.html` is a promise to players, and Google Play, AdMob and Firebase all link to it.

- **Update it whenever the game's data practices change**, before the change ships: a new SDK, ad network or Google service, new data collected, a new purpose, a different retention period, an account system, a server of our own.
- **The game relies on Android Auto Backup being on.** If Sort Rogue ever turns backup off, adds cloud saves or adds sign-in, update this policy.
- **Testing:** when a test ends, remove its testers from the Google Group and from Google Play's tester lists, as the policy promises. If the feedback form ever asks for an email address or other personal details, update the policy.
- **RevenueCat:** if the game ever sets its own RevenueCat user ID, sends customer attributes (such as an email), collects device identifiers for RevenueCat, or uses RevenueCat Paywalls or Customer Center, update this policy.
- **Keep it in line with the Play Console's Data safety form.** When you change one, check the other, and check them against what AdMob and Firebase are set up to do.
- **List every ad network** added through AdMob mediation before it goes live; the policy says so.
- **Update the version and the dates at the top** every time you change the policy: bump the version (1.3 → 1.4 …), set "Last updated" to the day you change it, and the effective date to the day the new version takes effect (usually the same day). Tell players about material changes in the game; the policy promises that too.
- **Before launching another game**, update the policy to say whether it covers that game.

## Licence

© 2026 Miracle Makers Lab. All rights reserved.

This repository is public, but it isn't open source: no licence is granted to reuse its code, text or images.

The Fredoka font in `assets/fonts/fredoka/` is © 2016 The Fredoka Project Authors and is used under the [SIL Open Font License 1.1](assets/fonts/fredoka/OFL.txt). The copy here is a subset, converted to WOFF2.
