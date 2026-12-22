# 구조 설계

서버 없이 정적 파일만으로 동작하는 모바일 우선 웹앱이다. 여행 내용은 JSON 데이터로, 화면은 React 컴포넌트로 분리한다.

## 기술 구성

| 영역 | 사용 기술 |
| --- | --- |
| 화면 | React 19, TypeScript |
| 빌드 | Vite 8 |
| 스타일 | Tailwind CSS 4 (기본 초기화만 사용), `src/index.css`의 직접 작성 CSS |
| 아이콘 | lucide-react |
| 글꼴 | Pretendard (패키지로 함께 배포) |
| 데이터 검사 | JSON Schema 2020-12 + ajv, 추가 참조 검사 스크립트 |
| 코드 검사·정리 | oxlint, oxfmt |
| 패키지 관리 | pnpm |
| 배포 | GitHub Actions → GitHub Pages |
| 오프라인 | 서비스 워커 (`public/sw.js`) |

## 폴더 구성

```text
.
├── public/
│   ├── data/
│   │   ├── trips.json            # 여행 목록, 기본 여행
│   │   ├── checklist.json        # 공통 체크리스트와 수하물 참고사항
│   │   └── trips/<trip-id>.json  # 여행 한 건
│   ├── sw.js                     # 서비스 워커
│   └── manifest.webmanifest      # 홈 화면 설치 정보
├── schemas/                      # JSON Schema (목록, 여행, 체크리스트)
├── scripts/
│   ├── validate-trips.mjs        # 데이터 검사 (빌드 첫 단계)
│   ├── new-trip.mjs              # pnpm new:trip
│   └── lib/                      # 뼈대 생성 함수와 테스트
├── src/
│   ├── main.tsx                  # 진입점, 서비스 워커 등록
│   ├── App.tsx                   # 첫 화면, 탭, 일정, 섹션 렌더러
│   ├── components/               # 체크리스트, 참고, 장소, 테마 선택 등
│   ├── config/                   # 목적지별 기본값, 테마 목록
│   ├── data/                     # 데이터 저장소와 Provider
│   ├── hooks/                    # 체크 상태, 테마
│   ├── types/trip.ts             # 데이터 타입
│   ├── utils/                    # 금액 표시
│   └── index.css                 # 전체 스타일과 테마 변수
├── docs/                         # 문서 (docs/README.md 참고)
└── index.html                    # 첫 화면 전 테마 적용 스크립트 포함
```

루트의 `components/ui`, `hooks`, `lib`는 초기 UI 도구 설정에서 남은 파일로 지금 앱에서 쓰지 않는다. 정리 여부는 별도로 정한다.

## 데이터 흐름

```text
trips.json ──┐
             ├─> StaticTripRepository ─> TripDataProvider ─> App
checklist.json┘        (fetch + 형식 확인)     (선택한 여행, 주소)     ├─ 첫 화면
trips/<id>.json ─────────────────────────────────────────────────────┤─ 일정
                                                                     ├─ 체크리스트
                                                                     └─ 섹션 렌더러 (type별)
```

1. `TripDataProvider`가 `TripRepository`로 목록과 공통 체크리스트를 읽는다.
2. 주소의 `#/trip/<id>`, 없으면 `defaultTripId`로 여행을 고르고 그 `dataPath`를 읽는다.
3. `App`은 고정 탭(일정, 체크리스트) 뒤에 `sections`를 순서대로 탭으로 만든다.
4. 섹션은 `type`에 따라 렌더러가 정해진다. 내용이 비어 있으면 안내 문구를 보여준다.

컴포넌트는 데이터가 어디서 오는지 모른다. 저장소를 API로 바꿀 때는 `TripRepository`의 새 구현만 만들면 된다.

## 주소

해시 주소 `#/trip/<trip-id>`만 쓴다. GitHub Pages에서 새로고침해도 404가 나지 않고, 서버 설정이 필요 없다. 탭과 날짜 선택은 주소에 남기지 않는다.

## 기기 저장소

| 키 | 내용 |
| --- | --- |
| `jeongs-travel-log:checklist:v1:<trip-id>` | 체크한 항목 ID 목록 |
| `jeongs-travel-log:theme:v1` | 고른 테마 ID |

키의 `v1`은 저장 형식 버전이다. 형식을 바꾸면 버전을 올리고 이전 값을 읽거나 버리는 방법을 정한다.

## 오프라인 캐시

`public/sw.js`의 전략:

| 요청 | 전략 |
| --- | --- |
| 페이지 이동 | 네트워크 먼저, 실패하면 저장한 `index.html` |
| `data/` 아래 JSON | 네트워크 먼저, 실패하면 캐시 |
| 그 밖의 정적 파일 (JS, CSS, 글꼴, 아이콘) | 캐시 먼저, 뒤에서 새로 받아 갱신 |

`CACHE_NAME`에 앱 버전이 들어간다. 버전을 올리면 새 서비스 워커가 이전 캐시를 지운다.

## 검사와 배포

| 단계 | 명령 | 하는 일 |
| --- | --- | --- |
| 데이터 검사 | `pnpm validate:data` | 스키마 검사 + 스키마로 못 잡는 규칙 검사 |
| 스크립트 테스트 | `pnpm test:scripts` | 뼈대 생성 함수, 모든 섹션 프리셋의 스키마 통과 |
| 코드 검사 | `pnpm lint:app` | oxlint |
| 빌드 | `pnpm build` | 데이터 검사 → 타입 검사 → Vite 빌드 |

데이터 검사 스크립트가 추가로 확인하는 것:

- 목록의 `dataPath` 파일이 있고, 목록과 여행 파일의 ID·제목·날짜·상태가 일치하는지
- 여행 목록의 ID 중복, `defaultTripId`가 목록에 있는지
- 여행 파일 **전체**에서 `id` 중복 (일정, 섹션, 장소, 출처, 체크 항목 등 종류가 달라도 겹치면 안 된다)
- 고정 탭 ID(`itinerary`, `checklist`)를 섹션 ID로 쓰는지
- `placeId`, `placeIds`, `sourceIds`, `expenseIds`가 실제로 있는 항목을 가리키는지
- 이 여행 전용 체크 항목이 공통 항목과 ID가 겹치는지

`main`에 병합하면 GitHub Actions(`.github/workflows/pages.yml`)가 설치 → lint → 스크립트 테스트 → 빌드 → Pages 배포를 실행한다. 하나라도 실패하면 배포하지 않는다.

## 테마와 글꼴

- 색은 모두 `src/index.css`의 CSS 변수로 정의한다. 테마는 `[data-theme='<id>']` 블록에서 변수만 바꾼다. 자세한 내용은 [화면 설계](ui.md)를 본다.
- `index.html`의 짧은 스크립트가 화면을 그리기 전에 저장된 테마를 `<html data-theme>`에 적용한다. 밝은 테마에서 어두운 화면이 잠깐 보이는 것을 막는다.
- Pretendard는 `pretendard` 패키지의 가변 글꼴 부분 집합 CSS를 불러온다. 쓰인 글자 범위만 내려받고, 빌드 결과에 포함되어 오프라인에서도 보인다.
