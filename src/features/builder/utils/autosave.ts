export type SaveStatus = "saved" | "dirty" | "saving" | "error";

type Options<T> = {
  save: (value: T) => Promise<void>;
  delay?: number;
  maxWait?: number;
};

/**
 * Debounce + maxWait, và tối đa một request tại một thời điểm.
 * Thay đổi đến trong lúc đang lưu sẽ được lưu ngay sau đó, nên bản cũ không thể ghi đè bản mới.
 */
export function createAutosave<T>({ save, delay = 1500, maxWait = 10_000 }: Options<T>) {
  let pending: { value: T } | null = null;
  let running: Promise<void> | null = null;
  let timer: ReturnType<typeof setTimeout> | undefined;
  let firstPendingAt: number | null = null;
  let status: SaveStatus = "saved";
  const listeners = new Set<() => void>();

  const setStatus = (next: SaveStatus) => {
    if (next === status) return;
    status = next;
    listeners.forEach((listener) => listener());
  };

  const drain = async () => {
    try {
      while (pending) {
        const current = pending;
        pending = null;
        firstPendingAt = null;
        setStatus("saving");
        try {
          await save(current.value);
        } catch (error) {
          pending ??= current;
          setStatus("error");
          throw error;
        }
      }
      setStatus("saved");
    } finally {
      running = null;
    }
  };

  /** Lưu ngay phần đang chờ; resolve khi mọi thay đổi đã được ghi, reject nếu lưu thất bại. */
  const flush = (): Promise<void> => {
    clearTimeout(timer);
    if (!running && !pending) return Promise.resolve();
    running ??= drain();
    return running;
  };

  return {
    flush,
    schedule(value: T) {
      pending = { value };
      firstPendingAt ??= Date.now();
      if (status !== "saving") setStatus("dirty");
      clearTimeout(timer);
      const remaining = firstPendingAt + maxWait - Date.now();
      timer = setTimeout(
        // Lỗi đã được phản ánh qua status "error".
        () => void flush().catch(() => {}),
        Math.max(0, Math.min(delay, remaining)),
      );
    },
    getStatus: () => status,
    subscribe(listener: () => void) {
      listeners.add(listener);
      return () => void listeners.delete(listener);
    },
  };
}

export type Autosave<T> = ReturnType<typeof createAutosave<T>>;
