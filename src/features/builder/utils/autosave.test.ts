import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { createAutosave } from "./autosave";

beforeEach(() => void vi.useFakeTimers());
afterEach(() => void vi.useRealTimers());

it("gộp các thay đổi liên tiếp và chỉ lưu bản mới nhất", async () => {
  const save = vi.fn(async () => {});
  const autosave = createAutosave<number>({ save });
  autosave.schedule(1);
  await vi.advanceTimersByTimeAsync(1000);
  autosave.schedule(2);
  await vi.advanceTimersByTimeAsync(1499);
  expect(save).not.toHaveBeenCalled();
  expect(autosave.getStatus()).toBe("dirty");
  await vi.advanceTimersByTimeAsync(1);
  expect(save.mock.calls).toEqual([[2]]);
  expect(autosave.getStatus()).toBe("saved");
});

it("vẫn lưu sau maxWait khi người dùng gõ liên tục", async () => {
  const save = vi.fn(async () => {});
  const autosave = createAutosave<number>({ save, delay: 1500, maxWait: 5000 });
  for (let i = 0; i < 11; i++) {
    autosave.schedule(i);
    await vi.advanceTimersByTimeAsync(500);
  }
  expect(save).toHaveBeenCalledTimes(1);
});

it("không chạy song song; flush chờ cả thay đổi đến trong lúc đang lưu", async () => {
  let active = 0;
  const saved: number[] = [];
  const autosave = createAutosave<number>({
    save: async (value) => {
      expect(++active).toBe(1);
      await new Promise((resolve) => setTimeout(resolve, 100));
      active--;
      saved.push(value);
    },
  });
  autosave.schedule(1);
  const first = autosave.flush();
  autosave.schedule(2);
  const second = autosave.flush();
  await vi.advanceTimersByTimeAsync(200);
  await Promise.all([first, second]);
  expect(saved).toEqual([1, 2]);
});

it("giữ lại thay đổi khi lưu lỗi để thử lại", async () => {
  const save = vi.fn<(value: number) => Promise<void>>().mockRejectedValueOnce(new Error("mất mạng"));
  save.mockResolvedValue();
  const autosave = createAutosave<number>({ save });
  autosave.schedule(7);
  await expect(autosave.flush()).rejects.toThrow("mất mạng");
  expect(autosave.getStatus()).toBe("error");
  await autosave.flush();
  expect(save).toHaveBeenLastCalledWith(7);
  expect(autosave.getStatus()).toBe("saved");
});
