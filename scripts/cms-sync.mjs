/**
 * Pulls the content published in the CMS into the static build.
 *
 * Calls the `cms_published_site()` database function with the publishable
 * key (it returns published content only, never drafts), downloads the
 * files that published content actually uses, and writes:
 *   - content/cms-snapshot.json            applied over content/*.ts by next build (see lib/content.ts)
 *   - content/media-variants.cms.generated.json
 *   - public/media/cms/<id>-<width>.webp   responsive images
 *   - public/media/cms/<id>.<mp4|webm>     videos
 *
 * Nothing is written to Supabase. No secret key is needed or accepted.
 *
 * Usage:
 *   npm run cms:sync                         then `npm run build`
 *   npm run cms:sync -- --from-file <json>   use a saved cms_published_site() result (offline / tests)
 *   npm run cms:sync -- --reset              back to the bundled content ({ "enabled": false })
 */
import { mkdir, readdir, readFile, rm, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import nextEnv from "@next/env";
import { createClient } from "@supabase/supabase-js";
import sharp from "sharp";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const snapshotPath = path.join(root, "content", "cms-snapshot.json");
const variantsPath = path.join(root, "content", "media-variants.cms.generated.json");
const mediaDir = path.join(root, "public", "media", "cms");
const BUCKET = "cms-media";
const WIDTHS = [320, 480, 640, 960, 1280, 1600, 1920];
const QUALITY = 72;
const CATALOGS = [
  "serviceGroups", "services", "specialties", "videos", "reviews", "faqCategories", "faqs",
  "articles", "beforeAfterCases", "credentials", "timeline", "certificates",
];
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;
const STORAGE_PATH = /^(images\/[0-9a-f-]{36}\.(jpg|png|webp|avif)|videos\/[0-9a-f-]{36}\.(mp4|webm))$/;

const args = process.argv.slice(2);
const fromFile = args.includes("--from-file") ? args[args.indexOf("--from-file") + 1] : null;

nextEnv.loadEnvConfig(root, false, { info() {}, error: console.error });

const writeJson = (file, value) => writeFile(file, `${JSON.stringify(value, null, 2)}\n`);

async function clearSyncedMedia(keep = new Set()) {
  await mkdir(mediaDir, { recursive: true });
  for (const file of await readdir(mediaDir)) {
    if (!keep.has(file)) await rm(path.join(mediaDir, file), { force: true });
  }
}

if (args.includes("--reset")) {
  await writeJson(snapshotPath, { enabled: false });
  await writeJson(variantsPath, {});
  await clearSyncedMedia();
  console.log("CMS content removed from the build: the site uses the bundled content again.");
  process.exit(0);
}

// ---- Configuration -----------------------------------------------------------------

const url = (process.env.NEXT_PUBLIC_SUPABASE_URL ?? "").trim().replace(/\/+$/, "");
const key = (process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ?? "").trim();

function jwtRole(token) {
  const parts = token.split(".");
  if (parts.length !== 3) return null;
  try {
    return JSON.parse(Buffer.from(parts[1], "base64url").toString("utf8")).role ?? null;
  } catch {
    return null;
  }
}

function fail(message) {
  console.error(`\ncms:sync stopped: ${message}`);
  process.exit(1);
}

if (key.startsWith("sb_secret_") || jwtRole(key) === "service_role") {
  fail(
    "the configured key is a secret (service-role) key. Use the publishable key instead (Project Settings -> API keys).\n" +
      "Remove the secret key from every NEXT_PUBLIC_ variable: those are embedded in the website.",
  );
}

let supabase = null;
if (!fromFile) {
  if (!url || !key) {
    fail(
      "NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY are not set (see .env.example and docs/SUPABASE.md).\n" +
        "Nothing was changed; the build keeps using the current bundled content.",
    );
  }
  supabase = createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });
}

// ---- Published content ---------------------------------------------------------------

let site;
if (fromFile) {
  site = JSON.parse(await readFile(path.resolve(fromFile), "utf8"));
  console.log(`Using ${fromFile} instead of Supabase.`);
} else {
  const { data, error } = await supabase.rpc("cms_published_site");
  if (error) fail(`could not read the published content (${error.message}). Was the migration applied?`);
  site = data;
}

if (!site?.initialized) {
  console.log("The CMS database is still empty (nothing imported yet). The build keeps the bundled content.");
  process.exit(0);
}

/** `true` anywhere in a value: content still marked as a demo placeholder. */
const hasPlaceholder = (value) =>
  Array.isArray(value)
    ? value.some(hasPlaceholder)
    : Boolean(value) && typeof value === "object" && (value.isPlaceholder === true || Object.values(value).some(hasPlaceholder));

const catalogs = {};
for (const name of CATALOGS) {
  catalogs[name] = (site[name] ?? []).map((entry) => {
    const parent = entry.group ?? entry.category;
    return parent ? { slug: entry.slug, parent, content: entry.content } : { slug: entry.slug, content: entry.content };
  });
}

const documents = site.documents ?? {};
const placeholders = [
  ...Object.entries(documents)
    .filter(([, value]) => hasPlaceholder(value))
    .map(([name]) => `document ${name}`),
  ...CATALOGS.flatMap((name) => catalogs[name].filter((entry) => hasPlaceholder(entry.content)).map((entry) => `${name} "${entry.slug}"`)),
];

// ---- Media ------------------------------------------------------------------------------

const used = new Set();
const collect = (value) => {
  if (Array.isArray(value)) return value.forEach(collect);
  if (!value || typeof value !== "object") return;
  if (typeof value.assetId === "string") used.add(value.assetId);
  Object.values(value).forEach(collect);
};
collect(documents);
collect(catalogs);

const variants = {};
const keep = new Set();
const media = (site.media ?? []).filter((item) => used.has(item.id));
const missing = [...used].filter((id) => !media.some((item) => item.id === id));
if (missing.length) {
  fail(`published content uses ${missing.length} file(s) that are not available (not public, or deleted): ${missing.join(", ")}`);
}

async function download(storagePath) {
  if (fromFile) {
    return readFile(path.join(path.dirname(path.resolve(fromFile)), "storage", storagePath));
  }
  const { data, error } = await supabase.storage.from(BUCKET).download(storagePath);
  if (error) throw new Error(`${storagePath}: ${error.message}`);
  return Buffer.from(await data.arrayBuffer());
}

/**
 * When each video file was uploaded (storage object `created_at`), keyed by
 * storage path — the real `uploadDate` for the watch pages' VideoObject
 * structured data. Read-only; if the listing isn't available the pages simply
 * omit VideoObject rather than inventing a date.
 */
async function videoUploadTimes() {
  if (fromFile || !media.some((item) => item.kind === "video")) return {};
  const { data, error } = await supabase.storage.from(BUCKET).list("videos", { limit: 1000 });
  if (error || !Array.isArray(data)) {
    console.warn(`Could not read video upload dates (${error?.message ?? "no data"}); VideoObject structured data will be omitted.`);
    return {};
  }
  return Object.fromEntries(data.filter((object) => object.created_at).map((object) => [`videos/${object.name}`, object.created_at]));
}
const uploadedAt = await videoUploadTimes();

await mkdir(mediaDir, { recursive: true });
for (const item of media) {
  if (!UUID.test(item.id) || !STORAGE_PATH.test(item.path ?? "")) fail(`unexpected media record ${JSON.stringify(item)}`);
  const name = `cms-${item.id}`;
  const bytes = await download(item.path);

  if (item.kind === "video") {
    const extension = item.path.endsWith(".webm") ? "webm" : "mp4";
    await writeFile(path.join(mediaDir, `${name}.${extension}`), bytes);
    keep.add(`${name}.${extension}`);
    variants[item.id] = uploadedAt[item.path] ? { extension, uploadedAt: uploadedAt[item.path] } : { extension };
    console.log(`${name.padEnd(44)} video (${(bytes.length / 1048576).toFixed(1)} MB)`);
    continue;
  }

  const { width, height } = await sharp(bytes).rotate().metadata();
  const { dominant } = await sharp(bytes).stats();
  const maxWidth = Math.min(width, WIDTHS.at(-1));
  const widths = [...WIDTHS.filter((w) => w < maxWidth), maxWidth];
  for (const w of widths) {
    await sharp(bytes).rotate().resize({ width: w, withoutEnlargement: true }).webp({ quality: QUALITY, effort: 5 }).toFile(path.join(mediaDir, `${name}-${w}.webp`));
    keep.add(`${name}-${w}.webp`);
  }
  const color = `#${[dominant.r, dominant.g, dominant.b].map((v) => v.toString(16).padStart(2, "0")).join("")}`;
  variants[item.id] = { width, height, widths, color };
  console.log(`${name.padEnd(44)} ${width}x${height} -> ${widths.join(", ")}`);
}

await clearSyncedMedia(keep);

// ---- Snapshot ---------------------------------------------------------------------------

await writeJson(variantsPath, variants);
await writeJson(snapshotPath, {
  enabled: true,
  syncedAt: new Date().toISOString(),
  version: site.version ?? null,
  documents,
  catalogs,
  placeholders,
});

const count = (name) => catalogs[name].length;
console.log(
  `\nSynced ${Object.keys(documents).length} document(s), ${count("services")} services, ${count("videos")} videos, ` +
    `${count("reviews")} reviews, ${count("faqs")} FAQ items, ${count("articles")} articles, ` +
    `${count("beforeAfterCases")} before/after cases and ${media.length} file(s).`,
);
if (placeholders.length) console.log(`${placeholders.length} published item(s) are still marked as demo placeholders.`);
console.log("Next: npm run build, then upload out/ to your static host.");
