"use client";

import { useCallback, useEffect, useMemo, useState, useSyncExternalStore } from "react";
import type { CSSProperties } from "react";
import Link from "next/link";
import { Art } from "./Art";
import { play } from "@/lib/audio";
import { archive, ARCHIVE_KINDS, tilesFor, type Tile } from "@/data/archive";

/* The filter lives in the hash as `#kind`, so a filtered wall is linkable. */
const subscribe = (onChange: () => void) => {
  window.addEventListener("hashchange", onChange);
  return () => window.removeEventListener("hashchange", onChange);
};
const readHash = () => window.location.hash;

function parseKind(hash: string) {
  const k = decodeURIComponent(hash.replace(/^#/, "").split("/")[0]);
  return ARCHIVE_KINDS.includes(k) ? k : null;
}

/* A small, stable number from a string, so each tile keeps its size on reload. */
function hash(s: string) {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619);
  return h >>> 0;
}

/**
 * How much of its cell a picture fills. Most are small, a few fill the cell,
 * and about one in nine takes a two-by-two block, so the wall has a rhythm
 * without being a grid of equal squares.
 */
function sizeOf(id: string): "s" | "m" | "l" | "xl" {
  const r = hash(id) % 9;
  return r === 0 ? "xl" : r < 3 ? "l" : r < 6 ? "m" : "s";
}

/**
 * The archive as a gallery wall: every picture from every project and
 * sketch, small and loosely spaced, with no captions. Clicking one blurs the
 * rest and names it underneath; clicking it again opens its page.
 */
export function ArchiveBoard() {
  const kind = parseKind(useSyncExternalStore(subscribe, readHash, () => ""));
  const [focus, setFocus] = useState<number | null>(null);

  const tiles = useMemo(
    () => tilesFor(archive.filter((i) => !kind || i.kind === kind)),
    [kind]
  );

  const pick = (k: string | null) => {
    play("nav");
    setFocus(null);
    window.location.hash = k ?? "";
  };

  const step = useCallback(
    (by: number) =>
      setFocus((f) => (f === null ? f : (f + by + tiles.length) % tiles.length)),
    [tiles.length]
  );

  useEffect(() => {
    if (focus === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setFocus(null);
      else if (e.key === "ArrowRight") step(1);
      else if (e.key === "ArrowLeft") step(-1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [focus, step]);

  /* Keep a stepped-to picture in view. */
  useEffect(() => {
    if (focus === null) return;
    document
      .getElementById(`tile-${focus}`)
      ?.scrollIntoView({ block: "nearest", behavior: "smooth" });
  }, [focus]);

  const current = focus !== null ? tiles[focus] : null;

  return (
    <div
      className={`wall${focus !== null ? " is-focus" : ""}`}
      onClick={(e) => {
        if (!(e.target as HTMLElement).closest(".wall-tile, .wall-cap, .wall-kinds"))
          setFocus(null);
      }}
    >
      <h1 className="wall-title">Archive</h1>

      <nav className="wall-kinds" aria-label="Filter the archive">
        <button type="button" aria-pressed={!kind} onClick={() => pick(null)}>
          all
        </button>
        {ARCHIVE_KINDS.map((k) => (
          <button key={k} type="button" aria-pressed={kind === k} onClick={() => pick(k)}>
            {k}
          </button>
        ))}
      </nav>

      {tiles.length === 0 ? (
        <p className="wall-empty">Nothing filed under that yet.</p>
      ) : (
        <ul className="wall-grid" key={kind ?? "all"}>
          {tiles.map((tile, i) => (
            <TileView
              key={tile.id}
              tile={tile}
              index={i}
              on={focus === i}
              onFocus={() => {
                play("project");
                setFocus(i);
              }}
            />
          ))}
        </ul>
      )}

      {current && (
        <div className="wall-cap" role="status">
          <span>{current.item.title}</span>
          <span className="wall-dim">
            {[current.item.kind, current.item.year].filter(Boolean).join(" · ")}
          </span>
          <span className="wall-cap-actions">
            <button type="button" onClick={() => step(-1)} aria-label="Previous">
              ←
            </button>
            <button type="button" onClick={() => step(1)} aria-label="Next">
              →
            </button>
            {current.item.href && <Link href={current.item.href}>open</Link>}
            <button type="button" onClick={() => setFocus(null)}>
              close
            </button>
          </span>
        </div>
      )}
    </div>
  );
}

function TileView({
  tile,
  index,
  on,
  onFocus,
}: {
  tile: Tile;
  index: number;
  on: boolean;
  onFocus: () => void;
}) {
  const size = sizeOf(tile.id);
  const style = {
    "--i": Math.min(index, 40),
    "--ar": tile.ratio || undefined,
  } as CSSProperties;

  const face = tile.img ? (
    <span className="wall-art">
      <Art
        img={tile.img}
        tone="from-neutral-200 to-neutral-50"
        alt={tile.item.title}
        sizes={size === "xl" ? "(min-width: 768px) 30vw, 66vw" : "(min-width: 768px) 15vw, 33vw"}
        playAbove={120}
      />
    </span>
  ) : (
    <span className="wall-text">{tile.item.title}</span>
  );

  return (
    <li
      id={`tile-${index}`}
      className={`wall-tile is-${size}${on ? " is-on" : ""}`}
      style={style}
    >
      {on && tile.item.href ? (
        <Link href={tile.item.href} className="wall-face" aria-label={`Open ${tile.item.title}`}>
          {face}
        </Link>
      ) : (
        <button
          type="button"
          className="wall-face"
          aria-label={tile.item.title}
          onClick={onFocus}
        >
          {face}
        </button>
      )}
    </li>
  );
}
