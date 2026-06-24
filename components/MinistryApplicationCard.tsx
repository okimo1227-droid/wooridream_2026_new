"use client";

import { Send } from "lucide-react";
import { useEffect, useState } from "react";
import { Button, Card, FieldLabel, SectionTitle, StatusMessage, TextArea } from "@/components/ui";
import type { Member, Settings } from "@/types/portal";

type MinistryApplicationCardProps = {
  member: Member;
  settings: Settings;
  loading: boolean;
  message: string | null;
  onSave: (ministry: string, reason: string) => void;
};

export function MinistryApplicationCard({
  member,
  settings,
  loading,
  message,
  onSave,
}: MinistryApplicationCardProps) {
  const [ministry, setMinistry] = useState(member["신청 팀"] ?? "");
  const [reason, setReason] = useState(member["신청 사유"] ?? "");

  useEffect(() => {
    setMinistry(member["신청 팀"] ?? "");
    setReason(member["신청 사유"] ?? "");
  }, [member]);

  return (
    <Card>
      <SectionTitle
        title="사역 신청"
        description='사역설명회 이후 동역을 희망하시는 팀을 선택해 주세요. 만약 이번에는 참여가 어렵지만 추후 동역을 희망하시는 경우에는 "다음에 신청"을 선택하시고, 사유를 함께 작성해 주시면 됩니다.'
      />
      <div className="grid gap-4">
        <div>
          <FieldLabel>신청 팀</FieldLabel>
          <select
            value={ministry}
            onChange={(event) => setMinistry(event.target.value)}
            className="h-11 w-full rounded-app border border-slate-300 bg-white px-4 text-base text-ink outline-none transition focus:border-blue-700 focus:ring-4 focus:ring-blue-100"
            required
          >
            <option value="">선택해 주세요</option>
            {settings.ministryList.map((team) => (
              <option key={team} value={team}>
                {team}
              </option>
            ))}
          </select>
        </div>
        <div>
          <FieldLabel>신청 사유</FieldLabel>
          <TextArea
            value={reason}
            onChange={(event) => setReason(event.target.value)}
            placeholder="신청 사유를 작성해 주세요."
          />
        </div>
      </div>
      <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:items-center">
        <Button type="button" disabled={loading || !ministry} onClick={() => onSave(ministry, reason.trim())}>
          <Send className="h-4 w-4" aria-hidden="true" />
          {loading ? "저장 중" : "저장"}
        </Button>
        {message ? <StatusMessage message={message} tone={message === "저장되었습니다." ? "success" : "error"} /> : null}
      </div>
    </Card>
  );
}
