import { ComboboxDemo } from "./combobox.demo.client"

export const demo = <ComboboxDemo />

export const code = `const FRAMEWORKS = ["Next.js", "Remix", "Astro", "SvelteKit", "Nuxt"].map((name) => ({ id: name, name }))

<Combobox aria-label="프레임워크" defaultItems={FRAMEWORKS} defaultValue="Next.js" allowsEmptyCollection>
  <ComboboxInput placeholder="프레임워크 검색" />
  <ComboboxContent>
    <ComboboxList renderEmptyState={() => <ComboboxEmpty>일치하는 결과가 없습니다.</ComboboxEmpty>}>
      {(item: (typeof FRAMEWORKS)[number]) => <ComboboxItem id={item.id}>{item.name}</ComboboxItem>}
    </ComboboxList>
  </ComboboxContent>
</Combobox>`

export const dos = [
  "선택지가 많아 스크롤이 필요한 목록에는 Select 대신 Combobox를 사용한다.",
  "일치 결과가 없을 때 ComboboxEmpty로 안내 문구를 반드시 보여준다.",
  "옵션이 10개 미만이면 Select가 더 가볍다 — 검색이 필요할 때만 Combobox를 쓴다.",
]

export const donts = [
  "ComboboxItem의 자식이 문자열이 아닌데 textValue를 빼먹어 검색이 되지 않게 하지 않는다.",
  "비동기 검색 결과 로딩 중에 빈 목록만 보여주고 로딩 상태를 생략하지 않는다.",
]
