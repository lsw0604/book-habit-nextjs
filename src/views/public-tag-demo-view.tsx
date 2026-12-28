"use client";

import { TagIcon } from "lucide-react";
import { useEffect, useState, type ReactNode } from "react";

import {
  PublicTagCloud,
  selectPublicTagCloud,
  type PublicTagDTO,
} from "@/entities/public-tag";
import { EmptyState, Label, Separator, Switch } from "@/shared/ui";

/**
 * `entities/public-tag`(가상 API)의 UI를 눈으로 확인하는 쇼케이스 화면.
 *
 * BE에 엔드포인트가 없어 DTO 모양의 더미 데이터를 실제 선택자
 * (`selectPublicTagCloud`)에 통과시켜 그린다.
 */

function tagDTO(tagId: number, value: string, count: number): PublicTagDTO {
  return { tagId, value, count };
}

/** `GET /api/public-tag?limit=20`(가상). BE는 개수 내림차순으로 준다고 가정했다. */
const DUMMY_DATA: PublicTagDTO[] = [
  tagDTO(12, "자기계발", 1840),
  tagDTO(3, "심리학", 1520),
  tagDTO(21, "소설", 1490),
  tagDTO(8, "인생책", 1210),
  tagDTO(40, "인간관계", 960),
  tagDTO(5, "철학", 880),
  tagDTO(33, "에세이", 850),
  tagDTO(7, "재독", 720),
  tagDTO(17, "과학", 610),
  tagDTO(26, "역사", 590),
  tagDTO(44, "경제", 420),
  tagDTO(9, "고전", 400),
  tagDTO(51, "위로", 310),
  tagDTO(14, "잠들기전", 280),
  tagDTO(62, "SF", 240),
  tagDTO(30, "밑줄많이", 200),
  tagDTO(71, "출퇴근길", 180),
  tagDTO(18, "글쓰기", 150),
  tagDTO(55, "여행", 120),
  tagDTO(66, "육아", 90),
];

/** 태그가 몇 개 없을 때도 클라우드가 무너지지 않는지. */
const FEW_DUMMY_DATA = DUMMY_DATA.slice(0, 4);

/** 전부 동점이면 강조할 것이 없으므로 전부 1단계여야 한다. */
const TIED_DUMMY_DATA: PublicTagDTO[] = DUMMY_DATA.slice(0, 8).map((dto) => ({
  ...dto,
  count: 3,
}));

/** 하나가 압도적이어도 나머지가 1단계로 뭉개지지 않아야 한다(순위 기준). */
const SKEWED_DUMMY_DATA: PublicTagDTO[] = DUMMY_DATA.slice(0, 12).map(
  (dto, index) => ({ ...dto, count: index === 0 ? 50000 : 120 - index * 8 }),
);

const TAGS = selectPublicTagCloud(DUMMY_DATA);
const FEW_TAGS = selectPublicTagCloud(FEW_DUMMY_DATA);
const TIED_TAGS = selectPublicTagCloud(TIED_DUMMY_DATA);
const SKEWED_TAGS = selectPublicTagCloud(SKEWED_DUMMY_DATA);

function Section({
  title,
  description,
  children,
}: {
  title: string;
  description: string;
  children: ReactNode;
}) {
  return (
    <section className="flex flex-col gap-4">
      <div className="flex flex-col gap-1">
        <h2 className="text-xl leading-[1.3] font-bold tracking-[-0.01em] text-title md:text-2xl">
          {title}
        </h2>
        <p className="text-sm leading-normal text-muted-foreground">
          {description}
        </p>
      </div>
      {children}
    </section>
  );
}

/**
 * 클라우드가 놓일 대시보드 위젯 껍데기를 흉내 낸다. 색으로 단계를 인코딩하는
 * 서피스라 ④ ActivityCalendar 지면 규칙(라이트 흰 배경 · 다크 카드)을 따른다.
 */
function CloudFrame({ children }: { children: ReactNode }) {
  return (
    <div className="max-w-xl rounded-xl border border-border bg-background px-4 py-10 shadow-elevation-1 md:px-6 dark:bg-card">
      {children}
    </div>
  );
}

/** `activity-calendar-demo-view`와 같은 이유(앱에 아직 테마 토글이 없다)로 로컬로 둔다. */
function useDarkThemePreview(enabled: boolean) {
  useEffect(() => {
    const root = document.documentElement;
    root.classList.toggle("dark", enabled);

    return () => root.classList.remove("dark");
  }, [enabled]);
}

export function PublicTagDemoView() {
  const [dark, setDark] = useState(false);
  useDarkThemePreview(dark);

  return (
    <div className="mx-auto flex w-full max-w-[1200px] flex-col gap-10 px-4 py-10 md:px-6">
      <header className="flex flex-col gap-4">
        <h1 className="text-[1.75rem] leading-tight font-bold tracking-[-0.01em] text-title md:text-[2rem]">
          PublicTag UI
        </h1>
        <p className="text-base leading-[1.6] text-foreground">
          전체 사용자의 서재에서 많이 붙은 태그를{" "}
          <code className="font-mono text-sm">PublicTagCloud</code>로
          보여줍니다. <strong className="font-medium">BE에 없는 가상 API</strong>
          라 더미 데이터로만 확인합니다.
        </p>
        <div className="flex items-center gap-2">
          <Switch id="dark-toggle" checked={dark} onCheckedChange={setDark} />
          <Label htmlFor="dark-toggle">다크 테마로 보기</Label>
        </div>
      </header>

      <Separator />

      <Section
        title="1. 인기 태그 20개"
        description="상위 20%는 H3 굵게 선명한 청록(text-primary), 50%까지는 Body 짙은 청록(text-title), 나머지는 Small 회색으로 크기·굵기·색이 함께 위계를 말합니다. 라이트는 흰 지면이어야 대비가 섭니다. 좌표 평면에 큰 태그부터 나선을 따라 겹치지 않는 자리에 놓되, 첫 빈 자리가 아니라 조금 더 바깥까지의 빈 자리 중 하나를 골라 간격이 들쭉날쭉합니다. 작은 태그는 바깥에서 출발해 가장자리로 흩날립니다. 모든 흔들림은 tagId로 정해져 렌더마다 같은 배치입니다."
      >
        <CloudFrame>
          <PublicTagCloud tags={TAGS} />
        </CloudFrame>
      </Section>

      <Section
        title="2. 태그가 적을 때 (4개)"
        description="개수가 적어도 가운데 정렬로 모여 있어야 합니다."
      >
        <CloudFrame>
          <PublicTagCloud tags={FEW_TAGS} />
        </CloudFrame>
      </Section>

      <Section
        title="3. 전부 동점"
        description="모두 3권씩이면 강조할 태그가 없으므로 전부 가장 작은 단계로 그립니다."
      >
        <CloudFrame>
          <PublicTagCloud tags={TIED_TAGS} />
        </CloudFrame>
      </Section>

      <Section
        title="4. 하나가 압도적일 때"
        description="첫 태그만 50,000권이고 나머지는 두 자릿수입니다. 개수 비율로 나누면 나머지가 전부 1단계로 뭉개지지만, 순위로 나누므로 단계가 살아 있어야 합니다."
      >
        <CloudFrame>
          <PublicTagCloud tags={SKEWED_TAGS} />
        </CloudFrame>
      </Section>

      <Section
        title="빈 상태"
        description="집계할 태그가 없을 때는 PublicTagCloud가 아니라 호출부(view)가 EmptyState를 그립니다."
      >
        <div className="max-w-xl min-h-64">
          <EmptyState
            icon={TagIcon}
            title="아직 모인 태그가 없어요"
            description="책에 태그가 붙으면 여기에 모여요."
          />
        </div>
      </Section>
    </div>
  );
}
