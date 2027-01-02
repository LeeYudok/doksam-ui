"use client"

import * as React from "react"

import { Button } from "@/components/ui/button"
import {
  MonthSchedule,
  type ScheduleCategory,
  type ScheduleEvent,
} from "@/components/patterns/month-schedule/month-schedule"

/** 데모의 기준 오늘 날짜 — SSR/CSR 불일치를 피하려고 고정한다. */
const TODAY = "2026-09-22"

const CATEGORIES: ScheduleCategory[] = [
  { id: "release", label: "배포", tone: "primary" },
  { id: "meeting", label: "회의", tone: "success" },
  { id: "deadline", label: "마감", tone: "destructive" },
  { id: "check", label: "점검", tone: "warning" },
]

const SAMPLE_EVENTS: ScheduleEvent[] = [
  { id: "e1", date: "2026-09-08", time: "10:00", title: "분기 로드맵 공유", categoryId: "meeting", meta: "회의실 A" },
  { id: "e2", date: "2026-09-15", time: "15:00", title: "정기 보안 점검", categoryId: "check", description: "접근 권한 및 인증서 만료일 확인" },
  { id: "e3", date: "2026-09-22", time: "09:30", title: "주간 스탠드업", categoryId: "meeting" },
  { id: "e4", date: "2026-09-22", time: "13:00", title: "API 배포 리허설", categoryId: "release", description: "스테이징 환경 롤백 검증 포함" },
  { id: "e5", date: "2026-09-22", time: "16:00", title: "성능 부하 테스트", categoryId: "check" },
  { id: "e6", date: "2026-09-22", time: "17:30", title: "변경 승인 회의", categoryId: "meeting" },
  { id: "e7", date: "2026-09-25", title: "v2.4 운영 배포", categoryId: "release", emphasis: true, description: "야간 무중단 전환 일정" },
  { id: "e8", date: "2026-09-30", title: "월간 보고 마감", categoryId: "deadline", emphasis: true },
  { id: "e9", date: "2026-10-05", time: "10:00", title: "10월 계획 회의", categoryId: "meeting" },
]

export function TeamCalendarDemo() {
  const [ym, setYm] = React.useState<[number, number]>([2026, 9])
  const [selected, setSelected] = React.useState(TODAY)

  return (
    <MonthSchedule
      year={ym[0]}
      month={ym[1]}
      selectedDate={selected}
      today={TODAY}
      events={SAMPLE_EVENTS}
      categories={CATEGORIES}
      onSelectDate={setSelected}
      onMonthChange={(y, m) => setYm([y, m])}
      onToday={() => {
        setYm([2026, 9])
        setSelected(TODAY)
      }}
    />
  )
}

export function ActionCalendarDemo() {
  const [selected, setSelected] = React.useState("2026-09-25")
  const [lastAction, setLastAction] = React.useState("")

  return (
    <div className="space-y-2">
      <MonthSchedule
        year={2026}
        month={9}
        selectedDate={selected}
        today={TODAY}
        events={SAMPLE_EVENTS.filter((ev) => ev.emphasis || ev.date === "2026-09-22")}
        categories={CATEGORIES}
        onSelectDate={setSelected}
        renderEventAction={(ev) => (
          <Button
            type="button"
            variant="ghost"
            size="xs"
            onClick={() => setLastAction(`${ev.title} 상세 보기`)}
          >
            보기
          </Button>
        )}
      />
      {lastAction ? (
        <p className="text-xs text-muted-foreground">선택된 동작: {lastAction}</p>
      ) : null}
    </div>
  )
}
