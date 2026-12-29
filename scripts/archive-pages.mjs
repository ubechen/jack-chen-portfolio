// Keep links with trailing slashes usable on Pages, including deep project links.
import { copyFile, mkdir, readdir, readFile } from 'node:fs/promises';
import { join } from 'node:path';

async function prepare(dir) {
  for (const item of await readdir(dir, { withFileTypes: true })) {
    const file = join(dir, item.name);
    if (item.isDirectory()) {
      await prepare(file);
      continue;
    }
    if (!item.name.endsWith('.html')) continue;
    const page = await readFile(file, 'utf8');
    if (!page.includes('content="noindex,follow"') || !page.includes('/jack-chen-portfolio/assets/')) {
      throw Error('Unexpected search or base URL settings for ' + file);
    }
    if (item.name === 'index.html' || item.name === '404.html') continue;
    const target = file.slice(0, -5);
    await mkdir(target, { recursive: true });
    await copyFile(file, join(target, 'index.html'));
  }
}
await prepare('dist');
await copyFile('dist/index.html', 'dist/404.html');
