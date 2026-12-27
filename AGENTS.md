# AGENTS.md

doksam-ui 에서 AI 에이전트가 작업할 때 먼저 읽는 문서입니다.

이 레포는 개별 화면을 만드는 앱이 아니라 **다른 doksam 프로젝트가 가져다 쓰는 UI 표준을
정의하는 카탈로그**입니다(라이브: https://ui.doksam.com). 모든 변경은 "이 화면이
좋아지는가"가 아니라 "표준으로서 일관되고 재사용 가능한가"로 판단합니다.

---

## 1. 작업 전에 읽을 것

| 무엇 | 어디 |
| --- | --- |
| **UI 작성 규칙 원문** (디자인 브리프·수렴 안티패턴·색·컴포넌트·테마 초기화·아이콘·라우팅·반응형·모션·접근성·폐쇄망·TypeScript·의존성 규율) | `lib/rules-markdown.ts` 의 `RULES_SECTIONS` — **단일 진실원천** |
| 카탈로그 항목 추가/수정 절차 | `/doksam-design-guide` 스킬 (`.claude/skills/doksam-design-guide/`) |
| 레포 개요·디렉터리 구조 | `README.md` |

규칙 조항은 `lib/rules-markdown.ts` 에만 존재합니다. 이 문서를 포함해 어디에도
규칙 문장을 복제하지 않습니다 — 복제본과 원문이 어긋나면 원문이 옳습니다.
`/rules` 페이지, `/rules.md`, `public/llms.txt` 의 디자인 브리프·수렴 안티패턴·컴포넌트 구현 규칙이 모두 그 파일에서
파생됩니다.

규칙은 두 층입니다(#28). 각 `RulesSection` 의 `kind` 가 층을 정하고, markdown 에는
제목 뒤 `[invariant]`(불변) / `[decision]`(선택) 마커로 나갑니다.

- **불변** — 프로젝트가 달라도 답이 같습니다. 상당수는 자동 테스트가 막습니다.
- **선택** — 프로젝트마다 정답이 다릅니다. 선택 절은 명령문이 아니라 **선택지 + 고르는
  기준 + 경계** 형식으로 씁니다(첫 항목이 무엇을 고르는지, 나머지가 `경계 —` 항목).
  무엇을 골랐는지는 소비 프로젝트의 `DESIGN.md` 에 남깁니다.

첫 두 절(디자인 브리프·수렴 안티패턴)은 사용자 과업에 맞는 설계 방향을 정하고
카탈로그 기본 조합의 관성적 복제를 점검하는 단계입니다. 순서를 바꾸지 않습니다.

---

## 2. 절대 어기지 않는 것

전체 조항은 위 파일을 읽되, 다음 네 가지는 예외 없이 적용됩니다.

- **하드코딩 색 0건** — 시맨틱 토큰만 사용합니다(`bg-background`, `text-destructive`,
  `text-chart-1`). 시세 등락은 `--gain`/`--loss` (`lib/finance/rate.ts`).
- **`components/ui/` 는 손대지 않습니다** — 카탈로그 런타임(`base-nova`)의 상류 원본이며,
  `radix-nova`·`aria-nova` 변형과 베이스별 오버라이드는 `registry/bases/{radix,aria}/` 에
  분리해 관리합니다. 파일을 고치거나 다른 스타일의 프리미티브로 갈아끼우면 프로필 축이
  어긋납니다. 커스텀은 `components/` 또는 `components/patterns/` 에서 조합합니다. 근거·대조
  절차는 `lib/rules-markdown.ts` 의 "컴포넌트" 절과 각 베이스의 `upstream.manifest.json`.
- **프리미티브도 카탈로그가 베이스별로 배포합니다** — `registry.json` 의 `registryDependencies`
  에 bare 이름(`"badge"`)을 쓰지 않습니다. bare 이름은 상류에서 내려와 소비 프로젝트의
  init 프리셋과 상류 버전에 따라 내용이 갈립니다. 프리미티브나 오버라이드를 추가·수정했으면
  `pnpm registry:sync` 로 `registry.{base,radix,aria}.json` 까지 다시 계산합니다(#57).
- **아이콘은 Phosphor 기본** — 서버 컴포넌트는 `@phosphor-icons/react/dist/ssr`.
  이모지를 아이콘 대용으로 쓰지 않습니다.
- **폐쇄망 전제** — 외부 CDN·외부 URL fetch 0건. 폰트는 `next/font/local` +
  `assets/fonts/` 벤더링, 이미지는 로컬 placeholder.

---

## 3. 카탈로그 항목을 추가할 때

컴포넌트 하나를 추가해도 **레지스트리 등록·데모·i18n 4개 로케일·배포 산출물 재생성**이
함께 따라옵니다. 파일만 만들면 카탈로그에 나타나지 않고 테스트가 깨집니다.

계층별 단계별 체크리스트는 `/doksam-design-guide` 스킬의
`references/catalog-workflow.md` 에 있습니다. 항목 추가 작업이라면 그 스킬을 먼저 엽니다.

단일 진실원천이 되는 레지스트리:

- 컴포넌트 — `lib/showcase/registry.ts` (+ `lib/showcase/demo-loaders.ts`)
- 패턴 — `lib/patterns/registry.ts`
- 템플릿 — `lib/templates/registry.ts`
- 테마 — `themes/index.ts` · 폰트 — `fonts/index.ts` · 프로필 — `profiles/index.ts`
- shadcn 배포 — `registry.json` (루트)

`public/r/`, `public/llms.txt` 는 빌드 생성물입니다. 직접 편집하지 않고
`pnpm registry:build && pnpm gen:llms` 로 재생성합니다.

GitLab 클론의 `content/rules.mdx` 도 생성물입니다(#72) — 규칙 절을 고쳤으면 이
레포(SSOT, CI 가 Node 22)에서 `pnpm gen:rules-mdx <gitlab 클론>/content` 를 돌려 그
산출물만 GitLab 레포로 옮깁니다. GitLab 러너는 Node 20 이라 `--experimental-strip-types`
로 `lib/rules-markdown.ts` 를 직접 import 하지 못하므로 생성 자체는 이 레포에서 하고
GitLab 은 완성된 MDX 파일만 받는 구조로 그 제약을 피합니다.

**`rules.en.mdx` 는 생성물이 아니라 수동 유지 파일입니다.** SSOT 에 영문 본문이 없어
생성기가 낼 수 있는 것은 절 제목과 번역 대기 플레이스홀더뿐이고, 그것으로 GitLab 의
손번역을 덮으면 번역이 전량 소실됩니다. 그래서 기본 실행은 ko 만 쓰고, en 골격은
`--en`(기존 파일이 있으면 `--force` 까지)을 명시해야만 씁니다. 절이 추가됐는데 영문이
비어 있는 상태는 `scripts/check-gitlab-drift.mjs` 가 두 레포의 절 제목 집합을 비교해
잡습니다.

---

## 4. 검증

Node 22 이상, pnpm 을 씁니다. CI 도 같은 순서로 돕니다.

```bash
pnpm typecheck      # tsc --noEmit (카탈로그 + Base UI)
pnpm typecheck:radix # Radix UI 레지스트리 타입체크
pnpm typecheck:aria  # React Aria 레지스트리 타입체크
pnpm lint           # eslint
pnpm test           # vitest (단위·렌더)
pnpm test:e2e       # playwright
pnpm build          # 프로덕션 빌드
```

시각적 변화가 큰 작업 뒤에는 `pnpm test:vision`(Claude 비전 채점)을 추가로 돌립니다.
shadcn 유래 프리미티브를 건드렸거나 의존성을 올렸다면 `pnpm check:shadcn`(상류 드리프트 점검)도
돌립니다. 두 게이트는 수동이며 CI 에 포함되지 않습니다 — 전자는 API, 후자는 외부 레지스트리
조회가 필요해 폐쇄망 전제와 맞지 않기 때문입니다.

작업을 마치기 전 확인:

- 라이트/다크 양쪽, 다른 테마 프리셋에서 깨지지 않는지
- 모바일·태블릿·데스크톱 3모드에서 페이지 가로 스크롤이 없는지
- i18n 키를 `en` 에만 넣지 않았는지(4개 로케일 키 집합이 어긋나면 테스트 실패)
- 새 라우트에 `loading.tsx` / `error.tsx` 가 있는지

---

## 5. 규칙 자체를 바꿀 때

`lib/rules-markdown.ts` 의 `RULES_SECTIONS` 만 수정합니다. 새 절에는 `kind` 를 반드시
지정하고, 선택(`decision`) 절이면 첫 항목이 선택지를, 나머지가 `경계 —` 항목이 되도록
씁니다 — `lib/rules-markdown.test.ts` 가 그 구조를 강제합니다. 디자인 브리프 절은
`DESIGN_BRIEF_SECTION` 으로 `scripts/gen-llms.mjs` 가 `public/llms.txt` 맨 앞에 실으므로
첫 절 자리를 유지합니다. 규칙을 추가·변경했다면
`.claude/skills/doksam-design-guide/` 가 그와 모순되지 않는지 함께 확인하고,
충돌하면 스킬 쪽을 고칩니다.
