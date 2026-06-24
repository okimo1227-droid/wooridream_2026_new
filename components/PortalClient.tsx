"use client";

import { useCallback, useEffect, useState } from "react";
import { EventRegistrationCard } from "@/components/EventRegistrationCard";
import { MemberInfoCard } from "@/components/MemberInfoCard";
import { MinistryApplicationCard } from "@/components/MinistryApplicationCard";
import { NoticeBanner } from "@/components/NoticeBanner";
import { ResultCard } from "@/components/ResultCard";
import { SearchCard } from "@/components/SearchCard";
import { StatusMessage } from "@/components/ui";
import { useLocalSession } from "@/hooks/useLocalSession";
import { getMember, getSettings, saveMember } from "@/lib/api";
import { canApplyForMinistry, hasFinalResult } from "@/lib/member";
import type { Member, Settings } from "@/types/portal";

export function PortalClient() {
  const { readSession, saveSession, clearSession } = useLocalSession();
  const [settings, setSettings] = useState<Settings | null>(null);
  const [member, setMember] = useState<Member | null>(null);
  const [searchLoading, setSearchLoading] = useState(false);
  const [settingsLoading, setSettingsLoading] = useState(true);
  const [eventSaving, setEventSaving] = useState(false);
  const [ministrySaving, setMinistrySaving] = useState(false);
  const [searchError, setSearchError] = useState<string | null>(null);
  const [eventMessage, setEventMessage] = useState<string | null>(null);
  const [ministryMessage, setMinistryMessage] = useState<string | null>(null);
  const [sessionDefaults, setSessionDefaults] = useState({ name: "", phoneCode: "" });

  const search = useCallback(
    async (name: string, phoneCode: string, silent = false) => {
      if (!name || phoneCode.length !== 4) {
        setSearchError("이름과 연락처 뒤 4자리를 입력해 주세요.");
        return;
      }

      setSearchLoading(true);
      setSearchError(null);
      setEventMessage(null);
      setMinistryMessage(null);

      try {
        const foundMember = await getMember(name, phoneCode);

        if (!foundMember) {
          setMember(null);
          clearSession();
          setSearchError("신청 정보를 찾을 수 없습니다.");
          return;
        }

        setMember(foundMember);
        saveSession({ name, phoneCode });
        setSessionDefaults({ name, phoneCode });
      } catch (error) {
        setMember(null);
        if (!silent) {
          setSearchError(error instanceof Error ? error.message : "오류가 발생했습니다.");
        }
      } finally {
        setSearchLoading(false);
      }
    },
    [clearSession, saveSession],
  );

  useEffect(() => {
    async function loadSettings() {
      try {
        setSettings(await getSettings());
      } catch (error) {
        setSearchError(error instanceof Error ? error.message : "오류가 발생했습니다.");
      } finally {
        setSettingsLoading(false);
      }
    }

    loadSettings();
  }, []);

  useEffect(() => {
    const session = readSession();
    if (session) {
      setSessionDefaults(session);
      search(session.name, session.phoneCode, true);
    }
  }, [readSession, search]);

  async function handleEventSave(event1: boolean, event2: boolean, unavailable: boolean) {
    if (!member) {
      return;
    }

    setEventSaving(true);
    setEventMessage(null);

    try {
      const response = await saveMember({
        type: "event",
        id: member.id,
        event1,
        event2,
        unavailable,
      });

      if (!isSuccessfulSave(response)) {
        throw new Error(response.message ?? response.error ?? "저장에 실패했습니다.");
      }

      setMember(
        response.member ?? {
          ...member,
          "7월5일 참석 가능": event1,
          "7월11일 참석 가능": event2,
          참석불가: unavailable,
        },
      );
      setEventMessage("저장되었습니다.");
    } catch (error) {
      setEventMessage(error instanceof Error ? error.message : "오류가 발생했습니다.");
    } finally {
      setEventSaving(false);
    }
  }

  async function handleMinistrySave(ministry: string, reason: string) {
    if (!member) {
      return;
    }

    setMinistrySaving(true);
    setMinistryMessage(null);

    try {
      const response = await saveMember({
        type: "ministry",
        id: member.id,
        ministry,
        reason,
      });

      if (!isSuccessfulSave(response)) {
        throw new Error(response.message ?? response.error ?? "저장에 실패했습니다.");
      }

      setMember(response.member ?? { ...member, "신청 팀": ministry, "신청 사유": reason });
      setMinistryMessage("저장되었습니다.");
    } catch (error) {
      setMinistryMessage(error instanceof Error ? error.message : "오류가 발생했습니다.");
    } finally {
      setMinistrySaving(false);
    }
  }

  return (
    <main className="min-h-screen bg-page px-4 py-5 text-ink sm:px-6 lg:px-8">
      <div className="mx-auto flex max-w-4xl flex-col gap-5">
        <header className="pt-3">
          <p className="text-sm font-semibold text-blue-700">우리드림사역원</p>
          <h1 className="mt-2 text-2xl font-bold tracking-normal text-ink sm:text-3xl">
            동역자 사역설명회 신청
          </h1>
        </header>

        {settings?.noticeImage ? <NoticeBanner imageUrl={settings.noticeImage} /> : null}

        <SearchCard
          defaultName={sessionDefaults.name}
          defaultPhoneCode={sessionDefaults.phoneCode}
          loading={searchLoading}
          onSearch={search}
        />

        {searchError ? <StatusMessage message={searchError} tone="error" /> : null}
        {settingsLoading ? <StatusMessage message="설정을 불러오는 중입니다." /> : null}

        {member && settings ? (
          <>
            <MemberInfoCard member={member} />
            {!settings.ministryApplyOpen ? (
              <EventRegistrationCard
                member={member}
                settings={settings}
                loading={eventSaving}
                message={eventMessage}
                onSave={handleEventSave}
              />
            ) : null}
            {settings.ministryApplyOpen && canApplyForMinistry(member) ? (
              <MinistryApplicationCard
                member={member}
                settings={settings}
                loading={ministrySaving}
                message={ministryMessage}
                onSave={handleMinistrySave}
              />
            ) : null}
            {settings.confirmOpen && hasFinalResult(member) ? <ResultCard member={member} /> : null}
          </>
        ) : null}
      </div>
    </main>
  );
}

function isSuccessfulSave(response: { ok?: boolean; success?: boolean }) {
  return response.ok === true || response.success === true;
}
