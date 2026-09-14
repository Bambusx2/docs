#!/usr/bin/env node
/**
 * Import the OnePoint spec bundle into the Starlight site.
 *
 * The bundle (D:/OnePoint/onepoint/output) is authored as plain GitHub-style
 * Markdown: `# Title` headings and relative `../path/file.md#anchor` links.
 * Starlight needs frontmatter titles and absolute site URLs. This script does
 * that translation, so re-publishing is one command instead of 70 hand edits.
 *
 *   node scripts/import-docs.mjs [--source <dir>] [--dry-run]
 */
import { promises as fs } from 'node:fs';
import path from 'node:path';
import process from 'node:process';

const argv = process.argv.slice(2);
const DRY = argv.includes('--dry-run');
const srcFlag = argv.indexOf('--source');
const SOURCE = path.resolve(srcFlag !== -1 ? argv[srcFlag + 1] : 'D:/OnePoint/onepoint/output');
const SITE = path.resolve(import.meta.dirname, '..');
const CONTENT = path.join(SITE, 'src/content/docs');
const PUBLIC = path.join(SITE, 'public');

// Pages that need a fixed sidebar position; everything else sorts by filename.
// Every README leads its own section, so it is matched by basename.
const SIDEBAR_ORDER = new Map([
  ['product/prd.md', 2],
  ['product/glossary.md', 3],
]);
const sidebarOrder = (rel) =>
  path.posix.basename(rel) === 'README.md' ? 1 : SIDEBAR_ORDER.get(rel);

// Site files that are not generated from the bundle and must survive an import.
const SITE_OWNED = /^index\.mdx$|(^|\/)openapi\.mdx$/;

const log = [];
const warn = (msg) => log.push(msg);

/** Every file under `dir`, as posix-style paths relative to it. */
async function walk(dir, base = dir) {
  const out = [];
  for (const e of await fs.readdir(dir, { withFileTypes: true })) {
    const full = path.join(dir, e.name);
    if (e.isDirectory()) out.push(...(await walk(full, base)));
    else out.push(path.relative(base, full).split(path.sep).join('/'));
  }
  return out.sort();
}

/**
 * Bundle path -> site URL.
 *   05-specs/README.md                 -> /05-specs/readme/
 *   04-integrations/auth0.md           -> /04-integrations/auth0/
 *   05-specs/02-users/.../openapi.yaml -> /05-specs/02-users/.../openapi/
 *   VERSION                            -> /VERSION  (served raw from public/)
 */
function urlFor(rel) {
  if (rel === 'VERSION') return '/VERSION';
  const dir = path.posix.dirname(rel);
  const stem = path.posix.basename(rel).replace(/\.(md|ya?ml)$/i, '').toLowerCase();
  return `${dir === '.' ? '' : '/' + dir}/${stem}/`;
}

/** A link to a folder lands on its README, or failing that its first page. */
function resolveDirectory(dirRel, files) {
  const inDir = files.filter(
    (f) => path.posix.dirname(f) === dirRel && /\.(md|ya?ml)$/i.test(f),
  );
  return inDir.find((f) => path.posix.basename(f) === 'README.md') ?? inDir[0] ?? null;
}

function rewriteLinks(body, rel, files, fileSet, dirSet) {
  const fromDir = path.posix.dirname(rel);
  return body.replace(
    /(!?)\[([^\]]*)\]\(([^)\s]+)((?:\s+"[^"]*")?)\)/g,
    (match, bang, text, target, title) => {
      if (/^(https?:|mailto:|tel:|#|\/)/i.test(target)) return match;

      const hashAt = target.indexOf('#');
      const rawPath = hashAt === -1 ? target : target.slice(0, hashAt);
      const anchor = hashAt === -1 ? '' : target.slice(hashAt);
      if (!rawPath) return match;

      const isDirLink = rawPath.endsWith('/');
      let resolved = path.posix
        .normalize(path.posix.join(fromDir, rawPath))
        .replace(/\/$/, '');

      // Links that climb out of the bundle have no page here. Keep the words,
      // drop the dead link (e.g. the middleware repo's DONE.md).
      if (resolved.startsWith('..')) {
        warn(`${rel}: outside-bundle link dropped -> ${target}`);
        return `${bang}${text}`;
      }

      if (isDirLink || dirSet.has(resolved)) {
        const landing = resolveDirectory(resolved, files);
        if (!landing) {
          warn(`${rel}: empty directory link -> ${target}`);
          return `${bang}${text}`;
        }
        resolved = landing;
      }

      if (!fileSet.has(resolved)) {
        warn(`${rel}: unresolved link -> ${target}`);
        return match;
      }

      return `${bang}[${text}](${urlFor(resolved)}${anchor}${title})`;
    },
  );
}

function transformMarkdown(raw, rel, files, fileSet, dirSet) {
  let body = raw.replace(/^\uFEFF/, '');

  // The first H1 becomes the frontmatter title and leaves the body — Starlight
  // renders the title itself, so keeping it would show the heading twice.
  const h1 = body.match(/^#[ \t]+(.+?)[ \t]*$/m);
  if (!h1) warn(`${rel}: no H1 found, using the filename as the title`);
  const title = h1
    ? h1[1].replace(/\s*#+\s*$/, '').trim()
    : path.posix.basename(rel, '.md');
  if (h1) body = body.slice(0, h1.index) + body.slice(h1.index + h1[0].length);

  body = rewriteLinks(body, rel, files, fileSet, dirSet);

  const order = sidebarOrder(rel);
  const fm = [
    '---',
    `title: ${JSON.stringify(title)}`,
    ...(order ? ['sidebar:', `  order: ${order}`] : []),
    '---',
    '',
    '',
  ].join('\n');

  return fm + body.replace(/^\n+/, '');
}

/** The in-page OpenAPI viewer that sits beside each contract's YAML. */
function openapiWrapper(title, yamlUrl) {
  return [
    '---',
    `title: ${JSON.stringify(title)}`,
    '---',
    '',
    "import { Code } from '@astrojs/starlight/components';",
    "import spec from './openapi.yaml?raw';",
    '',
    "The OpenAPI specification for this package's contract.",
    `[Download the raw file](${yamlUrl}).`,
    '',
    '<Code code={spec} lang="yaml" title="openapi.yaml" />',
    '',
  ].join('\n');
}

/** The bundle is authored with CRLF; the site is LF throughout. */
const toLf = (buf) => buf.toString('utf8').replace(/\r\n/g, '\n');

async function write(dest, content) {
  if (DRY) return;
  await fs.mkdir(path.dirname(dest), { recursive: true });
  await fs.writeFile(dest, content);
}

async function main() {
  const files = await walk(SOURCE);
  const fileSet = new Set(files);
  const dirSet = new Set(
    files.flatMap((f) => {
      const dir = path.posix.dirname(f);
      if (dir === '.') return [];
      const parts = dir.split('/');
      return parts.map((_, i) => parts.slice(0, i + 1).join('/'));
    }),
  );

  const written = new Set();
  let mdCount = 0;
  let yamlCount = 0;

  for (const rel of files) {
    const raw = await fs.readFile(path.join(SOURCE, rel));

    if (/\.md$/i.test(rel)) {
      await write(
        path.join(CONTENT, rel),
        transformMarkdown(toLf(raw), rel, files, fileSet, dirSet),
      );
      written.add(rel);
      mdCount++;
      continue;
    }

    if (/\.ya?ml$/i.test(rel)) {
      // The YAML is both imported by the viewer page and offered as a download,
      // so it lives in content/ (for `?raw`) and public/ (for the direct link).
      await write(path.join(CONTENT, rel), toLf(raw));
      await write(path.join(PUBLIC, rel), toLf(raw));
      written.add(rel);
      yamlCount++;

      if (path.posix.basename(rel) === 'openapi.yaml') {
        const mdxRel = rel.replace(/\.yaml$/i, '.mdx');
        const exists = await fs
          .access(path.join(CONTENT, mdxRel))
          .then(() => true)
          .catch(() => false);
        if (!exists) {
          const pack = rel.split('/')[1] ?? 'API';
          await write(
            path.join(CONTENT, mdxRel),
            openapiWrapper(`${pack} — OpenAPI Contract`, `/${rel}`),
          );
          warn(`${mdxRel}: created a new OpenAPI viewer page — check its title`);
        }
        written.add(mdxRel);
      }
      continue;
    }

    // Everything else (VERSION) ships verbatim.
    await write(path.join(CONTENT, rel), toLf(raw));
    await write(path.join(PUBLIC, rel), toLf(raw));
    written.add(rel);
  }

  // Drop pages whose source file is gone (e.g. okta.md after the Auth0 rename),
  // but never touch the site's own pages.
  const stale = (await walk(CONTENT)).filter((f) => !written.has(f) && !SITE_OWNED.test(f));
  for (const f of stale) {
    if (!DRY) await fs.rm(path.join(CONTENT, f));
    warn(`removed stale page: ${f}`);
  }

  console.log(
    `${DRY ? '[dry run] ' : ''}${mdCount} markdown, ${yamlCount} yaml, ${stale.length} removed`,
  );
  if (log.length) console.log('\n' + log.join('\n'));
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
