import { NextResponse } from "next/server";

export async function GET(request: Request) {
  const query = new URL(request.url).searchParams.get("query")?.trim();
  if (!query) return NextResponse.json({ status: "INVALID_QUERY", items: [] }, { status: 400 });

  const base = process.env.NEXT_PUBLIC_API_URL?.replace(/\/+$/, "");
  const mockItems = [1, 2, 3, 4, 5].map((index) => ({
    title: `${query} 관련 사진 ${index}`,
    thumbnailUrl: `/images/character/Oni_total.png`,
    sourceUrl: `https://search.naver.com/search.naver?where=image&query=${encodeURIComponent(query)}`,
    sourceName: "네이버 이미지 검색",
  }));

  // 로컬 UI 확인용. 운영 빌드에서는 목데이터를 사용하지 않는다.
  const isLocal = process.env.NODE_ENV !== "production";
  if (!base) return NextResponse.json(isLocal
    ? { status: "MOCK", query, items: mockItems }
    : { status: "UNAVAILABLE", reason: "API_NOT_CONFIGURED", items: [] });

  try {
    const response = await fetch(`${base}/api/v1/related-images?query=${encodeURIComponent(query)}`, {
      headers: { Accept: "application/json" },
      signal: AbortSignal.timeout(8000),
      cache: "no-store",
    });
    const payload = await response.json().catch(() => ({ status: "UNAVAILABLE", items: [] }));
    if (response.status === 404 && isLocal) {
      return NextResponse.json({ status: "MOCK", query, items: mockItems });
    }
    return NextResponse.json(payload, { status: response.ok ? 200 : 502 });
  } catch {
    return NextResponse.json({ status: "UNAVAILABLE", reason: "API_REQUEST_FAILED", items: [] });
  }
}
