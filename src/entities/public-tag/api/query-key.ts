import { createQueryKeys } from "@lukemorales/query-key-factory";

import type { PublicTagListParamsDTO } from "./public-tag.dto";

export const publicTagQueryKeys = createQueryKeys("public-tag", {
  list: (params: PublicTagListParamsDTO) => ({
    queryKey: [params],
  }),
});
