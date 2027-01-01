import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { CreateBookNoteTemplateView } from "@/views/book-note-template-view";

export const metadata: Metadata = {
  title: "내 기록법 만들기",
};

export default async function CreateBookNoteTemplatePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const myBookId = Number((await params).id);

  if (!Number.isSafeInteger(myBookId) || myBookId <= 0) notFound();

  return <CreateBookNoteTemplateView myBookId={myBookId} />;
}
