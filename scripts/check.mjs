import assert from "node:assert/strict";
import { readFileSync, existsSync } from "node:fs";
import { createServer } from "vite";
import handler from "../api/dev.js";

const html = readFileSync("dist/index.html", "utf8");
const server = await createServer({
  server: { middlewareMode: true, hmr: false },
  appType: "custom",
  optimizeDeps: { noDiscovery: true },
});
try {
  const { allProjects, featured, automations, annualHours, credentials, profile, toolkit } =
    await server.ssrLoadModule("/src/constants.ts");
  const ids = Array.from(html.matchAll(/\sid="([^"]+)"/g), (m) => m[1]);
  assert.equal(new Set(ids).size, ids.length, "Duplicate section ID");
  for (const [, ref] of html.matchAll(/(?:href|src)="([^"]+)"/g)) {
    if (ref.startsWith("#")) assert.ok(ids.includes(ref.slice(1)), ref);
    if (ref.startsWith("/")) assert.ok(existsSync("dist" + ref.split("?")[0]), ref);
  }
  assert.equal(new Set(allProjects.map((p) => p.title)).size, allProjects.length);
  for (const p of allProjects) {
    assert.ok(p.liveLink || p.githubLink, p.title);
    for (const url of [p.liveLink, p.githubLink].filter(Boolean))
      assert.equal(new URL(url).protocol, "https:");
  }
  for (const p of featured) {
    assert.ok(allProjects.includes(p));
    assert.ok(html.includes(p.githubLink), p.title);
  }
  assert.equal(annualHours, automations.reduce((sum, a) => sum + a.minutes * a.runs, 0) / 5);
  const techList = html.match(/<dl id="tech-stack"[\s\S]+?<\/dl>/)?.[0] ?? "";
  const tools = toolkit.flatMap(([, names]) => names);
  assert.equal((techList.match(/<li><svg/g) ?? []).length, tools.length, "Each tool needs an icon");
  for (const name of tools) assert.ok(techList.includes(name), name);
  for (const c of credentials) {
    assert.ok(html.includes(c.id));
    assert.ok(html.includes('src="' + c.image + '"'), c.name);
    assert.ok(html.includes("Flip badge for " + c.name), c.name);
  }
  assert.equal(
    readFileSync("dist" + profile.resume)
      .subarray(0, 5)
      .toString(),
    "%PDF-",
  );
  const data = JSON.parse(html.match(/<script type="application\/ld\+json">([\s\S]+?)<\/script>/)[1]);
  assert.equal(data.name, profile.name);
  handler(
    {},
    {
      setHeader(k, v) {
        assert.match(v, /text\/plain/);
      },
      send(body) {
        assert.ok(body.includes("PixelBench"));
      },
    },
  );
  console.log(
    "Verified static links, project data, credentials, impact, metadata, PDF and terminal card.",
  );
} finally {
  await server.close();
}
