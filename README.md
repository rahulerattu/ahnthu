# Ahn Thu 💖

A cute, interactive, multi-page proposal website from Rahul to Ahn Thu (a.k.a. **Pho** 🍜).

Built with plain HTML, CSS and JavaScript plus [GSAP](https://gsap.com/) (animations), [three.js](https://threejs.org/) (3D particle swarm) and [canvas-confetti](https://github.com/catdad/canvas-confetti), all loaded from CDNs. There is no build step.

## Storyline

1. **Click to open my heart**: a pulsing locked heart.
2. **Cuteness loading…**: the progress bar goes past 100% to "CUTENESS OVERFLOW".
3. **Heart unlocked**: flip cards with couple goals (moonlight walks, Rahul's secret-recipe Pho, Mars, cherry blossoms, snowman, aurora, Antarctic penguins and more). An animated pointer shows where to tap.
4. **The fake crisis**: Andromeda's alien fleet invades Earth out of jealousy, and an angry cat-general yells "NEIN!".
5. **The dossier**: a scanner analyses the reader (identity: Ahn Thu, location: Saigon), then a top secret file revealing the "suspect" is the Goddess of Cuteness hiding on Earth as a low-key Vietnamese teacher.
6. **Security quiz**: silly questions where every answer is correct, ending with an Ahnthuism checklist that unlocks only when every box is ticked.
7. **The plot twist**: Andromeda, the UN and NASA all request Ahn Thu to accept Rahul as her boyfriend and save Earth together.
8. **Love letter**: an envelope opens to a poetic letter with mandala decorations.
9. **The question** (no Back button): the No button dodges all over the screen, and every miss makes Okiii bigger and shinier.
10. **Celebration**: music, confetti, a dancing cat, and a 3D particle swarm that converges into her photo, plus a song picker with 10 YouTube songs. No Back button here.

A ← Back button (top left) returns to the previous page, except on the final question and celebration.

## Run it

Open `index.html` in a browser. For the best result (photo-shaped particles), serve the folder over HTTP:

```bash
python3 -m http.server 8080
# then open http://localhost:8080
```

You can also host it for free with **GitHub Pages** (Settings → Pages → Deploy from branch → `main` / root).

## Personalize (optional files)

Everything works without these files. Add any of them to make it more personal:

| File | Used for |
| --- | --- |
| `assets/ahnthu.jpg` | Her photo: shown in the dossier, and the 3D particles form it inside a heart (needs HTTP serving, e.g. GitHub Pages). Without it, the particles form a heart and her name. |
| `assets/music.mp3` | Background song after she clicks YES. Without it, a built-in music-box melody plays. |
| `assets/memes/angry-cat.gif` | Angry cat meme for the crisis page. Without it, an animated angry kitty is shown. |
| `assets/memes/dancing-cat.gif` | Dancing cat meme for the celebration. Without it, an animated dancing kitty is shown. |
