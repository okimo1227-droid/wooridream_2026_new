# 우리드림사역원 동역자 사역설명회 신청

Next.js 15 App Router, TypeScript, Tailwind CSS로 만든 동역자 포털입니다. 데이터는 Google Sheets를 사용하고, Google Apps Script Web App을 API로 호출합니다.

## 실행

```bash
npm install
npm run dev
```

`.env.local` 파일을 만들고 Apps Script 배포 URL을 입력합니다.

```bash
NEXT_PUBLIC_API_URL=https://script.google.com/macros/s/xxxxx/exec
```

## Vercel 배포

Vercel 프로젝트 환경 변수에 `NEXT_PUBLIC_API_URL`을 같은 값으로 등록한 뒤 배포합니다.

## Google Apps Script

`google-apps-script/Code.gs` 내용을 Google Apps Script 편집기에 붙여 넣고 Web App으로 배포합니다.

배포 설정:

- Execute as: Me
- Who has access: Anyone

Google Sheet에는 `Members`, `Settings` 시트가 필요합니다.

## Settings 키

`Settings` 시트는 `key`, `value` 컬럼을 사용합니다.

```text
event1_title
event1_location
event2_title
event2_location
ministry_apply_open
ministry_list
notice_image
setting_confirm_open
```

- `ministry_apply_open`: `true`이면 사역 신청 기간입니다. 이때 설명회 참석 신청 카드는 숨겨집니다.
- `setting_confirm_open`: `true`이면 확정 팀 결과를 공개합니다.
