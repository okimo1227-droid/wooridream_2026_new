"use client";

import { CalendarCheck } from "lucide-react";
import { useEffect, useState } from "react";
import { Button, Card, SectionTitle, StatusMessage } from "@/components/ui";
import { readBoolean } from "@/lib/member";
import type { Member, Settings } from "@/types/portal";

type EventRegistrationCardProps = {
  member: Member;
  settings: Settings;
  loading: boolean;
  message: string | null;
  onSave: (event1: boolean, event2: boolean, unavailable: boolean) => void;
};

export function EventRegistrationCard({ member, settings, loading, message, onSave }: EventRegistrationCardProps) {
  const [event1, setEvent1] = useState(readBoolean(member["7월5일 참석 가능"]));
  const [event2, setEvent2] = useState(readBoolean(member["7월11일 참석 가능"]));
  const [unavailable, setUnavailable] = useState(readBoolean(member.참석불가));
  const confirmedDate = formatConfirmedDate(member["참석 확정일"]);

  useEffect(() => {
    setEvent1(readBoolean(member["7월5일 참석 가능"]));
    setEvent2(readBoolean(member["7월11일 참석 가능"]));
    setUnavailable(readBoolean(member.참석불가));
  }, [member]);

  function toggleDate(which: "event1" | "event2", checked: boolean) {
    if (which === "event1") {
      setEvent1(checked);
    } else {
      setEvent2(checked);
    }

    if (checked) {
      setUnavailable(false);
    }
  }

  function toggleUnavailable(checked: boolean) {
    setUnavailable(checked);
    if (checked) {
      setEvent1(false);
      setEvent2(false);
    }
  }

  return (
    <Card>
      <SectionTitle
        title="설명회 참석 신청"
        description="참석 가능하신 날짜를 모두 선택해 주세요. 원활한 소그룹 운영을 위해 가능한 일정을 기준으로 배정을 진행할 예정입니다. 참석이 어려우신 경우에는 추후 사역원에서 별도로 연락드리겠습니다."
      />
      <div className="grid gap-3">
        <CheckRow
          checked={event1}
          title={settings.event1Title || "7월5일 참석 가능"}
          subtitle={settings.event1Location}
          onChange={(checked) => toggleDate("event1", checked)}
        />
        <CheckRow
          checked={event2}
          title={settings.event2Title || "7월11일 참석 가능"}
          subtitle={settings.event2Location}
          onChange={(checked) => toggleDate("event2", checked)}
        />
        <CheckRow checked={unavailable} title="참석불가" onChange={toggleUnavailable} />
      </div>
      <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:items-center">
        <Button type="button" disabled={loading} onClick={() => onSave(event1, event2, unavailable)}>
          <CalendarCheck className="h-4 w-4" aria-hidden="true" />
          {loading ? "저장 중" : "저장"}
        </Button>
        {confirmedDate ? (
          <StatusMessage message={`${confirmedDate}로 확정되었습니다.`} tone="success" />
        ) : null}
        {message ? <StatusMessage message={message} tone={message === "저장되었습니다." ? "success" : "error"} /> : null}
      </div>
    </Card>
  );
}

function formatConfirmedDate(value: string | undefined) {
  if (!value?.trim()) {
    return "";
  }

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return value.trim();
  }

  return new Intl.DateTimeFormat("ko-KR", {
    timeZone: "Asia/Seoul",
    month: "long",
    day: "numeric",
  }).format(date);
}

function CheckRow({
  checked,
  title,
  subtitle,
  onChange,
}: {
  checked: boolean;
  title: string;
  subtitle?: string;
  onChange: (checked: boolean) => void;
}) {
  return (
    <label className="flex cursor-pointer items-start gap-3 rounded-app border border-slate-200 bg-white p-4 transition hover:border-blue-300 hover:bg-blue-50">
      <input
        type="checkbox"
        checked={checked}
        onChange={(event) => onChange(event.target.checked)}
        className="mt-1 h-5 w-5 rounded border-slate-300 text-blue-700 focus:ring-blue-700"
      />
      <span>
        <span className="block text-sm font-semibold text-ink">{title}</span>
        {subtitle ? <span className="mt-1 block text-sm text-slate-600">{subtitle}</span> : null}
      </span>
    </label>
  );
}
