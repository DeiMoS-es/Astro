import { createHash } from 'node:crypto';
import { readdir, readFile, writeFile } from 'node:fs/promises';
import { dirname, join, relative, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const HASH_PLACEHOLDER = '__ASTRO_INLINE_SCRIPT_HASHES__';
const forbiddenArtifactNames = new Set(['_worker.js', '_routes.json']);

const listArtifactEntries = async (directory) => {
  const entries = await readdir(directory, { withFileTypes: true });
  const nested = await Promise.all(entries.map(async (entry) => {
    const path = join(directory, entry.name);
    return entry.isDirectory()
      ? [{ path, isDirectory: true, isFile: false }, ...await listArtifactEntries(path)]
      : [{ path, isDirectory: false, isFile: entry.isFile() }];
  }));
  return nested.flat();
};

const inlineScriptSources = (html) => [...html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)]
  .filter((match) => !/\bsrc\s*=/.test(match[1]) && match[2].length > 0)
  .map((match) => match[2]);

const scriptHash = (source) => `'sha256-${createHash('sha256').update(source).digest('base64')}'`;

export const preparePagesArtifact = async ({
  distDirectory = resolve(dirname(fileURLToPath(import.meta.url)), '..', 'dist'),
  publicDirectory = resolve(dirname(fileURLToPath(import.meta.url)), '..', 'public'),
} = {}) => {
  const dist = resolve(distDirectory);
  const publicRoot = resolve(publicDirectory);
  const entries = await listArtifactEntries(dist);
  const forbidden = entries.find(({ path }) => {
    const parts = relative(dist, path).replaceAll('\\', '/').split('/');
    return parts.some((part) => forbiddenArtifactNames.has(part)) || parts[0] === 'functions';
  });
  if (forbidden) throw new Error(`Cloudflare Pages static-only artifact cannot contain ${relative(dist, forbidden.path).replaceAll('\\', '/')}`);

  const notFoundPage = entries.find(({ path }) => relative(dist, path).replaceAll('\\', '/') === '404.html');
  if (!notFoundPage?.isFile) throw new Error('Cloudflare Pages preparation requires a regular top-level 404.html file.');

  const files = entries.filter((entry) => entry.isFile).map((entry) => entry.path);
  const htmlFiles = files.filter((path) => path.toLowerCase().endsWith('.html'));
  if (htmlFiles.length === 0) throw new Error('Cloudflare Pages preparation requires emitted HTML files.');

  const scripts = (await Promise.all(htmlFiles.map(async (path) => inlineScriptSources(await readFile(path, 'utf8'))))).flat();
  const hashes = [...new Set(scripts.map(scriptHash))].sort();
  const headersSource = await readFile(join(publicRoot, '_headers'), 'utf8');
  const headersTemplate = headersSource.replaceAll('\r\n', '\n');
  const redirectsSource = await readFile(join(publicRoot, '_redirects'), 'utf8');
  const redirects = '/ /es/ 302\n';

  if (redirectsSource !== redirects && redirectsSource !== '/ /es/ 302\r\n') {
    throw new Error('Cloudflare Pages redirect must be exactly "/ /es/ 302".');
  }
  if (/\r(?!\n)/.test(headersSource) || (headersSource !== headersTemplate && headersSource !== headersTemplate.replaceAll('\n', '\r\n'))) {
    throw new Error('Cloudflare Pages headers must use consistent LF or CRLF line endings.');
  }
  if ((headersTemplate.match(new RegExp(HASH_PLACEHOLDER, 'g')) ?? []).length !== 1) {
    throw new Error(`Cloudflare Pages headers must contain exactly one ${HASH_PLACEHOLDER} guard.`);
  }

  const headers = headersTemplate.replace(HASH_PLACEHOLDER, hashes.join(' '));
  const oversizedLine = headers.split(/\r?\n/).find((line) => line.length > 2_000);
  if (oversizedLine) throw new Error('Cloudflare Pages header lines must not exceed 2000 characters.');
  if (/script-src[^;\n]*(?:'unsafe-inline'|'unsafe-eval')/.test(headers)) {
    throw new Error('Cloudflare Pages script CSP must not allow unsafe-inline or unsafe-eval.');
  }

  await writeFile(join(dist, '_headers'), headers, 'utf8');
  await writeFile(join(dist, '_redirects'), redirects, 'utf8');

  return { htmlFiles: htmlFiles.length, inlineScripts: scripts.length, uniqueScriptHashes: hashes.length };
};

const invokedPath = process.argv[1] ? pathToFileURL(resolve(process.argv[1])).href : undefined;
if (invokedPath === import.meta.url) {
  preparePagesArtifact()
    .then(({ htmlFiles, inlineScripts, uniqueScriptHashes }) => {
      console.log(`Prepared static Pages artifact: ${htmlFiles} HTML files, ${inlineScripts} inline scripts, ${uniqueScriptHashes} CSP hashes.`);
    })
    .catch((error) => {
      console.error(error instanceof Error ? error.message : String(error));
      process.exitCode = 1;
    });
}
