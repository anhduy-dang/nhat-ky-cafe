import { describe, expect, it, vi } from "vitest";
import { LoiGoogle, taoGoogleApi } from "./google-api";

function phanHoi(status: number, body: unknown = {}) {
  return new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json" } });
}

describe("taoGoogleApi", () => {
  it("gửi kèm access token", async () => {
    const fetchFn = vi.fn(async () => phanHoi(200, { ok: 1 }));
    const api = taoGoogleApi("tok", { fetchFn, ngu: async () => {} });
    await expect(api.json("https://x")).resolves.toEqual({ ok: 1 });
    const init = (fetchFn.mock.calls[0] as unknown as [string, RequestInit])[1];
    expect(new Headers(init.headers).get("Authorization")).toBe("Bearer tok");
  });

  it("thử lại khi gặp 429 và 5xx, tối đa 3 lần", async () => {
    const fetchFn = vi
      .fn()
      .mockResolvedValueOnce(phanHoi(429))
      .mockResolvedValueOnce(phanHoi(503))
      .mockResolvedValueOnce(phanHoi(200, { ok: 1 }));
    const ngu = vi.fn(async () => {});
    const api = taoGoogleApi("tok", { fetchFn, ngu });
    await expect(api.json("https://x")).resolves.toEqual({ ok: 1 });
    expect(fetchFn).toHaveBeenCalledTimes(3);
    expect(ngu).toHaveBeenCalledTimes(2);
  });

  it("dừng sau 3 lần thử lại và báo lỗi", async () => {
    const fetchFn = vi.fn(async () => phanHoi(500));
    const api = taoGoogleApi("tok", { fetchFn, ngu: async () => {} });
    await expect(api.json("https://x")).rejects.toMatchObject({ status: 500 });
    expect(fetchFn).toHaveBeenCalledTimes(4);
  });

  it("không thử lại với 403, 404", async () => {
    const fetchFn = vi.fn(async () => phanHoi(404, { error: { message: "File not found" } }));
    const api = taoGoogleApi("tok", { fetchFn, ngu: async () => {} });
    const loi = (await api.json("https://x").catch((e: unknown) => e)) as LoiGoogle;
    expect(loi).toBeInstanceOf(LoiGoogle);
    expect(loi.status).toBe(404);
    expect(fetchFn).toHaveBeenCalledTimes(1);
  });
});
