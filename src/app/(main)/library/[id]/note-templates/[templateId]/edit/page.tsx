import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { EditBookNoteTemplateView } from "@/views/book-note-template-view";

export const metadata: Metadata = {
  title: "기록법 수정",
};

const isId = (value: number) => Number.isSafeInteger(value) && value > 0;

export default async function EditBookNoteTemplatePage({
  params,
}: {
  params: Promise<{ id: string; templateId: string }>;
}) {
  const { id, templateId } = await params;
  const ids = { myBookId: Number(id), templateId: Number(templateId) };

  if (!isId(ids.myBookId) || !isId(ids.templateId)) notFound();

  return <EditBookNoteTemplateView {...ids} />;
}
