"use client";

import { useFormWithSchema } from "@/shared/hooks";

import { manageMyBookTagSchema } from "../model";

export const useCreateMyBookTagForm = () =>
  useFormWithSchema(manageMyBookTagSchema, { defaultValues: { tagValue: "" } });
