"use client";

import { Search } from "lucide-react";
import { FormEvent, useEffect, useState } from "react";
import { Button, Card, FieldLabel, SectionTitle, TextInput } from "@/components/ui";

type SearchCardProps = {
  defaultName?: string;
  defaultPhoneCode?: string;
  loading: boolean;
  onSearch: (name: string, phoneCode: string) => void;
};

export function SearchCard({ defaultName = "", defaultPhoneCode = "", loading, onSearch }: SearchCardProps) {
  const [name, setName] = useState(defaultName);
  const [phoneCode, setPhoneCode] = useState(defaultPhoneCode);

  useEffect(() => {
    setName(defaultName);
    setPhoneCode(defaultPhoneCode);
  }, [defaultName, defaultPhoneCode]);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    onSearch(name.trim(), phoneCode.trim());
  }

  return (
    <Card className="p-4 sm:p-5">
      <SectionTitle title="동역자 조회" description="신청하신 성함과 연락처를 입력해 주세요." />
      <form onSubmit={handleSubmit} className="grid gap-3 sm:grid-cols-[1fr_1fr_auto] sm:items-end">
        <div>
          <FieldLabel>성함</FieldLabel>
          <TextInput
            value={name}
            onChange={(event) => setName(event.target.value)}
            placeholder="홍길동"
            autoComplete="name"
            required
          />
        </div>
        <div>
          <FieldLabel>연락처 뒤 4자리</FieldLabel>
          <TextInput
            value={phoneCode}
            onChange={(event) => setPhoneCode(event.target.value.replace(/\D/g, "").slice(0, 4))}
            placeholder="1234"
            inputMode="numeric"
            autoComplete="tel"
            minLength={4}
            maxLength={4}
            required
          />
        </div>
        <Button type="submit" disabled={loading} className="w-full sm:w-auto">
          <Search className="h-4 w-4" aria-hidden="true" />
          {loading ? "조회 중" : "조회"}
        </Button>
      </form>
    </Card>
  );
}
