import { LibraryIcon } from "lucide-react";
import Link from "next/link";

import { cn } from "@/shared/lib";
import { buttonVariants, EmptyState } from "@/shared/ui";

/** Next 기본 404는 OS 다크 설정을 따라가 라이트 전용인 앱 셸 안에서 검게 뜬다. */
export default function MyBookNotFound() {
  return (
    <EmptyState
      icon={LibraryIcon}
      title="서재에서 찾을 수 없는 책이에요"
      description="주소가 올바른지 확인해 주세요."
    >
      <Link
        href="/library"
        className={cn(buttonVariants({ variant: "secondary", size: "sm" }))}
      >
        서재로 돌아가기
      </Link>
    </EmptyState>
  );
}
