"use client";

import { useMutation } from "@tanstack/react-query";

import { notifyLoggedOut, type UserDTO } from "@/entities/user";
import type { APIError } from "@/shared/api";

import { deleteAccountService } from "../api";

/**
 * 변수는 유저 ID다. 캐시 비우기와 화면 이동은 `app`의 `auth-provider`가 알림을 받아 처리한다.
 */
export const useDeleteAccount = () =>
  useMutation<UserDTO, APIError, number>({
    mutationFn: (id) => deleteAccountService.deleteAccount(id),
    onSuccess: notifyLoggedOut,
  });
