import { GearIcon } from "@phosphor-icons/react/dist/ssr"

import {
  Tooltip,
  TooltipTrigger,
} from "@/components/ui/tooltip"
import { Button } from "@/components/ui/button"

export const demo = (
  <TooltipTrigger>
    <Button variant="ghost" size="icon">
      <GearIcon size={16} weight="regular" />
      <span className="sr-only">설정</span>
    </Button>
    <Tooltip>설정</Tooltip>
  </TooltipTrigger>
)

export const code = `<TooltipTrigger>
  <Button variant="ghost" size="icon">
    <GearIcon size={16} weight="regular" />
    <span className="sr-only">설정</span>
  </Button>
  <Tooltip>설정</Tooltip>
</TooltipTrigger>`

export const dos = [
  "아이콘 전용 버튼처럼 레이블이 시각적으로 없는 컨트롤에 짧은 설명을 붙일 때 사용한다.",
  "React Aria는 TooltipProvider가 없다 — 지연 시간은 TooltipTrigger의 delay로 준다.",
  "내용은 한두 단어의 짧은 텍스트로 제한한다.",
]

export const donts = [
  "Tooltip 안에 버튼·링크 등 상호작용 요소를 넣지 않는다 — 필요하면 Popover를 쓴다.",
  "이미 화면에 보이는 텍스트를 그대로 Tooltip으로 중복해서 보여주지 않는다.",
]
