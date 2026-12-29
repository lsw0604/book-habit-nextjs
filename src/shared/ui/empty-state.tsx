import type { LucideIcon } from "lucide-react";
import type { ComponentProps, ReactNode } from "react";

import { cn } from "@/shared/lib";

interface EmptyStateProps extends Omit<ComponentProps<"div">, "title"> {
  icon: LucideIcon;
  title: string;
  description?: ReactNode;
  variant?: "default" | "error";
  /**
   * 여러 구역이 이어지는 화면에서 한 구역만 비었을 때. 그림 없이 왼쪽에 붙여 한두 줄로
   * 줄인다. 빈 구역이 내용 있는 구역만큼 자리를 차지하지 않게 한다.
   */
  compact?: boolean;
  /** 다음 행동 버튼 하나. */
  children?: ReactNode;
}

/** 보여줄 것이 없거나 불러오지 못했을 때 그 자리를 채운다. */
export function EmptyState({
  icon: Icon,
  title,
  description,
  variant = "default",
  compact = false,
  children,
  className,
  ...props
}: EmptyStateProps) {
  return (
    <div
      data-slot="empty-state"
      className={cn(
        "flex w-full flex-col",
        compact
          ? "items-start gap-3"
          : "h-full items-center justify-center gap-6 px-4 py-16 text-center",
        className,
      )}
      {...props}
    >
      {/* 제목에 사용자가 입력한 검색어가 실릴 수 있어 폭을 가둔다. */}
      <div
        className={cn(
          "flex flex-col wrap-break-word",
          compact ? "gap-1" : "max-w-xs items-center gap-4",
        )}
      >
        {compact ? null : (
          <div className="grid size-16 place-content-center rounded-2xl bg-tertiary">
            <Icon
              size={24}
              strokeWidth={2}
              aria-hidden
              className={
                variant === "error"
                  ? "text-destructive-text"
                  : "text-foreground-variant"
              }
            />
          </div>
        )}

        <div className="flex flex-col gap-1">
          <h3
            className={cn(
              compact
                ? "text-sm leading-normal text-foreground-variant"
                : "text-base leading-[1.6] font-semibold text-title",
              compact && variant === "error" && "text-destructive-text",
            )}
          >
            {title}
          </h3>
          {description ? (
            <p className="text-sm leading-normal whitespace-pre-line text-muted-foreground">
              {description}
            </p>
          ) : null}
        </div>
      </div>

      {children}
    </div>
  );
}
