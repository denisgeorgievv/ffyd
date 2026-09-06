# Flowers for you, darling 🌷

A tiny private garden site: she taps a sprout once a day, picks a flower, and it
joins a winding path of everything she's picked so far. PIN-gated, works on
her phone, saves her garden right in her browser.

## Files

- `index.html` — the page structure
- `style.css` — the notebook/botanical look
- `script.js` — all the logic (PIN gate, daily pick, shuffle deck, garden path)
- `data.js` — **this is the file you'll keep editing.** Every flower you add goes here.
- `assets/flowers/` — the flower images

## Adding a new flower (do this every time you finish a drawing)

1. Save the new flower's image into `assets/flowers/` — name it something simple
   like `sunflower.webp` (webp keeps the file small; you can also use `.png` or `.jpg`,
   just update the path to match).
2. Open `data.js` and add a new entry to the `FLOWERS` array, e.g.:

   ```js
   {
     id: "sunflower",
     name: "Sunflower",
     meaning: "Represents adoration, loyalty, warmth, and lifelong happiness.",
     image: "assets/flowers/sunflower.webp"
   },
   ```

3. Save. That's it — no other file needs to change. Push the update (see below)
   and the new flower joins the shuffled deck automatically.

## The PIN

Currently set to `2404` — it's the `PIN_CODE` constant near the top of `script.js`
if you ever want to change it.

## Deploying with GitHub Pages (same approach as БРЕСЛЕН)

1. Create a new GitHub repo and push this whole folder to it.
2. In the repo, go to **Settings → Pages**.
3. Under "Build and deployment", set the source to **Deploy from a branch**,
   pick your main branch and `/ (root)`, then save.
4. GitHub will give you a `https://<username>.github.io/<repo>` URL — that's your
   site, live.

## Connecting your domain

1. Add a file called `CNAME` (no extension) in the root of the repo containing
   just your domain, e.g.:
   ```
   flowersforyoudarling.com
   ```
   (A starter `CNAME` file is already included here — just make sure it has
   your exact domain in it before you push.)
2. In GitHub, **Settings → Pages**, enter the same domain under "Custom domain."
3. At your domain registrar (wherever you bought the domain), set up DNS:
   - Either an **A record** pointing `@` to GitHub's IPs:
     `185.199.108.153`, `185.199.109.153`, `185.199.110.153`, `185.199.111.153`
   - Or, if your registrar supports it, a **CNAME record** pointing `www` to
     `<username>.github.io`.
4. DNS changes can take anywhere from a few minutes to a few hours to kick in.
   Once they do, your site is live at your own domain.

## Every time you update it later

Just add the new flower to `data.js` (and its image to `assets/flowers/`), then
push the change to GitHub — the live site updates automatically within a
minute or two.
