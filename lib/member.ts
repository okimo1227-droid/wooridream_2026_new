import type { Member } from "@/types/portal";

export function readBoolean(value: boolean | string | undefined): boolean {
  if (typeof value === "boolean") {
    return value;
  }

  if (!value) {
    return false;
  }

  const normalized = value.trim().toLowerCase();
  return ["true", "yes", "y", "1", "참", "가능", "체크", "o", "○"].includes(normalized);
}

export function getDetailItem(member: Member): string {
  return member["세부 항목"] ?? member.세부항목 ?? member.세부_항목 ?? "";
}

export function hasFinalResult(member: Member | null): boolean {
  return Boolean(member?.["확정 팀"]?.trim());
}

export function canApplyForMinistry(member: Member | null): boolean {
  return member?.참석여부?.trim() === "참석";
}
