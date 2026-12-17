import { NextResponse, type NextRequest } from "next/server";
import { handlers } from "@/auth";
import { bienConThieu } from "@/lib/env";

function chuaCauHinh() {
  return NextResponse.json({ loi: "Chưa cấu hình xong" }, { status: 503 });
}

export async function GET(req: NextRequest) {
  if (bienConThieu().length > 0) return chuaCauHinh();
  return handlers.GET(req);
}

export async function POST(req: NextRequest) {
  if (bienConThieu().length > 0) return chuaCauHinh();
  return handlers.POST(req);
}
