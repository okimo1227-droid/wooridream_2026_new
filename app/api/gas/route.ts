import { NextRequest, NextResponse } from "next/server";

const API_URL = process.env.NEXT_PUBLIC_API_URL;
const REQUEST_TIMEOUT_MS = 10000;

async function fetchWithTimeout(url: string, init: RequestInit) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

  try {
    return await fetch(url, {
      ...init,
      signal: controller.signal,
    });
  } finally {
    clearTimeout(timeout);
  }
}

function getApiUrl() {
  if (!API_URL) {
    throw new Error("NEXT_PUBLIC_API_URL이 설정되지 않았습니다.");
  }

  return API_URL;
}

export async function GET(request: NextRequest) {
  try {
    const target = new URL(getApiUrl());
    request.nextUrl.searchParams.forEach((value, key) => {
      target.searchParams.set(key, value);
    });

    const response = await fetchWithTimeout(target.toString(), {
      method: "GET",
      cache: "no-store",
      redirect: "follow",
    });

    const text = await response.text();
    if (!isJsonText(text)) {
      return NextResponse.json(
        {
          ok: false,
          message: text.replace(/\s+/g, " ").trim().slice(0, 500) || "Apps Script가 JSON이 아닌 응답을 보냈습니다.",
        },
        { status: 502 },
      );
    }

    return new NextResponse(text, {
      status: response.ok ? 200 : response.status,
      headers: {
        "Content-Type": "application/json; charset=utf-8",
      },
    });
  } catch (error) {
    return NextResponse.json(
      { ok: false, message: error instanceof Error ? error.message : "API 요청에 실패했습니다." },
      { status: 500 },
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.text();
    const response = await fetchWithTimeout(getApiUrl(), {
      method: "POST",
      headers: {
        "Content-Type": "text/plain;charset=utf-8",
      },
      body,
      redirect: "follow",
    });

    const text = await response.text();
    if (!isJsonText(text)) {
      return NextResponse.json(
        {
          ok: false,
          message: text.replace(/\s+/g, " ").trim().slice(0, 500) || "Apps Script가 JSON이 아닌 응답을 보냈습니다.",
        },
        { status: 502 },
      );
    }

    return new NextResponse(text, {
      status: response.ok ? 200 : response.status,
      headers: {
        "Content-Type": "application/json; charset=utf-8",
      },
    });
  } catch (error) {
    return NextResponse.json(
      { ok: false, message: error instanceof Error ? error.message : "API 요청에 실패했습니다." },
      { status: 500 },
    );
  }
}

function isJsonText(text: string) {
  try {
    JSON.parse(text);
    return true;
  } catch {
    return false;
  }
}
