type Ordered = { id: string; data: { order?: number } };

export const byOrder = (a: Ordered, b: Ordered) =>
  (a.data.order ?? Infinity) - (b.data.order ?? Infinity) || a.id.localeCompare(b.id);
