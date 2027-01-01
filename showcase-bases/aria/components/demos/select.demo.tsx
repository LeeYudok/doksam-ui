import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"

const items = [
  { value: "latest", label: "최신순" },
  { value: "popular", label: "인기순" },
  { value: "price-asc", label: "가격 낮은순" },
  { value: "price-desc", label: "가격 높은순" },
  { value: "return-desc", label: "수익률 높은순" },
]

export const demo = (
  <Select aria-label="정렬 기준" placeholder="정렬 기준 선택" defaultValue="latest">
    <SelectTrigger className="w-48">
      <SelectValue />
    </SelectTrigger>
    <SelectContent>
      {items.map((item) => (
        <SelectItem key={item.value} id={item.value}>
          {item.label}
        </SelectItem>
      ))}
    </SelectContent>
  </Select>
)

export const code = `const items = [
  { value: "latest", label: "최신순" },
  { value: "popular", label: "인기순" },
  { value: "price-asc", label: "가격 낮은순" },
  { value: "price-desc", label: "가격 높은순" },
  { value: "return-desc", label: "수익률 높은순" },
]

<Select aria-label="정렬 기준" placeholder="정렬 기준 선택" defaultValue="latest">
  <SelectTrigger className="w-48">
    <SelectValue />
  </SelectTrigger>
  <SelectContent>
    {items.map((item) => (
      <SelectItem key={item.value} id={item.value}>
        {item.label}
      </SelectItem>
    ))}
  </SelectContent>
</Select>`

export const dos = [
  "SelectItem은 value가 아니라 id로 구분하고, placeholder는 Select에 준다.",
  "옵션이 5개 안팎이고 검색이 필요 없는 목록에는 Select를 사용한다.",
  "defaultValue 또는 value로 항상 초기 선택 상태를 명확히 지정한다.",
  "SelectTrigger 너비를 콘텐츠에 맞게 지정해 트리거 크기가 흔들리지 않게 한다.",
]

export const donts = [
  "옵션이 수십 개 이상인 목록에 검색 기능 없는 Select를 그대로 쓰지 않는다.",
  "미선택 상태를 빈 문자열 value로 표현하지 않는다 — React Aria의 미선택 값은 null이다.",
  "모바일에서 네이티브 선택 UX가 더 적합한 단순 폼에는 NativeSelect를 대신 검토한다.",
]
