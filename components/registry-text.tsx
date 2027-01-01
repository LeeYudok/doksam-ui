"use client";

import * as React from "react";

import { CopyButton } from "@/components/copy-button";
import { REGISTRY_ORIGIN } from "@/lib/registry-bases";

const noop = () => () => {};

/**
 * 설치 명령의 주소를 지금 접속한 주소로 바꾼다 — 폐쇄망에 self-host 한 사본에서도 명령이 그대로 동작한다.
 * /r/*.json 안의 registryDependencies 는 정적 파일이라 여기서 바뀌지 않는다. self-host 할 때 앞단 웹서버가
 * 같은 주소로 치환한다(docs/self-host.md).
 */
export function useRegistryText(text: string): string {
  const origin = React.useSyncExternalStore(noop, () => window.location.origin, () => REGISTRY_ORIGIN);
  return text.replaceAll(`${REGISTRY_ORIGIN}/r/`, `${origin}/r/`);
}

export function RegistryText({ text }: Readonly<{ text: string }>) {
  return <>{useRegistryText(text)}</>;
}

/** 서버 컴포넌트에서 쓰는 설치 명령 복사 버튼. */
export function RegistryCopyButton({ value, label }: Readonly<{ value: string; label: string }>) {
  return <CopyButton value={useRegistryText(value)} label={label} />;
}
