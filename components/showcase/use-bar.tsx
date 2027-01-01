"use client";

import * as React from "react";

import { useI18n } from "@/components/i18n-provider";
import { CopyButton } from "@/components/copy-button";
import { useRegistryText } from "@/components/registry-text";
import {
  DEFAULT_REGISTRY_BASE,
  REGISTRY_BASES,
  REGISTRY_BASE_META,
  isItemSupportedInBase,
  isRegistryBase,
  type RegistryBase,
} from "@/lib/registry-bases";
import { buildLlmMarkdown, shadcnAddCommand } from "@/lib/showcase/llm-markdown";
import { REGISTRY_BASE_STORAGE_KEY } from "@/lib/theme-storage";
import { cn } from "@/lib/utils";

interface UseBarProps {
  slug: string;
  title: string;
  description: string;
  code: string;
  dos: string[];
  donts: string[];
  /** registry.json 편입 여부 — 설치 버튼 vs 배지 분기. */
  inRegistry: boolean;
  /**
   * 설치 커맨드를 만들 registry.json 항목 이름들. 생략하면 slug 하나를 쓴다.
   * 패턴처럼 항목 여러 개로 배포되는 경우 항목별 복사 버튼이 나간다.
   */
  installNames?: string[];
}

const baseListeners = new Set<() => void>();

function subscribeBase(listener: () => void) {
  baseListeners.add(listener);
  const onStorage = (event: StorageEvent) => {
    if (event.key === null || event.key === REGISTRY_BASE_STORAGE_KEY) listener();
  };
  window.addEventListener("storage", onStorage);
  return () => {
    baseListeners.delete(listener);
    window.removeEventListener("storage", onStorage);
  };
}

function readStoredBase(): RegistryBase {
  try {
    const stored = window.localStorage.getItem(REGISTRY_BASE_STORAGE_KEY);
    return isRegistryBase(stored) ? stored : DEFAULT_REGISTRY_BASE;
  } catch {
    return DEFAULT_REGISTRY_BASE;
  }
}

/** 상세 페이지 상단 "가져다 쓰기" 바 — 베이스 선택 + 코드·설치 커맨드·LLM용 마크다운 복사. */
export function UseBar({
  slug,
  title,
  description,
  code,
  dos,
  donts,
  inRegistry,
  installNames,
}: Readonly<UseBarProps>) {
  const { t } = useI18n();
  const selectedBase = React.useSyncExternalStore(
    subscribeBase,
    readStoredBase,
    () => DEFAULT_REGISTRY_BASE,
  );

  const handleSelectBase = (next: RegistryBase) => {
    try {
      window.localStorage.setItem(REGISTRY_BASE_STORAGE_KEY, next);
    } catch {
      // 저장 실패는 무시하고 현재 구독자만 갱신하지 않음
    }
    for (const listener of baseListeners) listener();
  };

  const names = installNames && installNames.length > 0 ? installNames : [slug];
  const unsupportedNames = names.filter((name) => !isItemSupportedInBase(name, selectedBase));
  const supportedInBase = unsupportedNames.length === 0;
  const llm = useRegistryText(buildLlmMarkdown({
    slug,
    title,
    description,
    code,
    dos,
    donts,
    inRegistry,
    installNames: names,
    base: selectedBase,
  }));
  // 명령마다 훅을 부르지 않게 한 번에 바꾼 뒤 나눈다
  const installCommands = useRegistryText(names.map((name) => shadcnAddCommand(name, selectedBase)).join("\n")).split("\n");
  const single = names.length === 1;
  const baseLabel = REGISTRY_BASE_META[selectedBase].label;

  return (
    <div className="flex flex-wrap items-center gap-2">
      {inRegistry ? (
        <div
          role="group"
          aria-label={t("chrome.detail.baseSelector", "UI 베이스 선택")}
          className="inline-flex items-center rounded-md border border-border bg-muted/40 p-0.5"
        >
          {REGISTRY_BASES.map((baseId) => {
            const active = selectedBase === baseId;
            return (
              <button
                key={baseId}
                type="button"
                aria-pressed={active}
                onClick={() => handleSelectBase(baseId)}
                className={cn(
                  "rounded-sm px-2 py-0.5 text-xs font-medium transition-colors duration-100 outline-none focus-visible:ring-2 focus-visible:ring-ring/50",
                  active
                    ? "bg-background text-foreground shadow-xs"
                    : "text-muted-foreground hover:text-foreground",
                )}
              >
                {REGISTRY_BASE_META[baseId].label}
              </button>
            );
          })}
        </div>
      ) : null}
      <CopyButton value={code} label={t("chrome.detail.copyCode", "코드 복사")} />
      {inRegistry ? (
        supportedInBase ? (
          names.map((name, i) => (
            <CopyButton
              key={name}
              value={installCommands[i]}
              label={
                single
                  ? t("chrome.detail.copyInstall", "설치 커맨드 복사")
                  : t("chrome.detail.copyInstallNamed", "{name} 설치 커맨드 복사", { name })
              }
            />
          ))
        ) : (
          <span className="rounded-md border border-dashed border-border px-2.5 py-1 text-xs text-muted-foreground">
            {t("chrome.detail.baseUnsupported", "{base} 미지원", { base: baseLabel })}
          </span>
        )
      ) : (
        <span className="rounded-md border border-dashed border-border px-2.5 py-1 text-xs text-muted-foreground">
          {t("chrome.detail.registryPending", "레지스트리 편입 예정")}
        </span>
      )}
      <CopyButton value={llm} label={t("chrome.detail.copyLlm", "LLM용 복사")} />
    </div>
  );
}
