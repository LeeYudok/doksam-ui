import {
  ActionCalendarDemo,
  TeamCalendarDemo,
} from "@/components/patterns/month-schedule/month-schedule-demo"
import type { PatternSampleData } from "@/components/showcase/pattern-sample"

export const MONTH_SCHEDULE_SAMPLES: PatternSampleData[] = [
  {
    num: 1,
    title: "팀 월간 일정 · 우측 상세 (인터랙티브)",
    description:
      "상단 강선(border-t-foreground)과 내부 약선(border-border)의 7열 격자, 좌측 2px 컬러바 일정 칩, 오늘 날짜 반전 배지, 우측 320px sticky 일간 상세 패널을 묶은 표준 달력입니다.",
    demo: <TeamCalendarDemo />,
    code: `<MonthSchedule
  year={year}
  month={month}
  selectedDate={selected}
  today={today}
  events={events}
  categories={[
    { id: "release", label: "배포", tone: "primary" },
    { id: "meeting", label: "회의", tone: "success" },
    { id: "deadline", label: "마감", tone: "destructive" },
    { id: "check", label: "점검", tone: "warning" },
  ]}
  onSelectDate={setSelected}
  onMonthChange={(y, m) => setYm([y, m])}
  onToday={() => { setYm([2026, 9]); setSelected(today) }}
/>`,
    notes: [
      "일정이 3건을 넘으면 +N 필 배지로 접고, 날짜를 클릭해 우측 sticky 패널에서 전체 목록을 봅니다.",
      "연월·날짜·시각은 font-mono tabular-nums 로 자릿수를 맞춰 세로 줄이 흔들리지 않습니다.",
      "today 는 SSR/CSR 날짜 경계 불일치를 막기 위해 호출부에서 주입합니다.",
    ],
  },
  {
    num: 2,
    title: "강조 일정 · 행 액션 슬롯",
    description: "주요 마감·배포 일정은 emphasis 로 솔리드 칩을 쓰고, 우측 패널 각 행 끝에 renderEventAction 슬롯으로 편집·상세 버튼을 붙입니다.",
    demo: <ActionCalendarDemo />,
    code: `<MonthSchedule
  year={2026}
  month={9}
  selectedDate={selected}
  today={today}
  events={events}
  categories={categories}
  onSelectDate={setSelected}
  renderEventAction={(ev) => (
    <Button variant="ghost" size="xs" onClick={() => openDetail(ev.id)}>
      보기
    </Button>
  )}
/>`,
    notes: [
      "일요일은 text-destructive, 토요일은 text-primary 시맨틱 토큰으로 구분해 다크 모드·다른 프리셋에서도 대비를 유지합니다.",
      "좁은 화면(lg 미만)에서는 우측 패널이 아래로 내려가고 달력 격자만 내부 가로 스크롤됩니다.",
    ],
  },
]
