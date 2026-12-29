import { cn } from "@/shared/lib";
import { LucideIcon } from "lucide-react";

export interface MyBookButtonProps {
  onClick: () => void;
  icon: LucideIcon;
  label: string;
  isActive?: boolean;
  disabled?: boolean;
  className?: string;
  /**
   * 스크린리더가 읽을 이름. 누른 결과가 라벨만으로 예측되지 않을 때 쓴다
   * (예: 이미 선택된 상태를 다시 누르면 서재에서 빠지는 경우).
   */
  "aria-label"?: string;
}

/** 회색 트랙(`rounded-md bg-muted p-[3px]`) 안에 나란히 놓는 상태 버튼. */
export function MyBookButton({
  onClick,
  icon: Icon,
  label,
  isActive = false,
  disabled,
  className,
  "aria-label": ariaLabel,
}: MyBookButtonProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      // 고른 칸은 색과 그림자로만 보이므로 스크린리더에는 따로 알린다.
      aria-pressed={isActive}
      aria-label={ariaLabel}
      className={cn(
        "flex h-9 items-center justify-center gap-1.5 rounded-sm text-[0.8125rem] font-semibold transition-colors duration-120 outline-none focus-visible:ring-2 focus-visible:ring-ring pointer-coarse:h-11",
        "disabled:pointer-events-none disabled:cursor-not-allowed disabled:text-disabled-foreground",
        isActive
          ? "bg-raised text-foreground shadow-raised"
          : "text-foreground-variant hover:bg-secondary-hover hover:text-foreground",
        className,
      )}
    >
      <Icon size={16} aria-hidden />
      {label}
    </button>
  );
}
