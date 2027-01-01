import { fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { I18nProvider } from "@/components/i18n-provider";
import { UseBar } from "@/components/showcase/use-bar";

const base = {
  slug: "button",
  title: "Button",
  description: "설명",
  code: "<Button/>",
  dos: ["a"],
  donts: ["b"],
};

function renderBar(props: { inRegistry: boolean; slug?: string }) {
  return render(
    <I18nProvider>
      <UseBar {...base} slug={props.slug ?? base.slug} inRegistry={props.inRegistry} />
    </I18nProvider>,
  );
}

describe("UseBar", () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it("코드 복사와 LLM 복사 버튼은 항상 있다", () => {
    renderBar({ inRegistry: true });
    expect(screen.getByRole("button", { name: "코드 복사" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "LLM용 복사" })).toBeInTheDocument();
  });

  it("레지스트리에 있으면 설치 커맨드 복사 버튼과 베이스 선택기가 보인다", () => {
    renderBar({ inRegistry: true });
    expect(screen.getByRole("button", { name: "설치 커맨드 복사" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Base UI" })).toHaveAttribute("aria-pressed", "true");
    expect(screen.getByRole("button", { name: "Radix UI" })).toHaveAttribute("aria-pressed", "false");
    expect(screen.getByRole("button", { name: "React Aria" })).toHaveAttribute("aria-pressed", "false");
    expect(screen.queryByText("레지스트리 편입 예정")).not.toBeInTheDocument();
  });

  it("Radix UI 선택 시 radix 네임스페이스 설치 커맨드를 복사한다", () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.assign(navigator, { clipboard: { writeText } });

    renderBar({ inRegistry: true, slug: "kebab-menu" });
    fireEvent.click(screen.getByRole("button", { name: "Radix UI" }));
    fireEvent.click(screen.getByRole("button", { name: "설치 커맨드 복사" }));

    expect(writeText).toHaveBeenCalledWith(
      `npx shadcn@latest add ${window.location.origin}/r/radix/kebab-menu.json`,
    );
  });

  it("React Aria 미지원 항목은 설치 버튼 대신 미지원 배지를 보인다", () => {
    renderBar({ inRegistry: true, slug: "menubar" });
    fireEvent.click(screen.getByRole("button", { name: "React Aria" }));
    expect(screen.queryByRole("button", { name: "설치 커맨드 복사" })).not.toBeInTheDocument();
    expect(screen.getByText("React Aria 미지원")).toBeInTheDocument();
  });

  it("레지스트리에 없으면 설치 버튼 대신 배지를 보인다", () => {
    renderBar({ inRegistry: false });
    expect(screen.queryByRole("button", { name: "설치 커맨드 복사" })).not.toBeInTheDocument();
    expect(screen.getByText("레지스트리 편입 예정")).toBeInTheDocument();
  });
});
