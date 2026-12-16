import { copyFileSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import * as esbuild from "esbuild";

const root = dirname(dirname(fileURLToPath(import.meta.url)));
const vendor = join(root, "js", "vendor");
mkdirSync(vendor, { recursive: true });

await esbuild.build({
  entryPoints: [join(root, "node_modules/@owlbear-rodeo/sdk/lib/index.js")],
  bundle: true,
  format: "esm",
  outfile: join(vendor, "obr.js"),
  banner: {
    js: "/* Bundled from @owlbear-rodeo/sdk@3.1.0 (MIT) for static hosting. https://www.npmjs.com/package/@owlbear-rodeo/sdk */",
  },
});

copyFileSync(join(root, "node_modules/@owlbear-rodeo/sdk/LICENSE"), join(vendor, "SDK-LICENSE.txt"));

const notices = [];
for (const name of ["events", "immer", "js-base64", "uuid"]) {
  const licencePath = join(root, "node_modules", name, "LICENSE");
  try {
    notices.push(`## ${name}\n\n${readFileSync(licencePath, "utf8").trim()}`);
  } catch {
    notices.push(`## ${name}\n\nMIT licence. See the package in node_modules after npm install.`);
  }
}
writeFileSync(
  join(vendor, "THIRD-PARTY.txt"),
  `Bundled with @owlbear-rodeo/sdk@3.1.0.\n\n${notices.join("\n\n")}\n`,
);
