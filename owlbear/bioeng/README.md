# Outpost Meridian on Owlbear Rodeo

A private playtest for Ed. A Nexus crew lands at a research outpost where a bioengineering programme has slipped its tanks. The crew works out what happened, contains it, recovers what they can, and gets out. You run it as the Director. The extension does the notes, the dice and the shared trackers.

This folder is not linked from the public site menu, the sitemap or the marketing pages. The HTML pages send `noindex`.

Ages 12 and up, including SEN learners. The read-aloud lines are short on purpose. Creatures are strange and dangerous, not gruesome. A low roll changes the situation. It does not end the session.

Live manifest, once this is published on `main`:

`https://stealth.education/owlbear/bioeng/manifest.json`

The domain comes from the site `CNAME` (currently `simmersion.education`, moving to `stealth.education`). Until the file is on that address, Owlbear cannot load it.

## What you need

- A free Owlbear Rodeo account. The Nestling plan has 2 rooms, 200MB of storage and no dynamic lighting. One room is enough. The images here are small.
- 3 to 5 players, and 45 to 60 minutes.
- The map `map/outpost-30x20.png` and the token PNGs in `tokens/`.

## 1. Add the extension

1. Sign in at [owlbear.rodeo](https://www.owlbear.rodeo/).
2. Open your profile and click **Add Extension**. Paste this manifest URL:

   `https://stealth.education/owlbear/bioeng/manifest.json`

3. Create a room yourself, so Owlbear gives you the GM seat. In this mission that seat is the Director. Owlbear's own label stays GM. In the create-room dialog, enable **Nexus Outpost Director**.
4. Open the room. The **Director** action is at the top left. Click it to open the popover.
5. Players join the room. They do not need to paste the manifest. If someone cannot see the action, add the same manifest URL on that person's profile and reload the room.

The popover is the Director's notes: the brief, six zones, read-aloud lines and prompts. Players who open it see the situation, the dice and the trackers. They do not see the secrets, the endings or the prompts.

## 2. Upload the map and the tokens

1. In the room, open the asset manager. With the **Scenes** tab active, click **Add**.
2. Choose the **New** tab. Drag in `map/outpost-30x20.png`, or use the upload button.
3. The `30x20` in the file name is the grid size Owlbear can read (30 columns, 20 rows). In the preview, the grid should sit on the pale lines. If it does not, use the manual grid controls at the top of the importer. The guide for that screen is [Aligning a Map](https://docs.owlbear.rodeo/docs/aligning-a-map/).
4. Click **Import**, then open the scene.
5. With the **Characters** tab active, click **Add**, choose **New**, and upload the PNGs in `tokens/`. Use Character for the crew and the creatures.
6. Drag tokens onto the map. One crew token each: Pilot, Survey, Systems, Science, Care. Put Frond, Grazer and Lantern in the growth hall when the crew gets there, or place them at the start.

The Nestling plan has no dynamic lighting. Do not add lights. To hide a wing, draw a plain rectangle over it and delete the rectangle when the crew goes in. You can also leave the whole plan visible and reveal rooms by reading them.

SVG copies sit next to the PNGs if you want to edit the art. Upload the PNG. Owlbear's scene importer expects an image file such as PNG.

## 3. Run a 45 to 60 minute session

1. About five minutes. Read the opening from the **Brief** tab. Tell the crew that a roll of 6 or less changes the job and does not stop play. Hand out tokens and jobs. Jobs can be shared.
2. Read the landing apron, then the airlock. Use **Zones** for the read-aloud line. Keep the discover lists, prompts and complications for yourself.
3. Let the crew choose the next room. They do not need every zone. If time is short: apron, airlock, either the hab or the lab, then the growth hall or the cold store, then an ending.
4. When the outcome is uncertain, open **Dice**, pick the check, and roll 2d6.
   - 10 or more: full success.
   - 7 to 9: success with a cost.
   - 6 or less: things change. Something goes wrong and play continues.
5. The result is sent to everyone in the room. A player whose popover is closed still gets an Owlbear notification. That needs the hidden background page, which loads with the extension.
6. Open **Trackers** for outpost containment, crew suit integrity and samples recovered. Only the Director can change them. Move a tracker when the story supports it. Do not move one only because the dice were low.
7. Keep the last ten minutes for an ending on the **Debrief** tab, then the three questions. A retreat is a valid finish. Rafi and Samir stay safe in the cold store unless the crew brings them out.

The same mission is in `mission.json` (this is what the extension loads) and `mission.md` (the reading copy). Edit the JSON, then from this folder run:

```bash
node js/write-mission-md.js
```

Raise `version` in `manifest.json` after a published change if Owlbear is still showing the old copy. Reload the room.

## Preview without a room

Open `index.html` on the site (or this folder through a local web server). Outside Owlbear, dice and trackers stay in the browser tab. Use **View as player** to check the crew view.

Do not open the file with a `file://` address. The page loads `mission.json` with `fetch`, which a file address blocks.

## If it does not load

- The manifest URL has to be the live `https://stealth.education` address, and the extension has to be enabled on the room.
- Owlbear embeds the popover in a frame. This site does not set a frame-blocking header. A host that sends `X-Frame-Options: DENY` or `SAMEORIGIN` would show a blank popover.
- Owlbear's hosting notes say it makes "safe" requests and a CORS header is often unnecessary. GitHub Pages cannot add `Access-Control-Allow-Origin`. Other extensions run from GitHub Pages the same way. If Owlbear reports a CORS error, the files would need a host that can send `Access-Control-Allow-Origin: https://www.owlbear.rodeo`.
- Paths in the manifest start with `/owlbear/bioeng/`. Owlbear resolves a leading slash from the host, not from the manifest's folder. A bare `/index.html` would open the public homepage.
- The popover script imports a local bundle of `@owlbear-rodeo/sdk` 3.1.0 (`js/vendor/obr.js`). The official package is an npm module, and this site has no build step. Rebuild it, if you ever need to, with `npm install` and `npm run bundle-sdk` in this folder. The page does not load the SDK from a third-party CDN during a session.

## Rebuild the pictures

From this folder, after `npm install`:

```bash
npm run build-art
```

That rewrites the SVG and PNG map and the tokens. The map script is `js/build-art.mjs`.
