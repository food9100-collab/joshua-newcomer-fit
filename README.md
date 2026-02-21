# 릴레이 성경통독 웹앱

Next.js 14(App Router) + TypeScript + Tailwind + shadcn/ui + Supabase(Postgres) 기반의 릴레이 성경통독 웹앱입니다.

## 기능 요약

- 공개
  - `/` 전체 진행률(완료 장수/117) + 책 카드(마태/마가/누가/요한/사도행전)
  - `/book/[book]` 장별 상태(미완료 / 이미 누군가 읽었습니다 N명)
  - `/read/[book]/[chapter]` 본문(모드별) + 인증 제출(체크박스 + 다락방/소속순/이름)
- 관리자
  - `/admin/login` 비밀번호 로그인 (httpOnly 쿠키)
  - `/admin` 책/장 선택 후 본문 편집/기록 보기/CSV 다운로드 이동
  - `/admin/passage/[book]/[chapter]` 본문 입력/수정 + 미리보기 + 마지막 수정시간
  - `/admin/readings?book=&chapter=` 장별 기록 상세 조회
  - `/api/admin/export.csv` CSV 다운로드

## 대상 성경

- 마태복음 28장 (`mat`)
- 마가복음 16장 (`mrk`)
- 누가복음 24장 (`luk`)
- 요한복음 21장 (`jhn`)
- 사도행전 28장 (`act`)

총 117장

## 기술 스택

- Next.js 14 (App Router)
- TypeScript
- Tailwind CSS
- shadcn/ui (Button, Card, Input, Label, Checkbox, Textarea)
- Supabase (Postgres)

## 1) 환경변수 설정

`.env.local.example`을 복사해서 `.env.local`을 생성하세요.

```bash
cp .env.local.example .env.local
```

예시:

```env
BIBLE_MODE=ADMIN_TEXT
ADMIN_PASSWORD=change_this_password
SUPABASE_URL=https://YOUR_PROJECT.supabase.co
SUPABASE_SERVICE_ROLE_KEY=YOUR_SERVICE_ROLE_KEY
```

- `BIBLE_MODE`
  - `ADMIN_TEXT`: 관리자 입력 본문(`passages`) 표시
  - `LINK`: 본문 링크 버튼만 표시
- `ADMIN_PASSWORD`: 관리자 로그인 비밀번호
- `SUPABASE_*`: 서버 API에서만 service role 키 사용

## 2) Supabase 설정

### SQL 실행

`supabase/schema.sql` 파일 내용을 Supabase SQL Editor에서 실행하세요.

생성되는 오브젝트:

1. `readings`
- 인증 기록 저장
- 인덱스: `(book, chapter)`, `(created_at desc)`, `(book, chapter, created_at desc)`

2. `chapter_stats`
- 장별 집계 저장
- PK: `(book, chapter)`

3. `passages`
- 관리자 입력 본문 저장
- PK: `(book, chapter)`

4. 트리거
- `readings` insert 시 `chapter_stats` upsert(+1), `updated_at` 갱신

추가 제약:
- 책/장 유효성 체크(`mat/mrk/luk/jhn/act` + 장 범위)
- 이름/소속 입력 길이 제한(1~40자)
- 본문 길이 제한(1~200,000자)

## 3) 실행

```bash
npm install
npm run dev
```

- 앱: `http://localhost:3000`
- 관리자 로그인: `http://localhost:3000/admin/login`

## 4) 배포

### Vercel 권장

1. Git 저장소를 Vercel에 연결
2. 프로젝트 환경변수(Production/Preview/Development)에 아래 입력
- `BIBLE_MODE`
- `ADMIN_PASSWORD`
- `SUPABASE_URL`
- `SUPABASE_SERVICE_ROLE_KEY`
3. Deploy

## 무료 플랜 운영 체크리스트

- Vercel 프로젝트 리전은 Supabase 프로젝트 리전과 최대한 가깝게 설정하세요.
- Supabase Free는 유휴 상태에서 슬립될 수 있어, 첫 요청이 느릴 수 있습니다(초기 웜업 지연).
- `SUPABASE_SERVICE_ROLE_KEY`는 절대 `NEXT_PUBLIC_`로 시작하면 안 됩니다.
- 이 프로젝트 API는 `runtime = "nodejs"`로 고정되어 Vercel Edge 런타임 차이 이슈를 피합니다.
- 통계/본문/관리자 조회 GET API는 `dynamic = "force-dynamic"`으로 고정되어 캐시 꼬임 없이 최신값을 보여줍니다.
- CSV는 데이터가 매우 커지면 느려질 수 있으니, 가능하면 `book/chapter` 필터로 다운로드하세요.

## API 목록

공개 API
- `GET /api/stats`
- `GET /api/stats?book=mat`
- `POST /api/submit`
- `GET /api/passage?book=&chapter=` (`BIBLE_MODE=ADMIN_TEXT`일 때)

관리자 API (쿠키 인증 필요)
- `POST /api/admin/login`
- `POST /api/admin/logout`
- `GET /api/admin/readings?book=&chapter=`
- `GET /api/admin/export.csv`
- `GET /api/admin/passage?book=&chapter=`
- `POST /api/admin/passage`

## 보안 메모

- Supabase service role 키는 **서버 route handler에서만** 사용
- 관리자 기능은 `ADMIN_PASSWORD` 기반 로그인 후 `httpOnly` 쿠키로 보호
- 공개 API는 집계(stats)와 읽기 페이지 본문 조회만 노출
