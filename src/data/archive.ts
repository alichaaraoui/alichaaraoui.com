import { generatedArchive } from "./archive.generated";
import { projects } from "./projects";
import type { GeneratedArchiveItem } from "./types";

export type ArchiveItem = GeneratedArchiveItem;

/** The finished projects stand in the archive too, so they are not filed twice. */
const works: ArchiveItem[] = projects.map((p) => ({
  id: `works/${p.slug}`,
  kind: "works",
  title: p.title,
  year: p.year,
  tags: p.categories,
  note: p.blurb ? `<p>${p.blurb}</p>` : "",
  href: `/work/${p.slug}/`,
  img: p.cover,
  ratio: p.cover ? p.coverRatio : 0,
  order: p.order,
}));

/**
 * Everything on /archive: content/archive/<kind>/ compiled by
 * scripts/build-content.mjs, plus the projects. Newest first, so the kinds are
 * shuffled together the way they were made rather than filed in drawers.
 */
export const archive: ArchiveItem[] = [...generatedArchive, ...works].sort(
  (a, b) =>
    (Number(b.year) || 0) - (Number(a.year) || 0) ||
    a.order - b.order ||
    a.id.localeCompare(b.id)
);

/** Kinds in the order of how much is in them. */
export const ARCHIVE_KINDS = [...new Set(archive.map((i) => i.kind))].sort(
  (a, b) =>
    archive.filter((i) => i.kind === b).length -
      archive.filter((i) => i.kind === a).length || a.localeCompare(b)
);

export const ARCHIVE_TAGS = [...new Set(archive.flatMap((i) => i.tags))].sort();

/** One picture on the gallery wall, with the entry it came from. */
export interface Tile {
  id: string;
  item: ArchiveItem;
  img: ArchiveItem["img"];
  ratio: number;
}

/**
 * The gallery shows every picture, not one per entry: a work spreads into its
 * hero and its figures, so a project with ten images gets ten tiles. Entries
 * without a picture (written ideas) stay one tile each.
 */
export function tilesFor(items: ArchiveItem[]): Tile[] {
  const seen = new Set<string>();
  const groups: Tile[][] = [];
  for (const item of items) {
    const out: Tile[] = [];
    groups.push(out);
    const project =
      item.kind === "works"
        ? projects.find((p) => `works/${p.slug}` === item.id)
        : undefined;
    const imgs = project
      ? [project.cover, project.hero, project.card, ...(project.figures ?? []), ...project.gallery].filter(
          (i): i is NonNullable<typeof i> => !!i
        )
      : [item.img];
    imgs.forEach((img, n) => {
      if (img) {
        if (seen.has(img.src)) return;
        seen.add(img.src);
      }
      out.push({
        id: `${item.id}#${n}`,
        item,
        img,
        ratio: img ? img.width / img.height : 0,
      });
    });
  }
  /* Deal the projects in turn, one picture each, so the wall mixes the work
     instead of running one project at a time. */
  const dealt: Tile[] = [];
  for (let round = 0; dealt.length < groups.flat().length; round++)
    for (const g of groups) if (g[round]) dealt.push(g[round]);
  return dealt;
}
