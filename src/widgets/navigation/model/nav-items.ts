import { Home, Library, Search, type LucideIcon } from "lucide-react";

export interface NavItem {
  href: string;
  label: string;
  icon: LucideIcon;
}

/**
 * 내비게이션 항목. 실제 IA(기록·통계 등)가 정해지면 늘린다.
 * 컴포넌트 데모(`/demo/*`)는 메뉴에 넣지 않고 주소로만 연다.
 */
export const NAV_ITEMS: NavItem[] = [
  { href: "/", label: "홈", icon: Home },
  { href: "/search", label: "검색", icon: Search },
  { href: "/library", label: "서재", icon: Library },
];

export function isNavItemActive(pathname: string, href: string) {
  if (href === "/") return pathname === "/";
  return pathname === href || pathname.startsWith(`${href}/`);
}
