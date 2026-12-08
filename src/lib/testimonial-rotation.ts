export interface QuoteRotation {
  order: number[];
  position: number;
}

/** Fisher–Yates: each quote appears once per cycle; never immediately repeat at a cycle boundary. */
export function shuffledQuoteOrder(count: number, lastIndex?: number, random = Math.random): number[] {
  if (!Number.isSafeInteger(count) || count < 0) throw new RangeError("Invalid quote count");
  const order = Array.from({ length: count }, (_, i) => i);
  for (let i = order.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [order[i], order[j]] = [order[j], order[i]];
  }
  if (count > 1 && order[0] === lastIndex) {
    const j = 1 + Math.floor(random() * (count - 1));
    [order[0], order[j]] = [order[j], order[0]];
  }
  return order;
}

export function nextQuote(state: QuoteRotation, random = Math.random): QuoteRotation {
  if (state.order.length < 2) return state;
  if (state.position < state.order.length - 1) return { ...state, position: state.position + 1 };
  return { order: shuffledQuoteOrder(state.order.length, state.order[state.position], random), position: 0 };
}

export function previousQuote(state: QuoteRotation): QuoteRotation {
  if (state.order.length < 2) return state;
  return { ...state, position: (state.position + state.order.length - 1) % state.order.length };
}

/** Consistent eight-second rotation; readers can pause for additional time. */
export function quoteReadingTime(_quote: string): number {
  return 8_000;
}
