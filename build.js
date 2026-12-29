import { build } from "esbuild";
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
const read = (p) => readFileSync(p, "utf8");
const result = await build({
  entryPoints: ["src/main.js"],
  bundle: true,
  minify: true,
  write: false,
  format: "iife",
  legalComments: "inline",
});
mkdirSync("dist", { recursive: true });
writeFileSync(
  "dist/Jeskyne-0.1.0.html",
  read("index.html").replace(
    "<!--game-->",
    () =>
      "<script>/*! " +
      read("node_modules/three/LICENSE") +
      " */\n" +
      result.outputFiles[0].text +
      "</script>",
  ),
);
