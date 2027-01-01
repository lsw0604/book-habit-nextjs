"use client";

import {
  closestCenter,
  DndContext,
  PointerSensor,
  useSensor,
  useSensors,
  type Modifier,
} from "@dnd-kit/core";
import {
  SortableContext,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import type { ReactNode } from "react";

interface SortableSectionsProps {
  /** 칸의 순서대로 놓은 id. */
  ids: string[];
  onMove: (from: number, to: number) => void;
  children: ReactNode;
}

/**
 * 위아래로만, 목록 안에서만 움직인다. 목록 밖으로 나가게 두면 끌리는 칸이 페이지를 늘려 화면
 * 끝의 자동 스크롤이 멈추지 않는다.
 */
export const stayInList: Modifier = ({
  transform,
  draggingNodeRect,
  containerNodeRect,
}) => {
  if (!draggingNodeRect || !containerNodeRect) return { ...transform, x: 0 };

  const highest = containerNodeRect.top - draggingNodeRect.top;
  const lowest = containerNodeRect.bottom - draggingNodeRect.bottom;
  return {
    ...transform,
    x: 0,
    y: Math.min(Math.max(transform.y, highest), lowest),
  };
};

/** dnd-kit의 기본 안내는 영어이고 스페이스로 집으라고 한다. 이 폼은 손잡이의 메뉴와 직접 쓴 알림으로 대신한다. */
const NO_ANNOUNCEMENTS = {
  onDragStart: () => undefined,
  onDragOver: () => undefined,
  onDragEnd: () => undefined,
  onDragCancel: () => undefined,
};

/** 손잡이로 끌어 칸의 순서를 바꾸는 범위. 키보드로는 손잡이의 메뉴로 옮긴다. */
export function SortableSections({
  ids,
  onMove,
  children,
}: SortableSectionsProps) {
  const sensors = useSensors(
    // 조금 움직여야 끌기로 본다. 그냥 누르면 메뉴를 연다.
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
  );

  return (
    <DndContext
      // 정해 주지 않으면 서버와 브라우저에서 id가 달라진다.
      id="template-sections"
      sensors={sensors}
      collisionDetection={closestCenter}
      modifiers={[stayInList]}
      accessibility={{
        announcements: NO_ANNOUNCEMENTS,
        screenReaderInstructions: { draggable: "" },
      }}
      onDragEnd={({ active, over }) => {
        if (!over || active.id === over.id) return;
        onMove(ids.indexOf(String(active.id)), ids.indexOf(String(over.id)));
      }}
    >
      <SortableContext items={ids} strategy={verticalListSortingStrategy}>
        {children}
      </SortableContext>
    </DndContext>
  );
}
