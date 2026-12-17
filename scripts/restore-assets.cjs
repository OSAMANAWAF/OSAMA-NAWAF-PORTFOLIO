const fs = require('node:fs');
const path = require('node:path');
const os = require('node:os');
const { execFileSync } = require('node:child_process');
const root = path.resolve(__dirname, '..');
const assets = path.join(root, 'assets');
const parts = fs.readdirSync(assets).filter((name) => /^public-\d+\.part$/.test(name)).sort();
const temp = fs.mkdtempSync(path.join(os.tmpdir(), 'osama-portfolio-'));
const archive = path.join(temp, 'public.tar');
try {
  for (const part of parts) fs.appendFileSync(archive, fs.readFileSync(path.join(assets, part)));
  execFileSync('tar', ['-xf', archive, '-C', root], { stdio: 'inherit' });
} finally {
  if (fs.existsSync(archive)) fs.unlinkSync(archive);
  fs.rmdirSync(temp);
}
