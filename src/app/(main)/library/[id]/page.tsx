import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { MyBookDetailView } from "@/views/my-book-detail-view";

export const metadata: Metadata = {
  title: "서재 상세",
};

export default async function MyBookDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const myBookId = Number(id);

  // 조회할 수 없는 ID는 여기서 끊는다. 그대로 넘기면 훅의 `enabled`가 조회를 막고,
  // 비활성 쿼리는 `isPending`이 계속 true라 스켈레톤이 끝나지 않는다.
  if (!Number.isSafeInteger(myBookId) || myBookId <= 0) notFound();

  return <MyBookDetailView myBookId={myBookId} />;
}
