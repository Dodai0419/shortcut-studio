import { cp, mkdir, readdir, readFile, writeFile } from "node:fs/promises";
import { join, resolve } from "node:path";
import { pathToFileURL } from "node:url";

const [webDirectory, siteDirectory, version, buildCommit = null] = process.argv.slice(2);
if (!webDirectory || !siteDirectory || !/^[a-zA-Z0-9-]+$/.test(version || "") || (buildCommit && !/^[0-9a-f]{40}$/u.test(buildCommit))) {
  throw new Error("Usage: node scripts/stage-sites-release.mjs <source-dist> <site-dist> <release-id> [build-commit]");
}

const source = resolve(webDirectory);
const site = resolve(siteDirectory);
if (source === site) throw new Error("Use a separate Sites checkout for releases.");

const prefix = `/releases/${version}`;
const get = file => import(pathToFileURL(join(source,file)));
const [{RENDER_VERSION},{TRANSCRIPT_SCHEMA_VERSION},{HEADLINE_POLICY_VERSION},{CORRECTION_POLICY_VERSION},{ASR_EXECUTION_REVISION}] = await Promise.all([
  get("render-version.mjs"),get("transcript-model.mjs"),get("clip-headline.mjs"),get("caption-correction-policy.mjs"),get("caption-transcribe.mjs"),
]);
const build = {buildCommit,releaseId:version,transcriptSchemaVersion:TRANSCRIPT_SCHEMA_VERSION,
  correctionPolicyVersion:CORRECTION_POLICY_VERSION,headlinePolicyVersion:HEADLINE_POLICY_VERSION,renderVersion:RENDER_VERSION,
  asrExecutionRevision:ASR_EXECUTION_REVISION,contextModelAsset:"caption-context-lassl-v1"};
const entryPoints = ["index.html", "youtube/index.html"];
const pages = await Promise.all(entryPoints.map(async file => {
  const html = await readFile(join(source, file), "utf8");
  if (!html.includes('href="/styles.css') || !html.includes('src="/app.js')) {
    throw new Error(`Missing browser entry assets in ${file}.`);
  }
  return html.replace('href="/styles.css', `href="${prefix}/styles.css`)
    .replace('src="/app.js', `src="${prefix}/app.js`)
    .replace('data-build-version>로컬 실행', `data-build-version>${version}${buildCommit ? ` · ${buildCommit.slice(0,12)}` : ""}`);
}));

// Keep scripts already in use at their existing URLs. Every new HTML entry loads
// its own copy of the runtime, including workers and dynamically imported modules.
const releases = join(site, "releases");
await mkdir(releases, { recursive: true });
const target = join(releases, version);
await mkdir(target);
await writeFile(join(target,"build-info.json"),JSON.stringify(build,null,2) + "\n");
const runtime = (await readdir(source, { withFileTypes: true }))
  .filter(entry => entry.isFile() && /\.(?:js|mjs|css)$/u.test(entry.name));
await Promise.all(runtime.map(({ name }) => cp(join(source, name), join(target, name))));
await cp(join(source, "vendor"), join(target, "vendor"), { recursive: true });
if ((await readdir(source)).includes("data")) await cp(join(source, "data"), join(target, "data"), {recursive:true});
// New sample paths are additive. Open tabs can still use their prior MP4s.
await cp(join(source, "assets", "samples"), join(site, "assets", "samples"), {recursive:true, force:false});
// Keep model versions at stable asset URLs instead of duplicating weights in each release.
if ((await readdir(join(source,"assets"))).includes("models")) {
  await cp(join(source,"assets","models"),join(site,"assets","models"),{recursive:true,force:false});
}
await Promise.all(entryPoints.map((file, index) => writeFile(join(site, file), pages[index])));
