import { NextRequest } from "next/server";
import { addCartItemHandler } from "@/app/api/cart/route";

export async function POST(req: NextRequest) {
  return addCartItemHandler(req);
}
