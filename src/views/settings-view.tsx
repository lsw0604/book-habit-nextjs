"use client";

import { useState } from "react";

import { useFetchMyBooks } from "@/entities/my-book";
import { useSession, type User } from "@/entities/user";
import { DeleteAccountDialog } from "@/features/delete-account";
import { UpdateProfileForm } from "@/features/update-profile";
import { Button, QueryState, Section, Skeleton } from "@/shared/ui";

/** 설정. 계정 메뉴에서 들어온다. 로그인이 필요한 화면이라 세션을 직접 조회한다. */
export function SettingsView() {
  const { data: user, isPending, error, refetch } = useSession();

  return (
    <div className="mx-auto flex w-full max-w-280 flex-col gap-8 px-4 py-6 md:px-12 md:py-10">
      <h1 className="text-[1.75rem] leading-tight font-bold tracking-[-0.02em] text-title md:text-[2rem]">
        설정
      </h1>
      <QueryState
        isPending={isPending}
        // 다시 불러오다 실패해도 받아 둔 정보가 있으면 쓰던 폼을 지우지 않는다.
        isError={!user}
        error={error}
        onRetry={refetch}
        errorTitle="내 정보를 불러오지 못했어요"
        skeleton={<SettingsSkeleton />}
      >
        {user && (
          <div className="flex max-w-120 flex-col gap-12">
            <ProfileSection user={user} />
            <DeleteAccountSection user={user} />
          </div>
        )}
      </QueryState>
    </div>
  );
}

function ProfileSection({ user }: { user: User }) {
  const [isSaved, setIsSaved] = useState(false);
  const hideNotice = () => setIsSaved(false);

  return (
    <Section title="프로필">
      {/* 저장한 뒤 다시 고치기 시작하면 "저장했어요"가 지금 값을 가리키지 않는다. */}
      <div onChangeCapture={hideNotice} onClickCapture={hideNotice}>
        <UpdateProfileForm user={user} onSaved={() => setIsSaved(true)} />
      </div>
      <p
        role="status"
        className="min-h-[1.5em] text-sm leading-normal text-foreground-variant sm:text-right"
      >
        {isSaved ? "프로필을 저장했어요." : null}
      </p>
    </Section>
  );
}

function DeleteAccountSection({ user }: { user: User }) {
  const { data: myBooks } = useFetchMyBooks();
  const [isOpen, setIsOpen] = useState(false);

  return (
    <Section title="계정 삭제">
      <p className="text-sm leading-normal wrap-break-word text-foreground-variant">
        {user.email} 계정과 서재에 남긴 기록이 모두 사라져요.
      </p>
      <Button
        variant="secondary"
        className="self-start"
        onClick={() => setIsOpen(true)}
      >
        계정 삭제
      </Button>
      <DeleteAccountDialog
        open={isOpen}
        userId={user.id}
        bookCount={myBooks?.length ?? null}
        onCancel={() => setIsOpen(false)}
      />
    </Section>
  );
}

function SettingsSkeleton() {
  return (
    <div
      role="status"
      aria-label="내 정보를 불러오는 중"
      className="flex max-w-120 flex-col gap-5"
    >
      <Skeleton className="h-6 w-16" />
      {["이름", "생년월일", "성별"].map((field) => (
        <div key={field} className="flex flex-col gap-2">
          <Skeleton className="h-3.5 w-14" />
          <Skeleton className="h-10.5 w-full" />
        </div>
      ))}
    </div>
  );
}
