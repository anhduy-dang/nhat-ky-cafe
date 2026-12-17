import { NextResponse, type NextFetchEvent, type NextRequest } from "next/server";
import { auth } from "@/auth";
import { bienConThieu } from "@/lib/env";

// Proxy chỉ giữ cho phiên đăng nhập luôn mới (tự làm mới token Google và ghi lại cookie).
// Việc kiểm tra quyền chủ website nằm ở từng trang, route và server action.
type ProxyAuth = (req: NextRequest, ev: NextFetchEvent) => Promise<Response | undefined>;

export async function proxy(req: NextRequest, ev: NextFetchEvent) {
  if (bienConThieu().length > 0) return NextResponse.next();
  return (await (auth as unknown as ProxyAuth)(req, ev)) ?? NextResponse.next();
}

export const config = {
  matcher: ["/((?!api/auth|_next/static|_next/image|hinh/|favicon.ico|icon.svg).*)"],
};
