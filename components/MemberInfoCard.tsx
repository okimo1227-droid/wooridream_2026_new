import { Card, SectionTitle } from "@/components/ui";
import { getDetailItem } from "@/lib/member";
import type { Member } from "@/types/portal";

type MemberInfoCardProps = {
  member: Member;
};

export function MemberInfoCard({ member }: MemberInfoCardProps) {
  const rows = [
    { label: "이름", value: member.이름 },
    { label: "소속", value: member.소속 },
    { label: "세부 항목", value: getDetailItem(member) || "-" },
  ];

  return (
    <Card className="p-4 sm:p-5">
      <SectionTitle title="동역자 정보" />
      <div className="grid gap-2 sm:grid-cols-3">
        {rows.map((row) => (
          <div key={row.label} className="rounded-app border border-slate-200 bg-slate-50 px-4 py-3">
            <p className="text-xs font-medium text-slate-500">{row.label}</p>
            <p className="mt-1 break-words text-sm font-semibold text-ink sm:text-base">{row.value}</p>
          </div>
        ))}
      </div>
    </Card>
  );
}
