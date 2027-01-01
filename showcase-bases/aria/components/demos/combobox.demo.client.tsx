"use client"

import {
  Combobox,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxItem,
  ComboboxList,
} from "@/components/ui/combobox"

const FRAMEWORKS = ["Next.js", "Remix", "Astro", "SvelteKit", "Nuxt"].map((name) => ({ id: name, name }))

export function ComboboxDemo() {
  return (
  <Combobox aria-label="프레임워크" defaultItems={FRAMEWORKS} defaultValue="Next.js" allowsEmptyCollection>
    <ComboboxInput placeholder="프레임워크 검색" />
    <ComboboxContent>
      <ComboboxList<(typeof FRAMEWORKS)[number]>
        renderEmptyState={() => <ComboboxEmpty>일치하는 결과가 없습니다.</ComboboxEmpty>}
      >
        {(item) => <ComboboxItem id={item.id}>{item.name}</ComboboxItem>}
      </ComboboxList>
    </ComboboxContent>
  </Combobox>
)
}
