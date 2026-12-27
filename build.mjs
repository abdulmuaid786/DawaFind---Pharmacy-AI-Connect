import { copyFileSync as copy, cpSync, mkdirSync } from 'node:fs';
cpSync('src', 'dist', { recursive: true, filter: (p) => !p.endsWith('.css') });
mkdirSync('dist/licenses', { recursive: true });
for (const [pkg, asset, file] of [
  [
    '@tensorpass/aiconnect-elements',
    'dist/aiconnect-elements.js',
    'aiconnect-elements.js',
  ],
  [
    '@fontsource-variable/dm-sans',
    'files/dm-sans-latin-wght-normal.woff2',
    'dm.woff2',
  ],
  ['lucide', 'dist/umd/lucide.min.js', 'lucide.js'],
]) {
  copy('node_modules/' + pkg + '/' + asset, 'dist/' + file);
  copy('node_modules/' + pkg + '/LICENSE', 'dist/licenses/' + file + '.txt');
}
copy(
  'node_modules/@tensorpass/aiconnect-elements/NOTICE',
  'dist/licenses/NOTICE.txt',
);
copy('node_modules/tailwindcss/LICENSE', 'dist/licenses/tailwind.txt');
