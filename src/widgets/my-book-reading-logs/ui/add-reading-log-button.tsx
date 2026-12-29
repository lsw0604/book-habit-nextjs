"use client";

import { PlusIcon } from "lucide-react";
import { useState } from "react";

import type { MyBookDetail } from "@/entities/my-book";
import { SaveReadingLogForm } from "@/features/save-reading-log";
import {
  Button,
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/shared/ui";

interface AddReadingLogButtonProps {
  myBook: Pick<MyBookDetail, "id" | "currentPage" | "totalPage">;
}

/** 서재 상세의 주요 버튼. 스크롤하지 않고 누를 수 있게 목록이 아니라 화면 머리에 둔다. */
export function AddReadingLogButton({ myBook }: AddReadingLogButtonProps) {
  const [isOpen, setIsOpen] = useState(false);
  const close = () => setIsOpen(false);

  return (
    <>
      <Button className="self-start" onClick={() => setIsOpen(true)}>
        <PlusIcon />
        기록 추가
      </Button>

      <Dialog
        open={isOpen}
        onOpenChange={(open) => {
          if (!open) close();
        }}
        disablePointerDismissal
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>독서 기록 추가</DialogTitle>
          </DialogHeader>
          <SaveReadingLogForm
            myBook={myBook}
            onSaved={close}
            onCancel={close}
          />
        </DialogContent>
      </Dialog>
    </>
  );
}
