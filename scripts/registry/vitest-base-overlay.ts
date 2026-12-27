import fs from "node:fs";
import path from "node:path";

interface OverlayPlugin {
  name: string;
  enforce: "pre";
  resolveId(source: string, importer: string | undefined): string | null;
}

const EXTENSIONS = [".tsx", ".ts", ".jsx", ".js", ".json", "/index.tsx", "/index.ts"];

function resolveOverlayFile(canonicalRel: string, overrideRoot: string, repoRoot: string): string | null {
  for (const root of [overrideRoot, repoRoot]) {
    const abs = path.join(root, canonicalRel);
    for (const ext of EXTENSIONS) {
      const candidate = abs + ext;
      if (fs.existsSync(candidate) && fs.statSync(candidate).isFile()) return candidate;
    }
    if (fs.existsSync(abs) && fs.statSync(abs).isFile()) return abs;
  }
  return null;
}

export function baseOverlayPlugin(base: "radix" | "aria", repoRoot: string): OverlayPlugin {
  const overrideRel = `registry/bases/${base}`;
  const overrideRoot = path.join(repoRoot, overrideRel);

  return {
    name: `doksam-base-overlay-${base}`,
    enforce: "pre",
    resolveId(source, importer) {
      if (source.startsWith("@/")) {
        return resolveOverlayFile(source.slice(2), overrideRoot, repoRoot);
      }
      if (source.startsWith(".") && importer) {
        const cleanImporter = importer.split("?")[0];
        if (cleanImporter.replaceAll("\\", "/").includes("/node_modules/")) return null;
        const rel = path.relative(repoRoot, cleanImporter).replaceAll("\\", "/");
        if (rel.startsWith(`${overrideRel}/`)) {
          const canonicalImporter = rel.slice(`${overrideRel}/`.length);
          const canonicalTarget = path.posix.join(path.posix.dirname(canonicalImporter), source);
          return resolveOverlayFile(canonicalTarget, overrideRoot, repoRoot);
        }
        const canonicalTarget = path.posix.join(path.posix.dirname(rel), source);
        const ov = resolveOverlayFile(canonicalTarget, overrideRoot, repoRoot);
        if (ov && ov.startsWith(overrideRoot)) return ov;
      }
      return null;
    },
  };
}
