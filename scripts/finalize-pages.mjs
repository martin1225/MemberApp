// Runs after `next build` (static export) to make the `out/` folder
// GitHub Pages-ready:
//   - .nojekyll  : stop Jekyll from dropping the _next/ directory
//   - index.html : redirect the base path (/) to the default locale (/zh/)
import { writeFileSync } from 'node:fs';
import { join } from 'node:path';

const OUT = join(process.cwd(), 'out');

writeFileSync(join(OUT, '.nojekyll'), '');

const redirect = `<!DOCTYPE html>
<html lang="zh">
  <head>
    <meta charset="utf-8" />
    <meta http-equiv="refresh" content="0; url=./zh/" />
    <link rel="canonical" href="./zh/" />
    <title>吉兰丹中华总商会 · 会员名录</title>
    <script>location.replace('./zh/' + location.search + location.hash);</script>
  </head>
  <body>
    <p>Redirecting to <a href="./zh/">吉兰丹中华总商会 会员名录</a>…</p>
  </body>
</html>
`;
writeFileSync(join(OUT, 'index.html'), redirect);

console.log('finalize-pages: wrote out/.nojekyll and out/index.html');
