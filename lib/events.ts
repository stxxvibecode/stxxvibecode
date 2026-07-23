export type HuntEvent = {
  type:
    | "founder:joined"
    | "connection:requested"
    | "connection:confirmed"
    | "connection:declined"
    | "lesson:added";
  /** When set, only the stream for this founder receives the event (plus broadcast listeners like the dashboard never see targeted events). */
  targetFounderId?: string;
  payload: Record<string, unknown>;
};

type Subscriber = {
  founderId: string | null;
  send: (event: HuntEvent) => void;
};

const globalForEvents = globalThis as unknown as {
  __huntSubscribers?: Set<Subscriber>;
};

function subscribers(): Set<Subscriber> {
  if (!globalForEvents.__huntSubscribers) {
    globalForEvents.__huntSubscribers = new Set();
  }
  return globalForEvents.__huntSubscribers;
}

export function subscribe(
  founderId: string | null,
  send: (event: HuntEvent) => void
): () => void {
  const sub: Subscriber = { founderId, send };
  subscribers().add(sub);
  return () => subscribers().delete(sub);
}

export function publish(event: HuntEvent) {
  for (const sub of subscribers()) {
    if (event.targetFounderId && sub.founderId !== event.targetFounderId) {
      continue;
    }
    try {
      sub.send(event);
    } catch {
      subscribers().delete(sub);
    }
  }
}
