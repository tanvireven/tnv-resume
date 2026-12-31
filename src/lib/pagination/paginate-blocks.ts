export interface MeasurableBlock {
  id: string;
  height: number;
  spaceBefore?: number;
  keepWithNext?: boolean;
}

export interface TwoColumnPageSlice {
  pageNumber: number;
  sidebarBlockIds: string[];
  mainBlockIds: string[];
}

/**
 * Computes the vertical height required to append a contiguous group of blocks.
 * Leading spaceBefore is suppressed when placing at the very top of a fresh page.
 */
function measureGroupHeight(
  group: readonly MeasurableBlock[],
  isPageEmpty: boolean
): number {
  let total = 0;
  for (let i = 0; i < group.length; i += 1) {
    const block = group[i];
    if (!block) continue;
    const gap = i === 0 && isPageEmpty ? 0 : Math.max(0, block.spaceBefore ?? 0);
    total += gap + Math.max(0, block.height);
  }
  return total;
}

/**
 * Deterministically packs measured blocks into discrete pages.
 *
 * Guarantees:
 * - Honors `keepWithNext` chains so section headings are never stranded at the bottom of a page.
 * - Suppresses leading `spaceBefore` at the top of Page 2+ so margins stay consistent.
 * - Handles oversized single blocks gracefully without infinite loops.
 * - Never emits an empty trailing page (always returns at least 1 page).
 */
export function paginateBlocks(
  blocks: readonly MeasurableBlock[],
  pageContentHeight: number
): string[][] {
  if (blocks.length === 0) {
    return [[]];
  }

  const safeLimit = Math.max(120, pageContentHeight);
  const pages: string[][] = [];
  let currentPage: string[] = [];
  let currentHeight = 0;

  let index = 0;
  while (index < blocks.length) {
    // Collect any keepWithNext chain (e.g., Section Heading -> First Entry)
    let groupEnd = index;
    while (blocks[groupEnd]?.keepWithNext && groupEnd + 1 < blocks.length) {
      groupEnd += 1;
    }

    const group = blocks.slice(index, groupEnd + 1);
    const groupHeight = measureGroupHeight(group, currentPage.length === 0);

    // If current page already has content and the atomic group overflows, break cleanly to next page
    if (currentPage.length > 0 && currentHeight + groupHeight > safeLimit) {
      pages.push(currentPage);
      currentPage = [];
      currentHeight = 0;
    }

    // Place blocks from the group sequentially (splitting internally only if the group alone exceeds 1 full page)
    for (const block of group) {
      const blockHeight = Math.max(0, block.height);
      const gap = currentPage.length === 0 ? 0 : Math.max(0, block.spaceBefore ?? 0);

      if (currentPage.length > 0 && currentHeight + gap + blockHeight > safeLimit) {
        pages.push(currentPage);
        currentPage = [block.id];
        currentHeight = blockHeight;
      } else {
        currentPage.push(block.id);
        currentHeight += gap + blockHeight;
      }
    }

    index = groupEnd + 1;
  }

  if (currentPage.length > 0) {
    pages.push(currentPage);
  }

  return pages.length > 0 ? pages : [[]];
}

/**
 * Paginates two-column templates (e.g., Creative) independently per column
 * and aligns them into synchronized page sheets with zero trailing empty pages.
 */
export function paginateTwoColumnBlocks(
  sidebarBlocks: readonly MeasurableBlock[],
  mainBlocks: readonly MeasurableBlock[],
  sidebarContentHeight: number,
  mainContentHeight: number
): TwoColumnPageSlice[] {
  const sidebarPages =
    sidebarBlocks.length > 0 ? paginateBlocks(sidebarBlocks, sidebarContentHeight) : [];
  const mainPages = mainBlocks.length > 0 ? paginateBlocks(mainBlocks, mainContentHeight) : [];

  const totalPages = Math.max(1, sidebarPages.length, mainPages.length);
  const slices: TwoColumnPageSlice[] = [];

  for (let i = 0; i < totalPages; i += 1) {
    const sidebarIds = sidebarPages[i] ?? [];
    const mainIds = mainPages[i] ?? [];

    // Guard against trailing blank pages
    if (i > 0 && sidebarIds.length === 0 && mainIds.length === 0) {
      continue;
    }

    slices.push({
      pageNumber: slices.length + 1,
      sidebarBlockIds: sidebarIds,
      mainBlockIds: mainIds,
    });
  }

  return slices.length > 0
    ? slices
    : [{ pageNumber: 1, sidebarBlockIds: [], mainBlockIds: [] }];
}