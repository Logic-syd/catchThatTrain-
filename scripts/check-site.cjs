'use strict';

// dist is the editable game. CI validates it before Pages copies it to _site.
const fs = require('node:fs');
const path = require('node:path');
const { Script } = require('node:vm');

const root = path.join(__dirname, '..', 'dist');
const checked = new Set();
function check(file) {
  if (checked.has(file)) return;
  checked.add(file);
  const contents = fs.readFileSync(path.join(root, file));
  if (!contents.length) throw new Error('Empty game asset ' + file);
  if (file.endsWith('.js')) {
    new Script(contents.toString(), { filename: file });
    return;
  }
  if (!/\.(css|html)$/.test(file)) return;
  const references = file.endsWith('.css')
    ? /url\(\s*['"]?([^'")\s]+)['"]?\s*\)/gi
    : /\b(?:href|src)\s*=\s*['"]([^'"]+)['"]/gi;
  for (const [, ref] of contents.toString().matchAll(references)) {
    if (/^(?:[a-z][\w+.-]*:|#)/i.test(ref)) continue;
    const asset = path.posix.join(path.posix.dirname(file), ref.split(/[?#]/)[0]);
    if (ref.startsWith('/') || asset.startsWith('../')) {
      throw new Error(file + ' links outside the Pages directory with ' + ref);
    }
    check(asset);
  }
}

check('index.html');
console.log('Verified ' + checked.size + ' files for static hosting.');
