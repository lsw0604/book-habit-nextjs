import { createQueryKeys } from "@lukemorales/query-key-factory";

import type { TagListParamsDTO } from "./tag.dto";

export const tagQueryKeys = createQueryKeys("tag", {
  list: (params: TagListParamsDTO) => ({
    queryKey: [params],
  }),
});
