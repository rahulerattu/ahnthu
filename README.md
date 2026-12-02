# Ahn Thu 💖

A cute, interactive, multi-page proposal website from Rahul to Ahn Thu (a.k.a. **Pho** 🍜).

Built with plain HTML, CSS and JavaScript plus [GSAP](https://gsap.com/) (animations), [three.js](https://threejs.org/) (3D particle swarm) and [canvas-confetti](https://github.com/catdad/canvas-confetti), all loaded from CDNs. There is no build step.

## Storyline

1. **Click to open my heart**: a pulsing locked heart.
2. **Cuteness loading…**: the progress bar goes past 100% to "CUTENESS OVERFLOW".
3. **Heart unlocked**: flip cards with planned couple activities (romantic walk, pho, cooking, hiking, scuba diving, movies, piano, henna and more).
4. **Step 1: The Fake Crisis**: Andromeda's alien fleet invades Earth out of jealousy, and an angry cat-general yells "NEIN!".
5. **Step 2: The Dramatic Dossier**: a top secret file on the "suspect", with stamps slamming down.
6. **Security quiz**: silly questions where every answer is correct (kkk, Okiiii, Hinata…).
7. **Step 3: The Plot Twist**: Andromeda will cancel the invasion only if Ahn Thu becomes Rahul's girlfriend.
8. **Love letter**: an envelope opens to a poetic letter with henna mandalas.
9. **The question**: YES grows bigger, and the NO button runs away from every attempt to click it.
10. **Celebration**: music, confetti, a dancing cat, and a 3D particle swarm that converges into her photo (tap to replay).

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
| `assets/memes/yapapa.gif` | Dancing cat meme for the celebration. Without it, an animated dancing kitty is shown. |
