"use client";

import { useMemo } from "react";

import { useFormWithSchema } from "@/shared/hooks";

import { createUpdateProfileSchema, type UpdateProfileInput } from "../model";

/** @param initial 처음 값. 다시 그려도 같은 객체를 넘긴다. */
export const useUpdateProfileForm = (initial: UpdateProfileInput) => {
  const schema = useMemo(() => createUpdateProfileSchema(initial), [initial]);

  return useFormWithSchema(schema, { defaultValues: initial });
};
