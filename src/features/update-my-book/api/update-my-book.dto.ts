import { MyBookStatus } from "@/entities/my-book";

export interface RequestUpdateMyBookDTO {
  status?: MyBookStatus;
  rating?: number;
}
