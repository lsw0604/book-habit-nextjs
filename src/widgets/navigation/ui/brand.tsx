/** 로고. 브랜드 로즈(#FF9494)는 여기처럼 작은 면적에만 쓴다. */
export function Brand() {
  return (
    <span className="flex items-center gap-2 text-base font-bold tracking-[-0.02em] text-title">
      <span aria-hidden className="size-5 rounded-sm bg-brand" />
      Book Habit
    </span>
  );
}
