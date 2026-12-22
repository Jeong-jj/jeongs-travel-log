# Jeong's Travel Log

React 19 + TypeScript + Vite로 만든 모바일 우선 여행 기록 서비스입니다. 서버 없이 여행별 JSON을 읽으며, 후쿠오카 2026 기록을 첫 데이터로 제공합니다.

프로젝트의 배경, 제품 원칙, 완료 범위와 비목표는 [프로젝트 컨텍스트](PROJECT_CONTEXT.md)에 정리되어 있습니다. 새로운 작업자나 세션은 이 문서를 먼저 읽는 것을 권장합니다.

## 실행

```bash
pnpm install
pnpm dev
```

`main` 브랜치에 푸시하면 GitHub Actions가 빌드 후 GitHub Pages에 배포합니다.

## 데이터 구조

```text
public/data/
├── trips.json                  # 여행 목록과 기본 여행
├── checklist.json              # 모든 여행이 함께 쓰는 여행 전 체크리스트
└── trips/
    └── fukuoka-2026.json       # 여행 한 건의 전체 데이터
```

`src/types/trip.ts`는 앱에서 사용하는 타입, `schemas/`는 빌드 시 검사하는 JSON Schema입니다. 상세 설계와 확장 규칙은 [데이터 모델 문서](docs/design/data-model.md)를 참고합니다.

## 새 여행 추가

```bash
pnpm new:trip            # 질문에 답하면 여행 JSON을 만들고 trips.json에 등록
pnpm new:trip --dry-run  # 만들어질 JSON만 확인
```

1. 목적지, 나라 코드, 날짜, 인원, 만들 섹션 등을 답합니다. 괄호 안 값은 Enter로 받아들이는 기본값입니다.
2. 미리보기를 확인하면 `public/data/trips/<trip-id>.json`이 만들어지고 `trips.json`에 등록됩니다. 사이트에서 먼저 보일 기본 여행으로 바꿀지도 이때 정합니다.
3. 마지막에 `pnpm validate:data`가 실행되며, 실패하면 만든 파일을 지우고 `trips.json`을 되돌립니다.
4. 만들어진 파일은 날짜별 일정과 빈 섹션만 있는 뼈대입니다. 내용을 채운 뒤 `pnpm build`로 확인합니다. 내용이 빈 탭과 날짜에는 안내 문구가 표시됩니다.

여행이 두 개 이상 등록되면 화면 상단에 여행 선택기가 자동으로 나타납니다. `#/trip/<trip-id>` 주소로 특정 기록을 바로 열 수도 있습니다.

일정은 이벤트 본문(`timeLabel`, `description`)에 원래 계획을, `record`에 실제 방문 결과를 기록합니다. 화면에는 둘 다 표시됩니다. 장소·출처·비용은 안정적인 ID로 연결하므로 화면 구성이 바뀌어도 기록을 재사용할 수 있습니다.

## 품질 검사

```bash
pnpm validate:data
pnpm lint:app
pnpm test:scripts
pnpm build
```

런타임 여행 JSON은 온라인에서 최신 파일을 먼저 가져오고, 연결에 실패하면 PWA 캐시를 사용합니다.

## 모바일 앱 설치

- iPhone Safari: 공유 → 홈 화면에 추가
- Android Chrome: 메뉴 → 앱 설치 또는 홈 화면에 추가
- 설치 후 독립 실행 화면과 마지막으로 열어 본 화면의 오프라인 표시 지원

## 색상 테마

상단 팔레트 버튼에서 노을(기본), 바다, 종이(밝은 아이보리), 화이트를 고를 수 있습니다. 선택은 기기의 브라우저에 저장됩니다. 테마를 추가할 때는 `src/config/themes.ts`, `src/index.css`의 `[data-theme]` 블록, `index.html`의 초기 스크립트를 함께 수정합니다.

## 반응형 기준

- iPhone / Galaxy 375~430px 우선
- 메인 탭과 날짜 탭 가로 스와이프
- 일정 시간+내용 2열 유지
- 쇼핑·예산 표 모바일 카드 변환
- 44px 이상 터치 영역과 iOS safe-area 지원
- 데스크톱에서는 1080px 고밀도 레이아웃 유지
