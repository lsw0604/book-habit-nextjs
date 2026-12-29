import * as React from "react"
import { Select as SelectPrimitive } from "@base-ui/react/select"

import { cn } from "@/shared/lib/utils"
import { ChevronDownIcon, CheckIcon, ChevronUpIcon } from "lucide-react"

/**
 * DESIGN.md의 Select에 맞춰 shadcn 기본값을 바꿨다. 모양의 정본은 DESIGN.md, 수치는
 * `docs/design-components.yaml`이고, 쓰는 법은 `/demo/select`(`views/select-demo-view.tsx`)에 있다.
 *
 * 어느 것을 쓰나
 * - 라벨 + 에러가 붙는 보통 폼 칸 → `FormSelect`. options에 `description`까지 받는다.
 * - placeholder · 그룹 · 여러 개 고르기 · 값 표시 바꾸기 · 툴바형 → 이 파일의 부품을 직접 조립한다.
 * - 선택지를 걸러내는 검색 → 이 부품으로는 안 된다. 데모의 Popover 구현을 본다.
 * - 선택지가 2~4개이고 고르는 즉시 화면이 바뀜 → Select 말고 세그먼트(DESIGN.md).
 *
 * `shadcn add select`로 다시 설치하면 덮어써진다. 다시 적용할 것:
 * - 트리거의 `variant`(default 42px 상자 · toolbar 32px ghost)와, 열리면 뒤집히는 화살표.
 * - 고른 항목은 `data-[selected]:`로 잡는다. shadcn의 `data-selected:`는 `="true"`만 잡는데
 *   base-ui는 `data-selected=""`를 붙여서 600이 적용되지 않는다.
 * - 가리키는 항목의 글자색을 자식(`**:`)에까지 내리지 않는다. 체크가 로즈 대신 잉크색이 된다.
 * - `SelectItem`의 `description`과, 그때 글자로 건너뛰는 기준을 라벨로 한정하는 `label`.
 * - 목록은 테두리 없이 Overlay 그림자, 다크에서 가리키는 항목은 `bg-raised`
 *   (다크의 `--accent`는 목록 면과 색이 같다).
 */

const Select = SelectPrimitive.Root

function SelectGroup({ className, ...props }: SelectPrimitive.Group.Props) {
  return (
    <SelectPrimitive.Group
      data-slot="select-group"
      className={cn("scroll-my-1", className)}
      {...props}
    />
  )
}

function SelectValue({ className, ...props }: SelectPrimitive.Value.Props) {
  return (
    <SelectPrimitive.Value
      data-slot="select-value"
      className={cn("flex flex-1 text-left", className)}
      {...props}
    />
  )
}

const selectTriggerVariants = {
  /** Input과 같은 42px 상자. 폼 안에서 쓴다. */
  default: cn(
    "rounded-md border border-input bg-background py-2 pr-2.5 pl-3 text-base leading-6 md:text-[0.9375rem]",
    "focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/20",
    "disabled:border-transparent disabled:bg-disabled disabled:text-disabled-foreground",
    "aria-invalid:border-destructive aria-invalid:ring-3 aria-invalid:ring-destructive/20",
    "data-placeholder:text-placeholder"
  ),
  /** 목록 위의 정렬처럼 툴바에 놓는 32px ghost. 테두리 없이 마우스를 올리면 옅은 면이 깔린다. */
  toolbar: cn(
    "h-8 rounded-sm pr-2 pl-2.5 text-[0.8125rem] font-semibold text-foreground-variant pointer-coarse:h-11",
    "hover:bg-accent data-popup-open:bg-accent",
    "focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2",
    "disabled:text-disabled-foreground"
  ),
} as const

/**
 * `variant="default"`는 Input과 같은 규격이고, `toolbar`는 DESIGN.md Select의 툴바형이다.
 * 열리면 펼침 화살표가 뒤집힌다. `shadcn add select`로 다시 설치하면 덮어써진다.
 */
function SelectTrigger({
  className,
  children,
  variant = "default",
  ...props
}: SelectPrimitive.Trigger.Props & {
  variant?: keyof typeof selectTriggerVariants
}) {
  return (
    <SelectPrimitive.Trigger
      data-slot="select-trigger"
      data-variant={variant}
      className={cn(
        "group/select-trigger flex w-fit min-w-0 items-center justify-between gap-1.5 transition-colors outline-none select-none",
        "disabled:pointer-events-none disabled:cursor-not-allowed",
        "*:data-[slot=select-value]:line-clamp-1 *:data-[slot=select-value]:flex *:data-[slot=select-value]:items-center *:data-[slot=select-value]:gap-1.5",
        selectTriggerVariants[variant],
        className
      )}
      {...props}
    >
      {children}
      <SelectPrimitive.Icon
        render={
          <ChevronDownIcon
            size={16}
            className="pointer-events-none shrink-0 text-muted-foreground transition-transform duration-160 group-data-popup-open/select-trigger:rotate-180 motion-reduce:transition-none"
          />
        }
      />
    </SelectPrimitive.Trigger>
  )
}

/**
 * 목록은 떠 있는 면이라 테두리 대신 Overlay 그림자를 쓴다. 다크에서는 그 그림자가 윤곽선이
 * 된다. `shadcn add select`로 다시 설치하면 덮어써진다.
 */
function SelectContent({
  className,
  children,
  side = "bottom",
  sideOffset = 4,
  align = "center",
  alignOffset = 0,
  alignItemWithTrigger = true,
  ...props
}: SelectPrimitive.Popup.Props &
  Pick<
    SelectPrimitive.Positioner.Props,
    "align" | "alignOffset" | "side" | "sideOffset" | "alignItemWithTrigger"
  >) {
  return (
    <SelectPrimitive.Portal>
      <SelectPrimitive.Positioner
        side={side}
        sideOffset={sideOffset}
        align={align}
        alignOffset={alignOffset}
        alignItemWithTrigger={alignItemWithTrigger}
        className="isolate z-50"
      >
        <SelectPrimitive.Popup
          data-slot="select-content"
          data-align-trigger={alignItemWithTrigger}
          className={cn("relative isolate z-50 max-h-(--available-height) w-(--anchor-width) min-w-36 origin-(--transform-origin) overflow-x-hidden overflow-y-auto rounded-xl bg-popover p-1.5 text-foreground shadow-overlay duration-160 data-[align-trigger=true]:animate-none data-[side=bottom]:slide-in-from-top-2 data-[side=inline-end]:slide-in-from-left-2 data-[side=inline-start]:slide-in-from-right-2 data-[side=left]:slide-in-from-right-2 data-[side=right]:slide-in-from-left-2 data-[side=top]:slide-in-from-bottom-2 data-open:animate-in data-open:fade-in-0 data-open:zoom-in-95 data-closed:animate-out data-closed:fade-out-0 data-closed:zoom-out-95 motion-reduce:animate-none", className )}
          {...props}
        >
          <SelectScrollUpButton />
          <SelectPrimitive.List>{children}</SelectPrimitive.List>
          <SelectScrollDownButton />
        </SelectPrimitive.Popup>
      </SelectPrimitive.Positioner>
    </SelectPrimitive.Portal>
  )
}

function SelectLabel({
  className,
  ...props
}: SelectPrimitive.GroupLabel.Props) {
  return (
    <SelectPrimitive.GroupLabel
      data-slot="select-label"
      className={cn("px-2.5 pt-2.5 pb-1 text-xs text-muted-foreground", className)}
      {...props}
    />
  )
}

/**
 * 고른 항목은 600 + 오른쪽 로즈 체크다. base-ui는 `data-selected=""`를 붙이는데 shadcn의
 * `data-selected:` 변형은 `="true"`만 잡으므로 `data-[selected]:`로 쓴다. 가리키는 항목의
 * 글자색을 자식에까지 내려보내면 체크가 잉크색이 되므로 항목에만 준다.
 *
 * `description`은 목록에서만 라벨 아래 13px dim으로 보이고 트리거에는 나오지 않는다.
 * 글자를 쳐서 건너뛰는 기준이 설명까지 섞이지 않게, 라벨이 문자열이면 `label`로 넘긴다.
 */
function SelectItem({
  className,
  children,
  description,
  label,
  ...props
}: SelectPrimitive.Item.Props & { description?: React.ReactNode }) {
  const itemText = (
    <SelectPrimitive.ItemText className="flex flex-1 shrink-0 gap-2 whitespace-nowrap">
      {children}
    </SelectPrimitive.ItemText>
  )

  return (
    <SelectPrimitive.Item
      data-slot="select-item"
      label={label ?? (description && typeof children === "string" ? children : undefined)}
      className={cn(
        "relative flex min-h-10 w-full cursor-default items-center gap-1.5 rounded-md py-2 pr-8 pl-2.5 text-[0.9375rem] outline-hidden select-none focus:bg-accent focus:text-accent-foreground data-[selected]:font-semibold dark:focus:bg-raised data-disabled:pointer-events-none data-disabled:text-disabled-foreground *:[span]:last:flex *:[span]:last:items-center *:[span]:last:gap-2",
        className
      )}
      {...props}
    >
      {description ? (
        <div className="flex min-w-0 flex-1 flex-col gap-0.5">
          {itemText}
          <span
            data-slot="select-item-description"
            className="text-[0.8125rem] leading-normal font-normal text-muted-foreground in-data-disabled:text-disabled-foreground"
          >
            {description}
          </span>
        </div>
      ) : (
        itemText
      )}
      <SelectPrimitive.ItemIndicator
        render={
          <span className="pointer-events-none absolute right-2 flex size-4 items-center justify-center" />
        }
      >
        <CheckIcon size={16} className="pointer-events-none text-primary" />
      </SelectPrimitive.ItemIndicator>
    </SelectPrimitive.Item>
  )
}

function SelectSeparator({
  className,
  ...props
}: SelectPrimitive.Separator.Props) {
  return (
    <SelectPrimitive.Separator
      data-slot="select-separator"
      className={cn("pointer-events-none -mx-1 my-1 h-px bg-border", className)}
      {...props}
    />
  )
}

function SelectScrollUpButton({
  className,
  ...props
}: React.ComponentProps<typeof SelectPrimitive.ScrollUpArrow>) {
  return (
    <SelectPrimitive.ScrollUpArrow
      data-slot="select-scroll-up-button"
      className={cn(
        "top-0 z-10 flex w-full cursor-default items-center justify-center bg-popover py-1",
        className
      )}
      {...props}
    >
      <ChevronUpIcon size={16} className="text-muted-foreground" />
    </SelectPrimitive.ScrollUpArrow>
  )
}

function SelectScrollDownButton({
  className,
  ...props
}: React.ComponentProps<typeof SelectPrimitive.ScrollDownArrow>) {
  return (
    <SelectPrimitive.ScrollDownArrow
      data-slot="select-scroll-down-button"
      className={cn(
        "bottom-0 z-10 flex w-full cursor-default items-center justify-center bg-popover py-1",
        className
      )}
      {...props}
    >
      <ChevronDownIcon size={16} className="text-muted-foreground" />
    </SelectPrimitive.ScrollDownArrow>
  )
}

export {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectScrollDownButton,
  SelectScrollUpButton,
  SelectSeparator,
  SelectTrigger,
  SelectValue,
}
