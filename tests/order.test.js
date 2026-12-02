import { expect, test } from 'bun:test';
import { byOrder } from '../src/lib/order.ts';

test('FR-006: items with order come first by number, items without order come last and are kept, ties sort by id', () => {
  const items = [
    { id: 'b', data: {} },
    { id: 'a', data: { order: 2 } },
    { id: 'c', data: { order: 1 } },
    { id: 'a2', data: {} },
    { id: 'z', data: { order: 0 } },
    { id: 'y', data: { order: 2 } },
  ];
  expect(items.sort(byOrder).map((item) => item.id)).toEqual(['z', 'c', 'a', 'y', 'a2', 'b']);
});
