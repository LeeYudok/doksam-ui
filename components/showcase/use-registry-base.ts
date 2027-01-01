"use client";

import * as React from "react";

import { DEFAULT_REGISTRY_BASE, isRegistryBase, type RegistryBase } from "@/lib/registry-bases";
import { REGISTRY_BASE_STORAGE_KEY } from "@/lib/theme-storage";

const baseListeners = new Set<() => void>();
/** 저장소를 못 쓰는 브라우저에서 고른 값 — 이 화면에 있는 동안만 산다. */
let unsavedBase: RegistryBase | null = null;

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
  if (unsavedBase) return unsavedBase;
  try {
    const stored = window.localStorage.getItem(REGISTRY_BASE_STORAGE_KEY);
    return isRegistryBase(stored) ? stored : DEFAULT_REGISTRY_BASE;
  } catch {
    return DEFAULT_REGISTRY_BASE;
  }
}

function selectBase(next: RegistryBase) {
  try {
    window.localStorage.setItem(REGISTRY_BASE_STORAGE_KEY, next);
    unsavedBase = null;
  } catch {
    unsavedBase = next;
  }
  for (const listener of baseListeners) listener();
}

/** 고른 UI 베이스 — 설치 바와 데모가 같은 값을 본다. 브라우저에 저장돼 다음 화면에도 이어진다. */
export function useRegistryBase() {
  const base = React.useSyncExternalStore(subscribeBase, readStoredBase, () => DEFAULT_REGISTRY_BASE);
  return [base, selectBase] as const;
}
