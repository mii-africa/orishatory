import type { APIRoute } from "astro";
import { existsSync } from "node:fs";
import { resolve } from "node:path";
import sharp from "sharp";
import { ALL_ENTITIES } from "../../../lib/data";

// Image de partage (réseaux sociaux) d'une fiche : son illustration, entière et centrée sur le
// blanc de son fond, dans le format 1200×630 attendu. Astro ne sait que réduire une image pour
// la faire tenir (sans ajouter de marges), d'où cette route.
const WIDTH = 1200;
const HEIGHT = 630;

// Résolu depuis le dossier de travail (la racine du paquet `web/`), comme dans lib/data.ts.
const ILLUSTRATIONS_DIR = resolve(process.cwd(), "..", "illustrations");

function illustrationPath(region: string, id: string): string | undefined {
  for (const ext of ["webp", "png", "jpg", "jpeg", "avif"]) {
    const path = resolve(ILLUSTRATIONS_DIR, region, `${id}.${ext}`);
    if (existsSync(path)) return path;
  }
  return undefined;
}

export function getStaticPaths() {
  return ALL_ENTITIES.flatMap((entity) => {
    const path = illustrationPath(entity.region, entity.id);
    return path ? [{ params: { region: entity.region, id: entity.id }, props: { path } }] : [];
  });
}

export const GET: APIRoute = async ({ props }) => {
  const portrait = await sharp(props.path as string)
    .resize({ height: HEIGHT, fit: "inside" })
    .toBuffer();
  const image = await sharp({ create: { width: WIDTH, height: HEIGHT, channels: 3, background: "#ffffff" } })
    .composite([{ input: portrait, gravity: "center" }])
    .jpeg({ quality: 88 })
    .toBuffer();
  return new Response(new Uint8Array(image), { headers: { "Content-Type": "image/jpeg" } });
};
