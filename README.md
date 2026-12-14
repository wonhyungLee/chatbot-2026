# 초록이의 수업 브리핑

## 로컬 실행

Node.js 22.19 이상에서 `npm ci` 후 `npm run dev`를 실행합니다.
로컬 학급과 푸시 키는 `.private-data/`에 보관합니다.
Solar를 사용하려면 로컬 `.env`에 `UPSTAGE_API_KEY`를 설정합니다.
키가 없어도 수업 자료 검색은 가능합니다.

## Vercel 배포

- `main` 브랜치의 `vercel.json`이 빌드, 정적 파일 경로, API 라우팅을 지정합니다.
- `build-vercel.mjs`가 화면에 필요한 파일만 `dist/`로 복사합니다. 새 이미지나 스크립트를 추가할 때 목록도 갱신하세요.
- `api/router.js`가 API를 처리합니다. 학급과 실시간 상태는 Neon Postgres에 저장됩니다. 서버가 처음 학급 기능을 사용할 때 테이블을 준비합니다.
- 운영 환경의 Secret으로 `DATABASE_URL`과 `UPSTAGE_API_KEY`를 설정합니다. 미리보기에는 운영 데이터베이스를 연결하지 않습니다.
- 짓다와 배포 사이트는 별도 환경입니다. 브라우저에 저장한 교사 관리 정보와 기존 학생 링크는 자동으로 이전되지 않습니다.
- 짓다에서 다시 올린 뒤에는 GitHub에 `vercel.json`, `api/router.js`, `build-vercel.mjs`, `postgres.mjs` 및 서버 변경이 남아 있는지 확인하세요.

## 확인

`npm run build`와 `npm test`를 실행합니다. 비공개 파일의 POSIX 권한 검사는 Linux에서 실행합니다.
배포 뒤 `/api/status`에서 Solar 설정 여부를 확인할 수 있습니다.
학급 관리 키와 학생 개인 링크는 공개 저장소에 올리지 마세요.
