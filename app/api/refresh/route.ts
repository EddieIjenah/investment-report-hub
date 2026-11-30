// プル・トゥ・リフレッシュ用エンドポイント
// 株価フェッチのキャッシュタグを即時失効させ（expire: 0）、
// 指定ページのルートキャッシュも無効化する。
// クライアントはこの後に router.refresh() を呼ぶことで、
// 1時間キャッシュを待たずに最新株価で再描画できる。
import { revalidatePath, revalidateTag } from "next/cache";
import { STOCK_PRICES_TAG } from "@/lib/prices";

export async function POST(request: Request) {
  let path: string | null = null;
  try {
    const body = await request.json();
    if (typeof body?.path === "string" && body.path.startsWith("/")) {
      path = body.path;
    }
  } catch {
    // パス未指定でもタグ無効化は行う
  }

  revalidateTag(STOCK_PRICES_TAG, { expire: 0 });
  if (path) {
    revalidatePath(path);
  }

  return Response.json({ ok: true, revalidatedAt: Date.now() });
}
