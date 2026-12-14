/**
 * Copyright (c) Facebook, Inc. and its affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */
// @vitest-environment jsdom
import {describe, expect, it} from 'vitest';
import {renderHook} from '@testing-library/react';
import {hasTOCItems, useFilteredAndTreeifiedTOC} from '../tocUtils';
import type {TOCItem} from '@docusaurus/mdx-loader';

const mockTOC: TOCItem[] = [
  {
    id: 'bravo',
    level: 2,
    value: 'Bravo',
  },
  {
    id: 'charlie',
    level: 3,
    value: 'Charlie',
  },
  {
    id: 'delta',
    level: 4,
    value: 'Delta',
  },
  {
    id: 'echo',
    level: 5,
    value: 'Echo',
  },
  {
    id: 'foxtrot',
    level: 6,
    value: 'Foxtrot',
  },
];

describe('useFilteredAndTreeifiedTOC', () => {
  it('filters a toc with all heading levels', () => {
    expect(
      renderHook(() =>
        useFilteredAndTreeifiedTOC({
          toc: mockTOC,
          minHeadingLevel: 2,
          maxHeadingLevel: 2,
        }),
      ).result.current,
    ).toEqual([
      {
        id: 'bravo',
        level: 2,
        value: 'Bravo',
        children: [],
      },
    ]);

    expect(
      renderHook(() =>
        useFilteredAndTreeifiedTOC({
          toc: mockTOC,
          minHeadingLevel: 3,
          maxHeadingLevel: 3,
        }),
      ).result.current,
    ).toEqual([
      {
        id: 'charlie',
        level: 3,
        value: 'Charlie',
        children: [],
      },
    ]);

    expect(
      renderHook(() =>
        useFilteredAndTreeifiedTOC({
          toc: mockTOC,
          minHeadingLevel: 2,
          maxHeadingLevel: 3,
        }),
      ).result.current,
    ).toEqual([
      {
        id: 'bravo',
        level: 2,
        value: 'Bravo',
        children: [
          {
            id: 'charlie',
            level: 3,
            value: 'Charlie',
            children: [],
          },
        ],
      },
    ]);

    expect(
      renderHook(() =>
        useFilteredAndTreeifiedTOC({
          toc: mockTOC,
          minHeadingLevel: 2,
          maxHeadingLevel: 4,
        }),
      ).result.current,
    ).toEqual([
      {
        id: 'bravo',
        level: 2,
        value: 'Bravo',
        children: [
          {
            id: 'charlie',
            level: 3,
            value: 'Charlie',
            children: [
              {
                id: 'delta',
                level: 4,
                value: 'Delta',
                children: [],
              },
            ],
          },
        ],
      },
    ]);
  });

  // It's not 100% clear exactly how the TOC should behave under weird heading
  // levels provided by the user. Adding a test so that behavior stays the same
  // over time
  it('filters invalid heading levels (but possible) TOC', () => {
    const toc: TOCItem[] = [
      {
        id: 'charlie',
        level: 3,
        value: 'Charlie',
      },
      {
        id: 'bravo',
        level: 2,
        value: 'Bravo',
      },
      {
        id: 'delta',
        level: 4,
        value: 'Delta',
      },
    ];

    expect(
      renderHook(() =>
        useFilteredAndTreeifiedTOC({
          toc,
          minHeadingLevel: 2,
          maxHeadingLevel: 2,
        }),
      ).result.current,
    ).toEqual([
      {
        id: 'bravo',
        level: 2,
        value: 'Bravo',
        children: [],
      },
    ]);

    expect(
      renderHook(() =>
        useFilteredAndTreeifiedTOC({
          toc,
          minHeadingLevel: 3,
          maxHeadingLevel: 3,
        }),
      ).result.current,
    ).toEqual([
      {
        id: 'charlie',
        level: 3,
        value: 'Charlie',
        children: [],
      },
    ]);

    expect(
      renderHook(() =>
        useFilteredAndTreeifiedTOC({
          toc,
          minHeadingLevel: 4,
          maxHeadingLevel: 4,
        }),
      ).result.current,
    ).toEqual([
      {
        id: 'delta',
        level: 4,
        value: 'Delta',
        children: [],
      },
    ]);

    expect(
      renderHook(() =>
        useFilteredAndTreeifiedTOC({
          toc,
          minHeadingLevel: 2,
          maxHeadingLevel: 3,
        }),
      ).result.current,
    ).toEqual([
      {
        id: 'charlie',
        level: 3,
        value: 'Charlie',
        children: [],
      },
      {
        id: 'bravo',
        level: 2,
        value: 'Bravo',
        children: [],
      },
    ]);

    expect(
      renderHook(() =>
        useFilteredAndTreeifiedTOC({
          toc,
          minHeadingLevel: 3,
          maxHeadingLevel: 4,
        }),
      ).result.current,
    ).toEqual([
      {
        id: 'charlie',
        level: 3,
        value: 'Charlie',
        children: [],
      },
      {
        id: 'delta',
        level: 4,
        value: 'Delta',
        children: [],
      },
    ]);
  });

  it('supports level 1 headings and treeifies children beneath them', () => {
    const toc: TOCItem[] = [
      {id: 'part-1', level: 1, value: 'Part 1'},
      {id: 'part-1a', level: 2, value: 'Part 1a'},
      {id: 'part-1b', level: 2, value: 'Part 1b'},
      {id: 'part-2', level: 1, value: 'Part 2'},
      {id: 'part-2a', level: 2, value: 'Part 2a'},
    ];

    expect(
      renderHook(() =>
        useFilteredAndTreeifiedTOC({
          toc,
          minHeadingLevel: 1,
          maxHeadingLevel: 3,
        }),
      ).result.current,
    ).toEqual([
      {
        id: 'part-1',
        level: 1,
        value: 'Part 1',
        children: [
          {id: 'part-1a', level: 2, value: 'Part 1a', children: []},
          {id: 'part-1b', level: 2, value: 'Part 1b', children: []},
        ],
      },
      {
        id: 'part-2',
        level: 1,
        value: 'Part 2',
        children: [{id: 'part-2a', level: 2, value: 'Part 2a', children: []}],
      },
    ]);

    expect(
      renderHook(() =>
        useFilteredAndTreeifiedTOC({
          toc,
          minHeadingLevel: 2,
          maxHeadingLevel: 3,
        }),
      ).result.current,
    ).toEqual([
      {id: 'part-1a', level: 2, value: 'Part 1a', children: []},
      {id: 'part-1b', level: 2, value: 'Part 1b', children: []},
      {id: 'part-2a', level: 2, value: 'Part 2a', children: []},
    ]);
  });
});

describe('hasTOCItems', () => {
  const toc: TOCItem[] = [
    {id: 'title', level: 1, value: 'Title'},
    {id: 'details', level: 4, value: 'Details'},
  ];

  it('returns false when no items fall within heading bounds', () => {
    expect(hasTOCItems({toc, minHeadingLevel: 2, maxHeadingLevel: 3})).toBe(
      false,
    );
  });

  it('returns true when at least one item falls within heading bounds', () => {
    expect(hasTOCItems({toc, minHeadingLevel: 1, maxHeadingLevel: 3})).toBe(
      true,
    );
    expect(hasTOCItems({toc, minHeadingLevel: 2, maxHeadingLevel: 4})).toBe(
      true,
    );
  });
});
