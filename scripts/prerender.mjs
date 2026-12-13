import { readFile, writeFile } from "node:fs/promises";
import { createServer } from "vite";
import { renderToString } from "react-dom/server";
import { createElement } from "react";

const server = await createServer({
  server: { middlewareMode: true, hmr: false },
  appType: "custom",
  optimizeDeps: { noDiscovery: true },
});
try {
  const { default: App } = await server.ssrLoadModule("/src/App.tsx");
  const html = await readFile("dist/index.html", "utf8");
  const page = renderToString(createElement(App));
  if (!html.includes('<div id="root"></div>') || page.includes("/src/assets/"))
    throw new Error("Check root markup and production asset URLs");
  await writeFile(
    "dist/index.html",
    html.replace('<div id="root"></div>', () => '<div id="root">' + page + "</div>"),
  );
} finally {
  await server.close();
}
