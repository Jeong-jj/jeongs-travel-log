# Jeong's Travel Log

React 19 + TypeScript + Vite로 만든 모바일 우선 여행 기록 서비스입니다. 서버 없이 여행별 JSON을 읽으며, 여행 전에는 계획표, 여행 중에는 휴대폰 가이드, 여행 후에는 기록 보관소로 씁니다.

프로젝트의 배경, 제품 원칙, 비목표는 [프로젝트 컨텍스트](PROJECT_CONTEXT.md)에, 나머지 문서는 [문서 안내](docs/README.md)에 정리되어 있습니다.

## 실행

```bash
pnpm install
pnpm dev
```

`main` 브랜치에 병합하면 GitHub Actions가 검사와 빌드를 거쳐 GitHub Pages에 배포합니다.

## 데이터 구조

```text
public/data/
├── trips.json                  # 여행 목록과 기본 여행
├── checklist.json              # 모든 여행이 함께 쓰는 여행 전 체크리스트
└── trips/
    └── <trip-id>.json          # 여행 한 건의 전체 데이터
```

`src/types/trip.ts`는 앱에서 사용하는 타입, `schemas/`는 빌드 시 검사하는 JSON Schema입니다. 형식과 확장 규칙은 [데이터 모델](docs/design/data-model.md)을 봅니다.

## 새 여행 추가

```bash
pnpm new:trip            # 질문에 답하면 여행 JSON을 만들고 trips.json에 등록
pnpm new:trip --dry-run  # 만들어질 JSON만 확인
```

질문 목록, 내용 채우는 순서, PR과 여행 후 기록까지는 [새 여행 등록 가이드](docs/guide/adding-a-trip.md), 각 데이터 작성법은 [여행 데이터 작성법](docs/guide/writing-trip-data.md)을 봅니다.

## 품질 검사

```bash
pnpm validate:data   # 스키마와 참조 검사
pnpm lint:app        # 코드 검사
pnpm test:scripts    # 스크립트 테스트
pnpm build           # 데이터 검사 + 타입 검사 + 빌드
```

## 사용법

홈 화면 설치, 오프라인, 탭 구성, 체크리스트, 색상 테마는 [사이트 사용법](docs/guide/using-the-site.md)에 있습니다. 화면 규칙(반응형 기준, 색 변수, 테마 추가 방법)은 [화면 설계](docs/design/ui.md)를 봅니다.
