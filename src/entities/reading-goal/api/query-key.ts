import { createQueryKeys } from "@lukemorales/query-key-factory";

import type { ReadingGoalListParamsDTO } from "./reading-goal.dto";

export const readingGoalQueryKeys = createQueryKeys("reading-goal", {
  list: (params: ReadingGoalListParamsDTO) => ({
    queryKey: [params],
  }),
  detail: (id: number) => ({
    queryKey: [id],
  }),
});
