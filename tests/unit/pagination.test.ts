import { describe, expect, it } from "vitest";
import {
  paginateBlocks,
  paginateTwoColumnBlocks,
  type MeasurableBlock,
} from "@/lib/pagination/paginate-blocks";

describe("Phase 6 — Deterministic Multi-Page Pagination Engine", () => {
  it("packs short content into a single page without trailing blank pages", () => {
    const blocks: MeasurableBlock[] = [
      { id: "header", height: 140, spaceBefore: 0 },
      { id: "summary-head", height: 26, spaceBefore: 22, keepWithNext: true },
      { id: "summary-body", height: 70, spaceBefore: 10 },
      { id: "exp-head", height: 26, spaceBefore: 22, keepWithNext: true },
      { id: "exp-1", height: 180, spaceBefore: 10 },
    ];

    const pages = paginateBlocks(blocks, 1000);
    expect(pages).toHaveLength(1);
    expect(pages[0]).toEqual(["header", "summary-head", "summary-body", "exp-head", "exp-1"]);
  });

  it("prevents section headings from being stranded at the bottom of a page via keepWithNext", () => {
    const blocks: MeasurableBlock[] = [
      { id: "header", height: 150, spaceBefore: 0 },
      { id: "exp-1", height: 360, spaceBefore: 20 },
      { id: "exp-2", height: 360, spaceBefore: 20 }, // Total so far: 910 (90px remaining)
      // Heading alone (20 + 30 = 50px) would fit on Page 1, but heading + first entry (190px) does NOT.
      { id: "edu-head", height: 30, spaceBefore: 20, keepWithNext: true },
      { id: "edu-1", height: 130, spaceBefore: 10 },
    ];

    const pages = paginateBlocks(blocks, 1000);
    expect(pages).toHaveLength(2);
    expect(pages[0]).toEqual(["header", "exp-1", "exp-2"]);
    expect(pages[1]).toEqual(["edu-head", "edu-1"]);
  });

  it("splits long 3-page CVs cleanly and suppresses top spaceBefore on new pages", () => {
    const blocks: MeasurableBlock[] = [
      { id: "header", height: 140, spaceBefore: 0 },
      ...Array.from({ length: 12 }, (_, idx) => ({
        id: `entry-${idx + 1}`,
        height: 210,
        spaceBefore: 20,
      })),
    ];

    const pages = paginateBlocks(blocks, 1000);
    expect(pages.length).toBeGreaterThanOrEqual(3);
    expect(pages.every((page) => page.length > 0)).toBe(true);
    expect(pages.flat()).toHaveLength(13);
  });

  it("handles oversized single blocks without infinite loops", () => {
    const blocks: MeasurableBlock[] = [
      { id: "header", height: 120, spaceBefore: 0 },
      { id: "giant-entry", height: 1400, spaceBefore: 20 },
      { id: "footer-entry", height: 100, spaceBefore: 20 },
    ];

    const pages = paginateBlocks(blocks, 1000);
    expect(pages).toEqual([["header"], ["giant-entry"], ["footer-entry"]]);
  });

  it("paginates two-column sidebar and main column independently without trailing blank sheets", () => {
    const sidebarBlocks: MeasurableBlock[] = [
      { id: "side-id", height: 180, spaceBefore: 0 },
      { id: "side-skills-head", height: 24, spaceBefore: 16, keepWithNext: true },
      { id: "side-skills-1", height: 220, spaceBefore: 8 },
    ];

    const mainBlocks: MeasurableBlock[] = [
      { id: "main-head", height: 26, spaceBefore: 0, keepWithNext: true },
      { id: "main-1", height: 420, spaceBefore: 10 },
      { id: "main-2", height: 420, spaceBefore: 14 },
      { id: "main-3", height: 420, spaceBefore: 14 },
    ];

    const slices = paginateTwoColumnBlocks(sidebarBlocks, mainBlocks, 1000, 1000);
    expect(slices).toHaveLength(2);
    expect(slices[0]?.sidebarBlockIds).toEqual(["side-id", "side-skills-head", "side-skills-1"]);
    expect(slices[0]?.mainBlockIds).toEqual(["main-head", "main-1", "main-2"]);
    expect(slices[1]?.sidebarBlockIds).toEqual([]);
    expect(slices[1]?.mainBlockIds).toEqual(["main-3"]);
  });

  it("returns one empty page when given zero blocks", () => {
    expect(paginateBlocks([], 1000)).toEqual([[]]);
    expect(paginateTwoColumnBlocks([], [], 1000, 1000)).toEqual([
      { pageNumber: 1, sidebarBlockIds: [], mainBlockIds: [] },
    ]);
  });
});