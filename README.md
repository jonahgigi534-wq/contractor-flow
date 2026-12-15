# ContractorFlow — Landing Page

Marketing site for **ContractorFlow**: ads that make the phone ring, and **FlowAI**, which texts every lead in seconds and books the estimate.

This is a static site (plain HTML, CSS, and JS) with no build step and no dependencies.

## Run locally

```bash
python -m http.server 5173
# then open http://localhost:5173
```

Opening `index.html` directly also works, but use a local server so the videos load reliably.

## Structure

```
index.html            Page markup (all sections)
css/styles.css        Brand tokens, layout, sections
css/phone.css         FlowAI iPhone demo styles
js/flowai-demo.js     Scripted SMS conversation that plays like a video (edit SCRIPT)
js/main.js            Nav, ad carousel (edit CREATIVES), tabs, lightbox, reveals, counters
assets/logo-mark.svg  Logo mark
assets/favicon.svg    Favicon
assets/videos/        Web-compressed ad creatives (540×960 H.264) + poster frames
```

## Things to update before launch

Search the HTML for `PLACEHOLDER` and `TODO`:

- **Booking link:** every "Book a call" button points to `#book`. Point the final CTA (or all of them) at your Calendly, GHL, or other booking URL.
- **Stats and case studies:** the contractor count, the 62% and 24/7 stats, and every client result card are example content. Replace them with real numbers.
- **Social links:** fill in the footer icon URLs.
- **Ad titles:** edit the `CREATIVES` list in `js/main.js`.

## Deploy

It works on any static host: GitHub Pages, Netlify, Vercel, or Cloudflare Pages. For GitHub Pages, go to Settings → Pages → Deploy from branch → `main` / root.

## Adding more ad videos

```bash
ffmpeg -i input.mp4 -t 20 -vf "scale=540:960:force_original_aspect_ratio=increase,crop=540:960,fps=30" \
  -c:v libx264 -preset slow -crf 27 -pix_fmt yuv420p -movflags +faststart -c:a aac -b:a 96k assets/videos/ad-6.mp4
ffmpeg -ss 1.5 -i assets/videos/ad-6.mp4 -frames:v 1 -q:v 4 assets/videos/ad-6.jpg
```

Then add an entry to `CREATIVES` in `js/main.js`.
