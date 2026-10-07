import type { MyBookTagDTO } from "../api";
import type { MyBookTag } from "../model";

export const toMyBookTagViewModel = (dto: MyBookTagDTO): MyBookTag => ({
  id: dto.id,
  myBookId: dto.myBookId,
  tagId: dto.tag.id,
  value: dto.tag.value,
});
