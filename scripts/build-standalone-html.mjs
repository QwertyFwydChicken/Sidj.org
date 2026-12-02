import fs from 'node:fs';
import path from 'node:path';
import { execSync } from 'node:child_process';
import esbuild from 'esbuild';

const rootDir = process.cwd();
const distDir = path.join(rootDir, 'dist');
const distAssetsDir = path.join(distDir, 'assets');

// 1. Build Vite production assets so Tailwind v4 CSS is compiled cleanly
execSync('npm run build', { stdio: 'inherit', cwd: rootDir });

// 2. Find compiled CSS file in dist/assets
const cssFiles = fs
  .readdirSync(distAssetsDir)
  .filter((name) => name.endsWith('.css'));
if (cssFiles.length === 0) {
  throw new Error('No compiled CSS file found in dist/assets');
}
const compiledCss = cssFiles
  .map((name) => fs.readFileSync(path.join(distAssetsDir, name), 'utf8'))
  .join('\n')
  .replace(/<\/style/gi, '<\\/style');

// 3. Bundle React app into a single classic IIFE script (works via file:// as well as https://)
const bundled = await esbuild.build({
  entryPoints: [path.join(rootDir, 'src/main.tsx')],
  bundle: true,
  minify: true,
  format: 'iife',
  target: ['es2020'],
  jsx: 'automatic',
  define: {
    'process.env.NODE_ENV': '"production"',
  },
  plugins: [
    {
      name: 'ignore-css',
      setup(build) {
        build.onResolve({ filter: /\.css$/ }, (args) => ({
          path: args.path,
          namespace: 'ignore-css',
        }));
        build.onLoad({ filter: /.*/, namespace: 'ignore-css' }, () => ({
          contents: '',
          loader: 'js',
        }));
      },
    },
  ],
  write: false,
});

const jsCode = bundled.outputFiles[0].text.replace(/<\/script/gi, '<\\/script');

const html = `<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0, viewport-fit=cover" />
    <title>Sidj.org · MedTech Reviewer</title>
    <meta name="description" content="Philippine Medical Technology PRC board exam reviewer with adaptive practice quizzes, mock exams, flashcards, mistake bank, and lab reference tables." />
    <link rel="preconnect" href="https://fonts.googleapis.com" />
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
    <link href="https://fonts.googleapis.com/css2?family=DM+Sans:ital,opsz,wght@0,9..40,400..700;1,9..40,400..700&family=IBM+Plex+Mono:wght@400;500;600&family=Plus+Jakarta+Sans:wght@500;600;700;800&display=swap" rel="stylesheet" />
    <style>${compiledCss}</style>
  </head>
  <body>
    <div id="root"></div>
    <script>${jsCode}</script>
  </body>
</html>
`;

const rootOut = path.join(rootDir, 'Sidj-MedTech-Reviewer.html');
const publicDir = path.join(rootDir, 'public');
const publicOut = path.join(publicDir, 'Sidj-MedTech-Reviewer.html');

fs.mkdirSync(publicDir, { recursive: true });
fs.writeFileSync(rootOut, html, 'utf8');
fs.writeFileSync(publicOut, html, 'utf8');

const kb = Math.round(Buffer.byteLength(html, 'utf8') / 1024);
console.log(`Built standalone HTML (${kb} KB):`);
console.log(` - ${rootOut}`);
console.log(` - ${publicOut}`);
