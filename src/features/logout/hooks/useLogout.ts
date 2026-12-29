"use client";

import { useMutation } from "@tanstack/react-query";

import { notifyLoggedOut } from "@/entities/user";
import type { APIError } from "@/shared/api";

import { logoutService } from "../api";

export const LOGOUT_MUTATION_KEY = ["logout"];

/** 캐시 비우기와 화면 이동은 `app`의 `auth-provider`가 알림을 받아 처리한다. */
export const useLogout = () =>
  useMutation<void, APIError, void>({
    mutationKey: LOGOUT_MUTATION_KEY,
    mutationFn: () => logoutService.logout(),
    onSuccess: notifyLoggedOut,
  });
