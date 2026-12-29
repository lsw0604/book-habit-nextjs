"use client";

import { useMemo } from "react";

import { useFetchQuotes } from "@/entities/quote";
import { useFetchReadingLogsInRange } from "@/entities/reading-log";
import type { BookNoteMaterial } from "@/features/save-book-note";

import { toBookNoteMaterials } from "../lib";

/**
 * 노트에 가져올 수 있는 글. 아직 못 받았거나 실패한 쪽은 없는 것으로 친다. 가져오기는
 * 거드는 기능이라, 실패해도 노트는 그대로 쓸 수 있어야 한다.
 */
export const useBookNoteMaterials = (myBookId: number): BookNoteMaterial[] => {
  const { data: quotes } = useFetchQuotes(myBookId);
  const { data: logs } = useFetchReadingLogsInRange({ myBookId });

  return useMemo(
    () => toBookNoteMaterials(quotes ?? [], logs ?? []),
    [quotes, logs],
  );
};
