/**
 * 멀티 베이스 shadcn 레지스트리 메타데이터 단일 진실원천.
 *
 * Node 22 `--experimental-strip-types` 로 실행되는 scripts/ 에서도 그대로
 * import 할 수 있도록 `@/` 별칭과 외부 의존성을 쓰지 않는다.
 */

export const REGISTRY_BASES = ["base", "radix", "aria"] as const;

export type RegistryBase = (typeof REGISTRY_BASES)[number];

export const DEFAULT_REGISTRY_BASE: RegistryBase = "base";

export const REGISTRY_ORIGIN = "https://ui.doksam.com";

export interface RegistryBaseMeta {
  id: RegistryBase;
  label: string;
  style: string;
  initCommand: string;
  /** 기본(base) 별칭 URL 은 /r, 명시 네임스페이스는 /r/<base>. */
  registryUrlBase: string;
  /** 각 베이스 전용 디렉터리 (base 는 루트 components/ui/ 를 그대로 쓴다). */
  overrideDir: string | null;
  /** 상류 프리미티브가 제공하지 않아 이 베이스 레지스트리에서 제외하는 항목. */
  unsupportedItems: readonly string[];
}

export const REGISTRY_BASE_META: Record<RegistryBase, RegistryBaseMeta> = {
  base: {
    id: "base",
    label: "Base UI",
    style: "base-nova",
    initCommand: "npx shadcn@latest init -b base -p nova",
    registryUrlBase: `${REGISTRY_ORIGIN}/r/base`,
    overrideDir: null,
    unsupportedItems: [],
  },
  radix: {
    id: "radix",
    label: "Radix UI",
    style: "radix-nova",
    initCommand: "npx shadcn@latest init -b radix -p nova",
    registryUrlBase: `${REGISTRY_ORIGIN}/r/radix`,
    overrideDir: "registry/bases/radix",
    unsupportedItems: [],
  },
  aria: {
    id: "aria",
    label: "React Aria",
    style: "aria-nova",
    initCommand: "npx shadcn@latest init -b aria -p nova",
    registryUrlBase: `${REGISTRY_ORIGIN}/r/aria`,
    overrideDir: "registry/bases/aria",
    unsupportedItems: ["menubar", "navigation-menu"],
  },
};

export const UNSUPPORTED_ITEMS_BY_BASE: Record<RegistryBase, readonly string[]> = {
  base: REGISTRY_BASE_META.base.unsupportedItems,
  radix: REGISTRY_BASE_META.radix.unsupportedItems,
  aria: REGISTRY_BASE_META.aria.unsupportedItems,
};

/**
 * 해당 베이스 레지스트리에서 항목이 지원되는지 판정한다.
 */
export function isItemSupportedInBase(name: string, base: RegistryBase): boolean {
  return !REGISTRY_BASE_META[base].unsupportedItems.includes(name);
}

/**
 * 항목 설치/의존성 URL 을 계산한다.
 * - 기본 alias (`useDefaultAlias = true` && `base === "base"`) -> `https://ui.doksam.com/r/<name>.json`
 * - 명시 네임스페이스 -> `https://ui.doksam.com/r/<base>/<name>.json`
 */
export function registryItemUrl(
  name: string,
  base: RegistryBase = DEFAULT_REGISTRY_BASE,
  options?: { useDefaultAlias?: boolean },
): string {
  const useDefault = options?.useDefaultAlias ?? base === DEFAULT_REGISTRY_BASE;
  const baseUrl = useDefault && base === DEFAULT_REGISTRY_BASE ? `${REGISTRY_ORIGIN}/r` : REGISTRY_BASE_META[base].registryUrlBase;
  return `${baseUrl}/${name}.json`;
}

export function isRegistryBase(value: unknown): value is RegistryBase {
  return typeof value === "string" && (REGISTRY_BASES as readonly string[]).includes(value);
}
