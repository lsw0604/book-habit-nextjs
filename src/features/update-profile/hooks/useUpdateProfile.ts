"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";

import { type UserDTO, userQueryKeys } from "@/entities/user";
import type { APIError } from "@/shared/api";

import { type RequestUpdateProfileDTO, updateProfileService } from "../api";

interface UpdateProfileVariables {
  id: number;
  payload: RequestUpdateProfileDTO;
}

export const useUpdateProfile = () => {
  const { updateProfile } = updateProfileService;
  const queryClient = useQueryClient();

  return useMutation<UserDTO, APIError, UpdateProfileVariables>({
    mutationFn: ({ id, payload }) => updateProfile(id, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: userQueryKeys.me.queryKey });
    },
  });
};
