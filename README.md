# Foundy

<p align="center">
  <img src=".github/readme/slide-cover.jpg" alt="Foundy 표지" width="840" />
</p>

<p align="center">
  <b>주소만 넣으면, 계약 전 확인할 것과 개업 일정까지</b><br/>
  카페·음식점을 여는 청년을 위한 창업 전 사전 점검 에이전트<br/><br/>
  2026 대한민국 청년 CAREER FAIR AI 해커톤 (주관: 대한상공회의소) 출품작 · Team 씨몽키즈
</p>

<p align="center">
  <a href="https://foundy-frontend.vercel.app"><img src="https://img.shields.io/badge/서비스_바로가기-foundy--frontend.vercel.app-0F766E?style=for-the-badge" /></a>
  <a href="https://youtu.be/tHIXQ1BQFsg"><img src="https://img.shields.io/badge/시연_영상-3분-111827?style=for-the-badge&logo=youtube&logoColor=white" /></a>
</p>

> 이 서비스는 법률 자문이 아닌 사전 점검 도구입니다.

---

## 프로젝트 소개

청년 창업자는 점포를 계약한 뒤에야 문제를 알게 되는 경우가 많습니다. 술을 팔려던 카페가 알고 보니 술을 팔 수 없는 용도의 층이었거나, 정해 둔 가게 이름이 이미 등록된 상표와 비슷한 식입니다. 필요한 정보는 건축물대장, 법령, 상표 검색에 흩어져 있고, 무엇을 봐야 하는지부터 알기 어렵습니다.

Foundy는 주소, 업종, 가게 이름, 개업 예정일만 넣으면 건축물대장·법령·상표를 실제로 조회해 "계약 전 꼭 확인 / 개업 전 할 일 / 운영 중 주의" 리포트를 만듭니다. 문제가 나온 항목은 판정만 던지지 않고 안 하면 생기는 일, 고를 수 있는 선택지, 추천, 문의할 기관 전화번호와 통화 질문까지 함께 보여 줍니다. 사용자가 선택하면 업종 판정, 개업 체크리스트, 다음 할 일, 알림이 한 번에 바뀝니다.

---

## 서비스 화면

| 가게 등록 | 점검 리포트 |
|:-:|:-:|
| <img src=".github/readme/app-onboarding.png" width="420" /> | <img src=".github/readme/app-report.png" width="420" /> |
| 개업 체크리스트 | 서류함 |
| <img src=".github/readme/app-checklist.png" width="420" /> | <img src=".github/readme/app-documents.png" width="420" /> |
| 지원사업 | 상권 분석 |
| <img src=".github/readme/app-grants.png" width="420" /> | <img src=".github/readme/app-sites.jpg" width="420" /> |

---

## 사용자 흐름

```mermaid
flowchart LR
    A["가게 등록<br/>주소 · 업종 · 이름 · 개업일"] --> B["되묻기<br/>빠진 정보만<br/>(주류 · 테라스 · 직원)"]
    B --> C["AI 분석<br/>건축물대장 · 법령 · 상표 조회"]
    C --> D["점검 리포트<br/>결과 카드"]
    D --> E["선택지 고르기"]
    E --> F["판정 · 체크리스트 ·<br/>다음 할 일 · 알림 자동 반영"]
    F --> G["실행 → 완료<br/>체크리스트 자동 체크"]
    D <--> H["AI 상담<br/>근거 있는 답 · 변경 제안"]
    F --> I["마이페이지 수정<br/>영향받는 카드만 초기화 · 부분 재분석"]
    I --> C
```

---

## AI 활용 구조

판정은 규칙과 코드가 하고, AI는 규칙으로 할 수 없는 판단과 설명만 맡습니다.

| 역할 | 모델 | 하는 일 | 핵심 설계 |
|---|---|---|---|
| 법령 검색 (RAG) | OpenAI `text-embedding-3-large` (768차원) | 가게 조건에 맞는 조문 찾기 | 법령을 조문 단위로 저장, 키워드 + 벡터 검색을 RRF로 합침. 규칙이 지정한 조문은 항상 포함 |
| 법령 적용 판정 | GPT-4.1 | 조문 원문을 읽고 이 가게에 적용되는지 판정 | 인용 문장을 서버가 조문 원문과 대조. 근거가 없으면 판단 불가 |
| 결과 카드 작성 | GPT-4.1 | 쉬운 말 결론, 선택지, 추천 | 선택지 종류는 규칙 묶음 범위 안에서만. 전화번호·링크는 규칙 묶음 값만 |
| AI 상담 | GPT-4.1 (Tool Calling) | 가게 정보·점검 결과·체크리스트·서류·법령·지원사업을 도구로 조회해 답변 | 도구 6종. 가게 정보 변경은 제안만 하고 사용자가 확인해야 적용 |
| 상담 범위 판별 | 저비용 모델 | 창업 상담 범위인지 판별 | 키워드로 먼저 거르고, 걸리지 않은 질문만 AI로 판별 |
| 지원사업 자격 | GPT-4.1 | 공고문 안에서 자격 판정 | 숫자 조건 대조는 계산 도구 |

### 판정은 코드가, 설명은 AI가

업종 결정(술을 팔면 일반음식점)과 건물 용도 적합 여부처럼 규칙으로 정할 수 있는 것은 규칙 묶음(YAML)이 판정합니다. 날짜·금액 계산도 계산 도구가 합니다. AI가 숫자나 기간을 지어내지 않도록, 근거(데이터 원값 또는 조문 원문 + law.go.kr 링크)가 없는 판정은 `판단 불가`로 바꿉니다.

```mermaid
sequenceDiagram
    actor U as 사용자
    participant A as 분석 에이전트 (FastAPI)
    participant P as 공공 API (건축물대장 · KIPRIS)
    participant R as 법령 RAG (PostgreSQL + pgvector)
    participant L as GPT-4.1
    participant G as 가드레일 (서버 코드)

    U->>A: 주소 · 업종 · 주류 판매 · 개업일
    A->>P: 층별 용도 · 유사 상표 조회
    A->>R: 가게 조건으로 조문 검색
    R-->>A: 관련 조문 원문
    A->>L: 조문 원문 + 데이터로 적용 판정 · 설명
    L-->>A: 판정 · 인용 · 선택지
    A->>G: 인용 대조 · 근거 확인 · 선택지 범위 확인
    G-->>A: 근거 없는 판정은 판단 불가, 범위 밖 선택지 제거
    A-->>U: 결과 카드 (SSE로 단계별 진행 표시)
```

---

## LLM을 그대로 믿지 않는 장치

| 장치 | 동작 |
|---|---|
| 근거 필수 | 근거가 없는 항목은 판정과 관계없이 `판단 불가`로 바꿈 (LLM 호출 없이 동작하는 마지막 검증) |
| 인용 대조 | AI가 인용한 조문 문장이 원문에 없으면 그 근거를 버림 |
| AI 판정 상한 | AI가 판정한 항목은 `위반 소지 높음`이 될 수 없음. 건물 용도·위반건축물만 규칙표 대조를 통과하면 예외 |
| 선택지 범위 | 규칙 묶음에 없는 대응 유형은 제거하고, 추천은 남은 선택지만 가리키게 함 |
| 변경은 제안만 | AI 상담이 가게 정보를 바꾸려 하면 제안만 하고, 사용자가 확인해야 적용 |
| 연락처 고정 | 기관 전화번호·서류 링크는 규칙 묶음 값만 사용. AI가 만든 번호는 버림 |
| 장애 대비 | 외부 API·LLM이 실패해도 그 단계만 대체 처리하고 분석은 끝까지 진행. 예시 계정은 어떤 API가 실패해도 동작 |

---

## 서비스 구조

```mermaid
flowchart LR
    U["브라우저"] -->|"1"| V["Vercel<br/>Next.js"]
    V -->|"2 REST · SSE"| B["Railway<br/>FastAPI"]
    B -->|"3"| DB[("Railway PostgreSQL<br/>+ pgvector")]
    B -->|"4"| EXT["공공 API<br/>건축물대장 · KIPRIS · 법제처 ·<br/>카카오 · K-Startup · R-ONE"]
    B -->|"5"| AI["OpenAI<br/>GPT-4.1 · Embeddings"]
    V -->|"6"| KM["카카오맵 JS SDK"]
```

| 번호 | 흐름 |
|:-:|---|
| 1 | 브라우저가 Vercel에서 화면을 받음 |
| 2 | 화면과 API 서버는 REST로 통신하고, 분석 진행 상황과 AI 상담 답변은 SSE로 실시간 전달 |
| 3 | 가게·리포트·체크리스트·알림·변경 기록과 법령 조문·임베딩을 PostgreSQL에 저장. 스키마는 Alembic 마이그레이션으로 관리 |
| 4 | 건축물대장(층별 용도), KIPRIS(유사 상표), 법제처(조문), 카카오(주소·좌표), K-Startup(지원사업), R-ONE(임대료 통계) 조회. 결과는 캐시해 재사용 |
| 5 | GPT-4.1로 적용 판정·결과 카드·상담, 임베딩으로 법령 검색 |
| 6 | 상권 분석 지도는 카카오맵 JS SDK로 주변 카페·음식점 표시 |

`main`에 병합되면 Vercel(프론트)과 Railway(백엔드)에 자동 배포되고, 배포 때마다 마이그레이션이 먼저 실행되며 헬스체크(`/api/health`)를 통과해야 새 버전으로 바뀝니다.

---

## 기술 스택

| 영역 | 기술 |
|---|---|
| 프론트엔드 | <img src="https://img.shields.io/badge/Next.js_16-000000?style=for-the-badge&logo=nextdotjs&logoColor=white" /> <img src="https://img.shields.io/badge/React_19-61DAFB?style=for-the-badge&logo=react&logoColor=black" /> <img src="https://img.shields.io/badge/TypeScript-3178C6?style=for-the-badge&logo=typescript&logoColor=white" /> <img src="https://img.shields.io/badge/Tailwind_CSS_4-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white" /> |
| 백엔드 | <img src="https://img.shields.io/badge/Python-3776AB?style=for-the-badge&logo=python&logoColor=white" /> <img src="https://img.shields.io/badge/FastAPI-009688?style=for-the-badge&logo=fastapi&logoColor=white" /> <img src="https://img.shields.io/badge/SQLAlchemy-D71F00?style=for-the-badge&logo=sqlalchemy&logoColor=white" /> <img src="https://img.shields.io/badge/Alembic-6BA81E?style=for-the-badge" /> |
| 데이터베이스 | <img src="https://img.shields.io/badge/PostgreSQL-4169E1?style=for-the-badge&logo=postgresql&logoColor=white" /> <img src="https://img.shields.io/badge/pgvector-336791?style=for-the-badge" /> |
| AI | <img src="https://img.shields.io/badge/OpenAI_GPT--4.1-412991?style=for-the-badge&logo=openai&logoColor=white" /> <img src="https://img.shields.io/badge/text--embedding--3--large-412991?style=for-the-badge&logo=openai&logoColor=white" /> |
| 외부 API | <img src="https://img.shields.io/badge/공공데이터포털-1F5FAD?style=for-the-badge" /> <img src="https://img.shields.io/badge/국가법령정보-1F5FAD?style=for-the-badge" /> <img src="https://img.shields.io/badge/KIPRIS_Plus-1F5FAD?style=for-the-badge" /> <img src="https://img.shields.io/badge/Kakao-FFCD00?style=for-the-badge&logo=kakao&logoColor=black" /> |
| 배포 | <img src="https://img.shields.io/badge/Vercel-000000?style=for-the-badge&logo=vercel&logoColor=white" /> <img src="https://img.shields.io/badge/Railway-0B0D0E?style=for-the-badge&logo=railway&logoColor=white" /> |

---

## 차별점

| 기존 방식 | Foundy |
|---|---|
| "~를 확인하세요"로 끝나는 안내 | 결론 → 안 하면 생기는 일 → 선택지 → 추천 → 기관 전화번호·통화 질문 → 할 일 1개 |
| 정보를 찾아 여러 사이트를 오감 | 건축물대장·법령·상표를 한 번에 실제 조회 |
| 체크리스트를 따로 관리 | 선택 한 번에 판정·체크리스트·다음 할 일·알림이 같이 바뀜 |
| 조건이 바뀌면 처음부터 다시 | 바뀐 조건에 영향받는 카드만 초기화하고 필요한 부분만 재분석 |
| AI 답을 그대로 믿어야 함 | 모든 항목에 근거(원값·조문 원문·링크), 근거 없으면 판단 불가 |

---

## 품질·검증

| 무엇을 | 어떻게 |
|---|---|
| 백엔드 | pytest 테스트 41개 파일. LLM과 외부 API는 가짜 응답으로 바꿔 실행하고, 실제 API 테스트는 키가 있을 때만 실행 |
| 데모 시나리오 | S1 휴게음식점 층 + 주류 판매, S2 등록 상표와 비슷한 이름, S3 메뉴 효능 표현, S4 문제없는 입력의 기대 결과를 테스트로 고정 |
| 장애 대비 | `USE_MOCK=true` 모드와 API 실패 시 대체 처리로, 키가 없어도 끝까지 실행 |
| 배포 | 헬스체크로 서버·DB 상태 확인, 배포 전 마이그레이션 자동 실행 |

---

## 데이터 출처

| 데이터 | 제공 | 활용 |
|---|---|---|
| 건축물대장 (표제부·층별개요) | 국토교통부 건축HUB (공공데이터포털) | 층별 용도로 업종 가능 여부 판정 |
| 법령 조문 | 법제처 국가법령정보 공동활용 | 식품위생법·건축법·원산지 표시법 등 조문 검색과 근거 링크 |
| 상표 | 특허청 KIPRIS Plus | 가게 이름과 비슷한 등록 상표 검색 |
| 주소·좌표·주변 점포 | 카카오 로컬 API, 카카오맵 JS SDK | 주소 변환, 상권 지도 |
| 지원사업 공고 | K-Startup | 자격 판정 |
| 상가 임대료 통계 | 한국부동산원 R-ONE | 임대료 비교 |
| 생활인구 (공개 데이터 스냅샷) | 서울 열린데이터광장 | 상권 분석 시간대별 그래프 |

예시 계정(이서연 씨)의 데이터는 시연용 가상 데이터이며, 화면에 "예시" 표시가 붙습니다.

---

## 프로젝트 구조

```
.
├── frontend/             # 화면 (Next.js · React · TypeScript · Tailwind)
│   └── src/
│       ├── app/          # 대시보드 · 리포트 · 체크리스트 · 서류 · 지원사업 · 상권 분석 · 마이페이지 · 로그인
│       ├── components/
│       ├── hooks/
│       └── lib/          # API 호출 · SSE 수신
├── backend/              # API 서버 (FastAPI)
│   ├── api/              # 엔드포인트
│   ├── agent/            # 분석 에이전트 · 판정 · 결과 카드 · AI 상담 · 가드레일 · 비용 기록
│   ├── law_rag/          # 법령 수집 · 조문 분할 · 임베딩 · 하이브리드 검색 · 변경 감지
│   ├── rules/            # 업종별 규칙 묶음 (cafe_restaurant.yaml) · 적용 규칙 엔진
│   ├── calc/             # 날짜 · 금액 · 조건 계산
│   ├── tools/            # 외부 API 도구 · 캐시
│   ├── services/         # 카드 · 체크리스트 · 알림 · 응답 조립
│   ├── db/               # 모델 · Alembic 마이그레이션 · 예시 계정 시드
│   ├── mocks/            # API별 모의 응답 · 예시 계정 데이터
│   └── tests/
└── docs/                 # MVP · API 명세서 · DB 명세서 · 법령 RAG · 리포트 스키마
```

업종 추가는 코드 수정 없이 `backend/rules/`에 규칙 묶음 YAML을 하나 추가하는 방식입니다.

---

## 로컬 실행

```bash
# 1) 백엔드
cd backend
python -m venv .venv && source .venv/bin/activate
pip install -r requirements.txt
cp .env.example .env              # 키 없이 실행하려면 USE_MOCK=true
alembic upgrade head              # DATABASE_URL 필요
uvicorn main:app --reload         # http://localhost:8000  (API 문서: /docs)

# 2) 프론트엔드 (새 터미널)
cd frontend
cp .env.example .env.local        # NEXT_PUBLIC_API_BASE_URL, NEXT_PUBLIC_KAKAO_APP_KEY
npm install
npm run dev                       # http://localhost:3000

# 테스트 (API 키 불필요)
cd backend && pytest
```

---

## 협업 규칙

| 항목 | 규칙 |
|---|---|
| 브랜치 | `main`은 배포 브랜치. `feat/#이슈-기능` · `fix/#이슈-버그` 브랜치 → `dev` → `main` |
| 커밋 | `feat` · `fix` · `refactor` · `docs` · `test` · `chore` 타입, 한국어로 무엇을 왜 바꿨는지 |
| PR | 하루 안에 병합할 크기로 나누고, 리뷰어 1명 승인 후 병합 (셀프 병합 금지). 리포트 스키마를 바꾸는 PR은 프론트·백엔드 모두 확인 |
| 명세 | `docs/report-schema.json`이 프론트·백엔드 공용 약속. 응답 형식을 바꾸면 같은 PR에서 스키마·백엔드·프론트를 함께 수정 |
| 비밀 | API 키는 서버 환경변수에만. `.env`는 커밋하지 않고 `.env.example`에 이름만 |

---

## Team 씨몽키즈

|<img src="https://github.com/kimtaeg.png" width="150" height="150"/>|<img src="https://github.com/rlatmdgus388.png" width="150" height="150"/>|<img src="https://github.com/cocham.png" width="150" height="150"/>|<img src="https://github.com/kylekim0868-cpu.png" width="150" height="150"/>|<img src="https://github.com/CatIsApple.png" width="150" height="150"/>|
|:-:|:-:|:-:|:-:|:-:|
|[김태규](https://github.com/kimtaeg)|[김승현](https://github.com/rlatmdgus388)|[김민희](https://github.com/cocham)|[김영민](https://github.com/kylekim0868-cpu)|[김다온](https://github.com/CatIsApple)|
|백엔드 · DB · 배포<br/>외부 API 안정화 · 임대료 비교|AI · 법령 RAG<br/>적용 판정 · AI 상담 · 지원사업|백엔드 API<br/>가게 등록 · 마이페이지 · 건물 용도 판정|외부 API 연동<br/>주소 · 건축물대장 · 법령 · 상표 · 분석 실행|프론트엔드 · 디자인|

---

## Credits / Licenses

| 구분 | 명칭 | 출처 · 라이선스 | 사용 위치 |
|---|---|---|---|
| 오픈소스 | Next.js, React, Tailwind CSS, react-kakao-maps-sdk | MIT | 화면 |
| 오픈소스 | FastAPI, Pydantic, SQLAlchemy, Alembic, PyJWT | MIT | 서버 |
| 오픈소스 | httpx, NumPy | BSD-3-Clause | 서버 |
| 오픈소스 | bcrypt | Apache-2.0 | 비밀번호 해시 |
| 오픈소스 | psycopg | LGPL-3.0 | DB 연결 |
| 오픈소스 | pgvector | PostgreSQL License | 법령 임베딩 검색 |
| AI API | OpenAI API (GPT-4.1, text-embedding-3-large) | 상용 API 약관 | 판정 · 결과 카드 · 상담 · 법령 검색 |
| 공공데이터 | 건축물대장, K-Startup 지원사업 | 공공데이터포털 이용약관 | 건물 용도 · 지원사업 |
| 공공데이터 | 국가법령정보 공동활용 | 법제처 | 법령 조문 |
| 공공데이터 | KIPRIS Plus | 특허청 · 한국특허정보원 | 상표 검색 |
| 공공데이터 | 부동산통계 (R-ONE) | 한국부동산원 | 임대료 통계 |
| 공공데이터 | 생활인구 | 서울 열린데이터광장 | 상권 분석 |
| 지도 · 위치 | 카카오 로컬 API, 카카오맵 JS SDK | 카카오 API 이용약관 | 주소 변환 · 상권 지도 |
