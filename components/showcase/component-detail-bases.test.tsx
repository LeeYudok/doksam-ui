import { readFileSync, readdirSync } from "node:fs";
import path from "node:path";

import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { BASE_DEMO_LOADERS } from "@/bases-gen/loaders";
import { DEMO_LOADERS } from "@/lib/showcase/demo-loaders";
import { ComponentDetail } from "@/components/showcase/component-detail";
import { isItemSupportedInBase } from "@/lib/registry-bases";
import { getComponentEntry } from "@/lib/showcase/registry";

async function renderDetail(slug: string) {
  const [base, radix, aria] = await Promise.all([
    DEMO_LOADERS[slug](),
    BASE_DEMO_LOADERS.radix[slug]?.(),
    BASE_DEMO_LOADERS.aria[slug]?.(),
  ]);
  await act(async () => {
    render(<ComponentDetail entry={getComponentEntry(slug)!} inRegistry {...base} baseDemos={{ radix, aria }} />);
  });
}

afterEach(() => {
  cleanup();
  window.localStorage.clear();
});

describe("베이스 탭", () => {
  it("React Aria 를 고르면 데모가 React Aria 버튼으로 바뀐다", async () => {
    await renderDetail("button");
    expect(document.querySelector("[data-react-aria-pressable]")).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "React Aria" }));
    expect(document.querySelector("[data-react-aria-pressable]")).not.toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "Base UI" }));
    expect(document.querySelector("[data-react-aria-pressable]")).toBeNull();
  });

  it("지원하지 않는 베이스를 고르면 데모 대신 안내를 보여 준다", async () => {
    await renderDetail("menubar");
    fireEvent.click(screen.getByRole("button", { name: /React Aria/ }));
    expect(screen.getAllByText("React Aria 미지원").length).toBeGreaterThan(0);
    expect(screen.queryByRole("menubar")).toBeNull();
  });

  it("저장소를 쓸 수 없어도 탭이 바뀐다", async () => {
    const setItem = vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
      throw new Error("blocked");
    });
    await renderDetail("button");
    fireEvent.click(screen.getByRole("button", { name: "React Aria" }));
    expect(document.querySelector("[data-react-aria-pressable]")).not.toBeNull();
    setItem.mockRestore();
    fireEvent.click(screen.getByRole("button", { name: "Base UI" }));
    expect(document.querySelector("[data-react-aria-pressable]")).toBeNull();
  });

  it("데모에 다른 베이스의 문법이 남아 있지 않다", () => {
    for (const base of ["radix", "aria"] as const) {
      const dir = path.join(process.cwd(), "bases-gen", base, "components/demos");
      for (const file of readdirSync(dir)) {
        const slug = file.replace(/\.demo\.(client\.)?tsx$/, "");
        expect(isItemSupportedInBase(slug, base), `${base}/${slug}`).toBe(true);
        if (base === "aria" && slug === "drawer") continue; // 이 베이스의 Drawer 는 Base UI 로 만든다
        expect(readFileSync(path.join(dir, file), "utf8"), `${base}/${file}`).not.toMatch(/render=\{<|@base-ui/);
      }
    }
  });
});
