# Trip data model v1

여행 데이터는 화면 구현과 분리한다. 앱은 `public/data/trips.json`에서 여행 목록을 읽고, 선택한 여행의 `dataPath`에 있는 JSON을 불러와 렌더링한다.

제품 목적과 운영 경계는 [`PROJECT_CONTEXT.md`](../../PROJECT_CONTEXT.md)를 먼저 참고한다.

## 설계 원칙

- `schemaVersion`으로 데이터 포맷의 변경을 추적한다.
- 모든 여행, 일정, 장소, 섹션, 비용, 출처에는 변경되지 않는 `id`를 사용한다.
- 날짜는 `YYYY-MM-DD`, 금액은 숫자와 ISO 4217 통화 코드를 분리한다.
- 일정 이벤트의 `timeLabel`과 `description`은 원래 계획이고 `record`는 실제 결과다. 여행 후에도 본문을 고치지 않고 `record`를 추가한다.
- 일정·장소·비용·출처는 도메인 데이터로 유지하고, 화면별 콘텐츠만 `sections` 블록으로 조합한다.
- 임의 HTML과 CSS는 JSON에 저장하지 않는다.

## 파일 구성

```text
public/data/
├── trips.json
├── checklist.json
└── trips/
    ├── fukuoka-2026.json
    └── another-trip.json
```

## 섹션 타입

| 타입 | 용도 | 화면 |
| --- | --- | --- |
| `cards` | 관광, 교통처럼 설명과 링크가 있는 항목 | 구현 |
| `grouped-directory` | 지역과 분류로 묶은 후보 목록 | 구현 |
| `shopping` | 구매 목록과 할인 정보 | 구현 |
| `expense-table` | 예산과 비용 | 구현 |
| `map` | `placeIds`로 고른 `places`. 지금은 리스트로 표시하고 `coordinates`는 이후 지도 표시에 쓴다 | 리스트만 구현 |
| `reference` | 결제 방법, 통신, 규정, 현지어 표현처럼 여행 중 찾아보는 참고 정보 | 구현 |
| `gallery` | 여행 사진. 사진 저장 규칙을 정한 뒤 `record.photoIds`와 연결한다 | 예정 |
| `journal` | 여행 후 날짜별 또는 전체 후기 | 예정 |

예정 타입은 제목과 설명만 표시되며 `data` 구조는 구현할 때 정한다. `itinerary`와 `checklist`는 고정 탭의 ID라 섹션 `id`로 쓸 수 없다.

## 참고 섹션

`reference` 섹션은 `groups`로 주제를 묶고, 각 항목은 아래 형식 중 필요한 것만 골라 쓴다. 항목마다 형식이 하나 이상 있어야 한다. 화면에는 표의 순서대로 보인다. 순서 목록과 표를 먼저 보여주고, 덧붙이는 메모(`points`)는 그 뒤에 둔다.

| 필드 | 형식 | 화면 |
| --- | --- | --- |
| `summary` | 문장 | 본문 |
| `steps` | 문장 배열 | 번호 목록 (앱 설정 경로처럼 순서가 있는 것) |
| `facts` | `{ label, value }` 배열 | 2열 표 (용량, 요금 같은 값) |
| `phrases` | `{ text, lang?, reading?, meaning }` 배열 | 현지어 원문, 발음, 뜻 |
| `points` | 문장 배열 | 점 목록 (덧붙이는 메모) |
| `caution` | 문장 | 강조된 주의 문구 |
| `links` | 링크 배열 | 외부 링크 |

- `certainty`로 정보의 확실성을 표시한다: `confirmed` 확정, `estimated` 예상, `unverified` 확인 필요. 조사만 하고 공식 확인을 못 한 정보는 `unverified`로 둔다.
- `sourceIds`, `placeId`는 다른 섹션과 같은 방식으로 검사한다.
- `phrases[].lang`에 `zh-CN`, `ja` 같은 언어 코드를 적으면 브라우저가 맞는 글꼴과 읽기 방식을 쓴다.

## 목적지 설정

- `meta.country`는 ISO 3166-1 alpha-2 코드다. 도장 모양의 기본값과 체크리스트의 해외 항목 표시를 결정한다.
- `hero.seal.style`(`hanko`, `postmark`, `passport`)을 적으면 나라 기본값보다 우선한다. 기본값은 `src/config/destinations.ts`에서 관리한다.
- 금액은 나라가 아니라 각 `Money.currency`에 맞춰 표시한다. `display`가 있으면 그 문구를 우선한다.
- `meta.locale`은 목적지가 아니라 화면에 쓰는 언어다.

## 체크리스트

- 공통 항목과 수하물 참고사항은 `checklist.json`에, 특정 여행에만 필요한 항목은 여행 JSON의 `checklistItems`에 둔다.
- `overseasOnly` 영역은 `meta.country`가 `KR`이면 숨긴다.
- 체크 상태는 `localStorage`의 `jeongs-travel-log:checklist:v1:<trip-id>`에 항목 ID로 저장한다. 항목 ID를 바꾸면 기존 체크가 풀린다.
- 수하물 규정은 바뀔 수 있으므로 여행 전에 `sources`를 다시 확인하고 `accessedAt`을 갱신한다.

## 확장 규칙

새 화면 표현이 필요하면 기존 필드를 변형하지 않고 새로운 섹션 `type`과 렌더러를 추가한다. 기존 데이터와 호환되지 않는 변경은 `schemaVersion`을 올리고 마이그레이션 함수를 제공한다.

서버가 추가되더라도 컴포넌트가 직접 데이터 출처를 알지 않도록 `TripRepository` 인터페이스를 거친다. 정적 JSON 저장소는 첫 번째 구현체이며, 이후 API 저장소로 교체할 수 있다.
