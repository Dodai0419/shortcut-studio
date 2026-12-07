import { cp, mkdir, readdir, readFile, writeFile } from "node:fs/promises";
import { join, resolve } from "node:path";

const [webDirectory, siteDirectory, version] = process.argv.slice(2);
if (!webDirectory || !siteDirectory || !/^[a-zA-Z0-9-]+$/.test(version || "")) {
  throw new Error("Usage: node scripts/stage-sites-release.mjs <source-dist> <site-dist> <release-id>");
}

const source = resolve(webDirectory);
const site = resolve(siteDirectory);
if (source === site) throw new Error("Use a separate Sites checkout for releases.");

const prefix = `/releases/${version}`;
const entryPoints = ["index.html", "youtube/index.html"];
const pages = await Promise.all(entryPoints.map(async file => {
  const html = await readFile(join(source, file), "utf8");
  if (!html.includes('href="/styles.css') || !html.includes('src="/app.js')) {
    throw new Error(`Missing browser entry assets in ${file}.`);
  }
  return html.replace('href="/styles.css', `href="${prefix}/styles.css`)
    .replace('src="/app.js', `src="${prefix}/app.js`);
}));

// Keep scripts already in use at their existing URLs. Every new HTML entry loads
// its own copy of the runtime, including workers and dynamically imported modules.
const releases = join(site, "releases");
await mkdir(releases, { recursive: true });
const target = join(releases, version);
await mkdir(target);
const runtime = (await readdir(source, { withFileTypes: true }))
  .filter(entry => entry.isFile() && /\.(?:js|mjs|css)$/u.test(entry.name));
await Promise.all(runtime.map(({ name }) => cp(join(source, name), join(target, name))));
await cp(join(source, "vendor"), join(target, "vendor"), { recursive: true });
// New sample paths are additive. Open tabs can still use their prior MP4s.
await cp(join(source, "assets", "samples"), join(site, "assets", "samples"), {recursive:true, force:false});
// Keep model versions at stable asset URLs instead of duplicating weights in each release.
if ((await readdir(join(source,"assets"))).includes("models")) {
  await cp(join(source,"assets","models"),join(site,"assets","models"),{recursive:true,force:false});
}
await Promise.all(entryPoints.map((file, index) => writeFile(join(site, file), pages[index])));
