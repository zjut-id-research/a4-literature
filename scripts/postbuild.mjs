import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, '..');
const src = path.join(root, 'scripts', 'open_portable.bat');
const dst = path.join(root, 'dist', '双击打开离线知识库.bat');

if (fs.existsSync(src) && fs.existsSync(path.join(root, 'dist'))) {
  fs.copyFileSync(src, dst);
  console.log('Copied portable launcher to dist/双击打开离线知识库.bat');
}
