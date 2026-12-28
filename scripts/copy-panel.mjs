/* Copy Vite output into the extension root so the zip loads unpacked directly.
   Also guarantee shared.js/markdown.js classic scripts sit in <head> before
   the deferred React module bundle in the final sidepanel.html. */
import { cpSync, rmSync, existsSync, readFileSync, writeFileSync } from 'node:fs';
rmSync('assets', { recursive: true, force: true });
if (existsSync('dist-panel/assets')) cpSync('dist-panel/assets', 'assets', { recursive: true });
let html = readFileSync('dist-panel/panel.html', 'utf8');
html = html.replace(/<script src="shared\.js"><\/script>\s*/g, '')
           .replace(/<script src="markdown\.js"><\/script>\s*/g, '');
html = html.replace('</title>', '</title>\n<script src="shared.js"></script>\n<script src="markdown.js"></script>');
writeFileSync('sidepanel.html', html);
console.log('panel copied -> sidepanel.html + assets/ (shared/markdown in head, before module)');
