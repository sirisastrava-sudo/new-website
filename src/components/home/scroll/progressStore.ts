type Listener = () => void;

let progress = 0;
const listeners = new Set<Listener>();

export function getProgress(): number {
  return progress;
}

export function setProgress(nextProgress: number): void {
  const next = Math.min(1, Math.max(0, nextProgress));
  if (Math.abs(next - progress) < 0.0005) return;
  progress = next;
  listeners.forEach((listener) => listener());
}

export function subscribeProgress(listener: Listener): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function resetProgress(): void {
  setProgress(0);
}
