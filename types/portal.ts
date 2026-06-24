export type Settings = {
  noticeImage: string;
  event1Title: string;
  event1Location: string;
  event2Title: string;
  event2Location: string;
  ministryApplyOpen: boolean;
  confirmOpen: boolean;
  ministryList: string[];
};

export type Member = {
  id: string | number;
  세부항목?: string;
  세부_항목?: string;
  "세부 항목"?: string;
  이름: string;
  소속: string;
  연락처?: string;
  "7월5일 참석 가능": boolean | string;
  "7월11일 참석 가능": boolean | string;
  참석불가: boolean | string;
  "설명회 신청 수정일"?: string;
  "참석 확정일"?: string;
  참석여부?: string;
  "신청 팀"?: string;
  "신청 사유"?: string;
  "사역 신청 수정일"?: string;
  "확정 팀"?: string;
  "관리자 피드백"?: string;
};

export type EventSavePayload = {
  type: "event";
  id: Member["id"];
  event1: boolean;
  event2: boolean;
  unavailable: boolean;
};

export type MinistrySavePayload = {
  type: "ministry";
  id: Member["id"];
  ministry: string;
  reason: string;
};

export type SavePayload = EventSavePayload | MinistrySavePayload;

export type ApiSaveResponse = {
  ok?: boolean;
  success?: boolean;
  member?: Member;
  message?: string;
  error?: string;
};

export type SessionIdentity = {
  name: string;
  phoneCode: string;
};
