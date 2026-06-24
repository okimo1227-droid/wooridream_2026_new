import { BadgeCheck } from "lucide-react";
import { Card, SectionTitle } from "@/components/ui";
import type { Member } from "@/types/portal";

type ResultCardProps = {
  member: Member;
};

export function ResultCard({ member }: ResultCardProps) {
  return (
    <Card className="border-blue-200 bg-blue-50">
      <SectionTitle title="사역 확정 결과" />
      <div className="flex gap-4">
        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-blue-700 text-white">
          <BadgeCheck className="h-5 w-5" aria-hidden="true" />
        </div>
        <div className="min-w-0">
          <p className="text-xs font-medium text-blue-700">확정 팀</p>
          <p className="mt-1 break-words text-xl font-bold text-ink">{member["확정 팀"]}</p>
          {member["관리자 피드백"] ? (
            <>
              <p className="mt-5 text-xs font-medium text-blue-700">관리자 피드백</p>
              <p className="mt-1 whitespace-pre-wrap text-sm leading-6 text-slate-700">{member["관리자 피드백"]}</p>
            </>
          ) : null}
        </div>
      </div>
    </Card>
  );
}
