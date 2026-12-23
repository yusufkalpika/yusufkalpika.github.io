# Rakit Mur Baut — sumber

Game merakit papan berlubang dengan mur dan baut. Bagian dari [Tumbuh Tahu Main](https://yusufkalpika.github.io/).

- `core.js`: bentuk papan, cara pasang papan dan baut, tabrakan, turun ke alas, dan uji gerak.
- `main.js`: tampilan 3D (Three.js), tombol, suara.
- `presets.json`: 4 contoh rakitan (mobil, robot, rumah, kincir angin), dibuat oleh `contoh.mjs`.

Membuat ulang `../app.js` (butuh Node.js):

```
npm install three@0.170.0 esbuild
npx esbuild main.js --bundle --minify --format=iife --target=es2019 --outfile=../app.js
```

Membuat ulang contoh: `node contoh.mjs` (dengan `"type": "module"` di package.json).
