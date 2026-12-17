// Làm mới access token Google bằng refresh token. Chạy ở máy chủ.
export const PHAM_VI_GOOGLE = [
  "openid",
  "email",
  "profile",
  "https://www.googleapis.com/auth/drive.file",
].join(" ");

export const PHAM_VI_DRIVE = "https://www.googleapis.com/auth/drive.file";

export type TokenMoi = {
  accessToken: string;
  /** Thời điểm hết hạn, tính bằng giây (Unix). */
  hetHanLuc: number;
  refreshToken?: string;
};

export class LoiLamMoiToken extends Error {}

export async function lamMoiToken(
  refreshToken: string,
  fetchFn: typeof fetch = fetch,
): Promise<TokenMoi> {
  const res = await fetchFn("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      client_id: process.env.AUTH_GOOGLE_ID ?? "",
      client_secret: process.env.AUTH_GOOGLE_SECRET ?? "",
      grant_type: "refresh_token",
      refresh_token: refreshToken,
    }),
    cache: "no-store",
  });
  const data = (await res.json().catch(() => ({}))) as {
    access_token?: string;
    expires_in?: number;
    refresh_token?: string;
  };
  if (!res.ok || !data.access_token) {
    // Không ghi nội dung trả về vào log vì có thể chứa thông tin nhạy cảm.
    throw new LoiLamMoiToken(`Google từ chối làm mới token (HTTP ${res.status})`);
  }
  return {
    accessToken: data.access_token,
    hetHanLuc: Math.floor(Date.now() / 1000) + (data.expires_in ?? 3600),
    refreshToken: data.refresh_token,
  };
}

/** Token sắp hết hạn trong 60 giây tới thì coi như đã hết. */
export function tokenDaHetHan(hetHanLuc: number | undefined, bayGio = Date.now()): boolean {
  if (!hetHanLuc) return true;
  return bayGio >= (hetHanLuc - 60) * 1000;
}
