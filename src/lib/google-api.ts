// Gọi Google API bằng fetch, có thử lại khi gặp 429 hoặc 5xx.

export class LoiGoogle extends Error {
  constructor(
    public readonly status: number,
    message: string,
  ) {
    super(message);
    this.name = "LoiGoogle";
  }
}

export type TuyChonGoi = {
  fetchFn?: typeof fetch;
  ngu?: (ms: number) => Promise<void>;
  /** Số lần thử lại tối đa, mặc định 3. */
  soLanThuLai?: number;
};

const nguMacDinh = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));

function nenThuLai(status: number) {
  return status === 429 || status >= 500;
}

export type GoogleApi = {
  goi: (url: string, init?: RequestInit) => Promise<Response>;
  json: <T>(url: string, init?: RequestInit) => Promise<T>;
};

export function taoGoogleApi(accessToken: string, tuyChon: TuyChonGoi = {}): GoogleApi {
  const fetchFn = tuyChon.fetchFn ?? fetch;
  const ngu = tuyChon.ngu ?? nguMacDinh;
  const soLanThuLai = tuyChon.soLanThuLai ?? 3;

  async function goi(url: string, init: RequestInit = {}): Promise<Response> {
    const headers = new Headers(init.headers);
    headers.set("Authorization", `Bearer ${accessToken}`);
    let lan = 0;
    for (;;) {
      let res: Response | undefined;
      let loiMang: unknown;
      try {
        res = await fetchFn(url, { ...init, headers, cache: "no-store" });
      } catch (e) {
        loiMang = e;
      }
      const thuLai = res ? nenThuLai(res.status) : true;
      if (!thuLai && res) {
        if (res.ok) return res;
        const chiTiet = await res.text().catch(() => "");
        throw new LoiGoogle(res.status, tomTatLoi(res.status, chiTiet));
      }
      if (lan >= soLanThuLai) {
        if (res) throw new LoiGoogle(res.status, tomTatLoi(res.status, await res.text().catch(() => "")));
        throw new LoiGoogle(0, `Không kết nối được Google: ${String(loiMang)}`);
      }
      // Giãn cách: 0,5 s, 1 s, 2 s, cộng thêm một chút ngẫu nhiên.
      await ngu(500 * 2 ** lan + Math.floor(Math.random() * 200));
      lan++;
    }
  }

  return {
    goi,
    async json<T>(url: string, init?: RequestInit) {
      const res = await goi(url, init);
      return (await res.json()) as T;
    },
  };
}

function tomTatLoi(status: number, noiDung: string): string {
  try {
    const data = JSON.parse(noiDung) as { error?: { message?: string } };
    if (data.error?.message) return `Google trả lỗi ${status}: ${data.error.message}`;
  } catch {
    // bỏ qua
  }
  return `Google trả lỗi ${status}`;
}
