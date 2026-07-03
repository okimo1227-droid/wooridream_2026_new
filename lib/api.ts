import type { ApiSaveResponse, Member, SavePayload, Settings } from "@/types/portal";

const API_URL = "/api/gas";
// Apps Script can be slow on its first request after being idle.
const REQUEST_TIMEOUT_MS = 50000;

const defaultSettings: Settings = {
  noticeImage: "",
  event1Title: "7월5일 참석 가능",
  event1Location: "",
  event2Title: "7월11일 참석 가능",
  event2Location: "",
  ministryApplyOpen: true,
  confirmOpen: false,
  ministryList: [],
};

type RawSettingsResponse = Partial<Settings> & {
  settings?: Record<string, unknown>;
  notice_image?: unknown;
  event1_title?: unknown;
  event1_location?: unknown;
  event2_title?: unknown;
  event2_location?: unknown;
  ministry_apply_open?: unknown;
  setting_confirm_open?: unknown;
  ministry_list?: unknown;
};

function ensureApiUrl(): string {
  if (!API_URL) {
    throw new Error("API 경로가 설정되지 않았습니다.");
  }

  return API_URL;
}

async function parseJson<T>(response: Response): Promise<T> {
  const text = await response.text();

  if (!response.ok) {
    throw new Error(text || "API 요청에 실패했습니다.");
  }

  try {
    return JSON.parse(text) as T;
  } catch {
    const preview = text.replace(/\s+/g, " ").trim().slice(0, 160);
    throw new Error(preview ? `API가 JSON이 아닌 응답을 보냈습니다: ${preview}` : "API 응답이 비어 있습니다.");
  }
}

async function fetchWithTimeout(input: RequestInfo | URL, init: RequestInit): Promise<Response> {
  const controller = new AbortController();
  const timeout = window.setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

  try {
    return await fetch(input, {
      ...init,
      signal: controller.signal,
    });
  } catch (error) {
    if (error instanceof DOMException && error.name === "AbortError") {
      throw new Error("API 응답 시간이 초과되었습니다. Apps Script 배포 권한을 확인해 주세요.");
    }

    throw error;
  } finally {
    window.clearTimeout(timeout);
  }
}

function readString(value: unknown, fallback = "") {
  return typeof value === "string" ? value.trim() : fallback;
}

function readBooleanSetting(value: unknown, fallback: boolean) {
  if (typeof value === "boolean") {
    return value;
  }

  const normalized = String(value ?? "").trim().toLowerCase();

  if (!normalized) {
    return fallback;
  }

  return ["true", "yes", "y", "1", "open", "on", "참", "가능"].includes(normalized);
}

function readList(value: unknown) {
  if (Array.isArray(value)) {
    return value.map(String).map((item) => item.trim()).filter(Boolean);
  }

  return String(value ?? "")
    .split(/[\n,]/)
    .map((item) => item.trim())
    .filter(Boolean);
}

function normalizeSettings(raw: RawSettingsResponse): Settings {
  const source = raw.settings ?? raw;

  return {
    noticeImage: readString(raw.noticeImage ?? source.notice_image, defaultSettings.noticeImage),
    event1Title: readString(raw.event1Title ?? source.event1_title, defaultSettings.event1Title),
    event1Location: readString(raw.event1Location ?? source.event1_location, defaultSettings.event1Location),
    event2Title: readString(raw.event2Title ?? source.event2_title, defaultSettings.event2Title),
    event2Location: readString(raw.event2Location ?? source.event2_location, defaultSettings.event2Location),
    ministryApplyOpen: readBooleanSetting(raw.ministryApplyOpen ?? source.ministry_apply_open, defaultSettings.ministryApplyOpen),
    confirmOpen: readBooleanSetting(raw.confirmOpen ?? source.setting_confirm_open, defaultSettings.confirmOpen),
    ministryList: readList(raw.ministryList ?? source.ministry_list),
  };
}

export async function getSettings(): Promise<Settings> {
  const url = new URL(ensureApiUrl(), window.location.origin);
  url.searchParams.set("action", "settings");

  const response = await fetchWithTimeout(url.toString(), {
    method: "GET",
    cache: "no-store",
  });

  const settings = await parseJson<RawSettingsResponse>(response);
  return normalizeSettings(settings);
}

export async function getMember(name: string, phoneCode: string): Promise<Member | null> {
  const url = new URL(ensureApiUrl(), window.location.origin);
  url.searchParams.set("action", "member");
  url.searchParams.set("name", name);
  url.searchParams.set("phoneCode", phoneCode);

  const response = await fetchWithTimeout(url.toString(), {
    method: "GET",
    cache: "no-store",
  });

  if (response.status === 404) {
    return null;
  }

  const data = await parseJson<Member | { member?: Member | null } | null>(response);

  if (!data) {
    return null;
  }

  if ("member" in data && !("id" in data)) {
    return data.member ?? null;
  }

  return data as Member;
}

export async function saveMember(payload: SavePayload): Promise<ApiSaveResponse> {
  const response = await fetchWithTimeout(ensureApiUrl(), {
    method: "POST",
    headers: {
      "Content-Type": "text/plain;charset=utf-8",
    },
    body: JSON.stringify(payload),
  });

  return parseJson<ApiSaveResponse>(response);
}
