import { cleanup } from "@testing-library/react";
import { afterEach } from "vitest";

// 전역 API(`globals`)를 켜지 않아 자동 정리가 동작하지 않는다.
afterEach(cleanup);
