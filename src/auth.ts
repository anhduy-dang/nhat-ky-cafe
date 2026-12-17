import NextAuth, { type NextAuthConfig } from "next-auth";
import Google from "next-auth/providers/google";
import { LoiLamMoiToken, PHAM_VI_DRIVE, PHAM_VI_GOOGLE, lamMoiToken, tokenDaHetHan } from "@/lib/google-token";

declare module "next-auth" {
  interface Session {
    /** "het-han" khi Google không cho làm mới token nữa: cần đăng nhập lại. */
    loi?: "het-han";
    thieuQuyenDrive?: boolean;
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    accessToken?: string;
    hetHanLuc?: number;
    refreshToken?: string;
    thieuQuyenDrive?: boolean;
    loi?: "het-han";
  }
}

// Cấu hình tạo lúc chạy, để build vẫn chạy được khi chưa có biến môi trường.
function cauHinh(): NextAuthConfig {
  return {
    trustHost: true,
    session: { strategy: "jwt", maxAge: 30 * 24 * 60 * 60 },
    pages: { signIn: "/dang-nhap", error: "/dang-nhap" },
    providers: [
      Google({
        authorization: {
          params: {
            scope: PHAM_VI_GOOGLE,
            access_type: "offline",
            prompt: "consent",
            response_type: "code",
          },
        },
      }),
    ],
    callbacks: {
      signIn({ profile }) {
        // Tài khoản Google nào cũng đăng nhập được, chỉ cần có email.
        // Folder ảnh và file Sheet vẫn chỉ mở được với tài khoản có quyền trên Drive.
        return typeof profile?.email === "string" && profile.email.length > 0;
      },
      async jwt({ token, account }) {
        if (account) {
          // Vừa đăng nhập: giữ token Google trong cookie mã hoá, không lưu id_token, ảnh đại diện.
          return {
            email: token.email,
            name: token.name,
            sub: token.sub,
            accessToken: account.access_token,
            hetHanLuc: account.expires_at,
            refreshToken: account.refresh_token,
            thieuQuyenDrive: !(account.scope ?? "").split(" ").includes(PHAM_VI_DRIVE),
          };
        }
        if (!tokenDaHetHan(token.hetHanLuc)) return token;
        if (!token.refreshToken) return { ...token, loi: "het-han" };
        try {
          const moi = await lamMoiToken(token.refreshToken);
          return {
            ...token,
            accessToken: moi.accessToken,
            hetHanLuc: moi.hetHanLuc,
            refreshToken: moi.refreshToken ?? token.refreshToken,
            loi: undefined,
          };
        } catch (e) {
          if (e instanceof LoiLamMoiToken) return { ...token, loi: "het-han" };
          // Lỗi mạng tạm thời: giữ nguyên, lần sau thử lại.
          return token;
        }
      },
      session({ session, token }) {
        // Chỉ trả email và tên. Không bao giờ đưa token Google xuống trình duyệt.
        return {
          expires: session.expires,
          user: { email: token.email ?? "", name: token.name ?? "" },
          loi: token.loi,
          thieuQuyenDrive: token.thieuQuyenDrive,
        } as typeof session;
      },
    },
  };
}

export const { handlers, auth, signIn, signOut } = NextAuth(() => cauHinh());
