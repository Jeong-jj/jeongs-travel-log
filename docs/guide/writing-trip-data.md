# 여행 데이터 작성법

`public/data/trips/<trip-id>.json`을 채우는 방법이다. 필드의 정확한 형식은 [데이터 모델](../design/data-model.md)과 `schemas/trip.schema.json`이 기준이며, 이 문서는 무엇을 어디에 쓰는지를 예시로 설명한다.

## 공통 규칙

- **ID**: 소문자, 숫자, 하이픈만 쓴다 (`day-1-event-2`, `baekdu-north`). 한 번 정한 ID는 바꾸지 않는다. 체크 상태와 참조가 ID로 연결되기 때문이다. 한 여행 파일 안에서는 종류가 달라도 ID가 겹치면 안 된다 (예: 섹션 `places`와 장소 `places`).
- **확실성**: 예약·결제·공식 안내로 확인한 것만 확정으로 쓴다. 추정은 "예상", "약", 확인이 필요한 것은 "확인 필요"를 문장에 남긴다. 참고 섹션은 `certainty` 필드로 표시한다.
- **범위 표기**: 물결표 앞뒤에 공백을 넣는다. 예: `1 ~ 2개`, `40 ~ 65위안`
- **링크**: 직접 열어 확인한 링크만 넣는다. 위치가 확실하지 않은 지도 링크는 넣지 않는다.
- **금액**: 계산에 쓰는 금액은 `{ "amount": 숫자, "currency": "ISO 통화 코드" }`, 화면 문구는 `display` 또는 `displayAmount`에 쓴다.
- **HTML 금지**: 문자열에 HTML 태그나 CSS를 넣지 않는다.
- 저장 후 `pnpm validate:data`로 형식과 참조를 확인한다.

## 메타데이터 `meta`

명령어가 채운다. 직접 바꿀 일이 많은 것은 `status`, `subtitle`, `tags`다. `status`를 바꾸면 `trips.json`의 같은 여행 항목도 함께 바꾼다.

## 첫 화면 `hero`

```json
"hero": {
  "eyebrow": "YANJI TRIP PLANNER",
  "headline": ["연길", "3박 4일"],
  "seal": { "primary": "延吉", "secondary": "YANJI" },
  "facts": [
    { "id": "arrival", "icon": "arrival", "label": "12/23 14:30 도착" },
    { "id": "departure", "icon": "departure", "label": "12/26 18:30 출발" },
    { "id": "budget", "icon": "budget", "label": "예상 ₩850,000" }
  ],
  "accommodation": {
    "name": "숙소 이름",
    "detail": "3박 · 1인",
    "address": "주소",
    "checkIn": "12/23 15:00",
    "checkOut": "12/26 12:00",
    "amount": { "amount": 150000, "currency": "KRW", "display": "₩150,000" },
    "mapUrl": "https://..."
  }
}
```

- `headline`은 휴대폰에서 줄마다 끊어 보인다.
- `seal.style`(`hanko`, `postmark`, `passport`)을 적으면 나라 기본 도장 대신 쓴다.
- `facts.icon`은 `arrival`, `departure`, `budget`, `custom` 중 하나다.
- `savedMap`은 구글 지도 저장 목록처럼 여행 전체를 한 번에 보는 지도 링크가 있을 때만 쓴다.

## 일정 `itinerary`

```json
{
  "id": "day-1",
  "date": "2026-12-23",
  "dateLabel": "12/23 수",
  "title": "DAY 1 · 도착 / 시내",
  "state": "도착 + 야간 산책",
  "events": [
    {
      "id": "day-1-event-1",
      "timeLabel": "13:05",
      "title": "인천 T2 출발",
      "description": "대한항공 KE117 · 기내 10kg · 위탁 23kg"
    }
  ]
}
```

- `title`은 `DAY N · 지역` 형식을 권장한다. `state`는 제목 오른쪽 배지로 보이는 그날의 성격이다.
- `timeLabel`은 자유 문구다: `13:05`, `09:30 ~ 09:45`, `오전`, `저녁`
- 확정되지 않은 일정은 설명에 "미확정"을 적고, 대안은 같은 날 다른 항목이나 교통·관광 섹션에 둔다.
- 항목에 `links`, 장소 연결 `placeId`, 출처 연결 `sourceIds`를 붙일 수 있다.

### 실제 기록 `record`

여행 중이나 후에 실제 결과를 더한다. 원래 계획(`timeLabel`, `description`)은 고치지 않는다.

```json
"record": {
  "status": "changed",
  "actualTimeLabel": "14:10",
  "rating": 4,
  "note": "눈 때문에 버스가 늦어 순서를 바꿈"
}
```

`status`: `planned` 방문 예정, `visited` 방문 완료, `skipped` 건너뜀, `changed` 계획 변경, `cancelled` 취소

## 섹션 `sections`

탭 하나가 섹션 하나다. 배열 순서가 탭 순서이고, `visible: false`면 탭을 숨긴다. `itinerary`, `checklist`는 고정 탭 ID라 쓸 수 없다.

| 담을 내용 | 타입 | 핵심 필드 |
| --- | --- | --- |
| 관광지, 교통편, 음식 후보처럼 제목 + 설명 | `cards` | `items[]`: `title`, `description`, `links` |
| 지역·분류로 묶은 가게 목록 (지도 링크 필수) | `grouped-directory` | `regions[].groups[].places[]`: `name`, `href`, `note` |
| 살 것과 할인 정보 | `shopping` | `shoppingList[]`, `benefits[]` |
| 예산과 지출 | `expense-table` | `summary[]`, `items[]` |
| 장소 목록 | `map` | `placeIds[]` → 최상위 `places[]` |
| 결제, 통신, 규정, 현지어 같은 참고 정보 | `reference` | `groups[].items[]` |

### 카드 `cards`

```json
{
  "id": "sights", "type": "cards", "navLabel": "관광",
  "eyebrow": "PLACES", "title": "관광 포인트",
  "items": [
    { "id": "baekdu-north", "title": "백두산 북파", "description": "천지 · 장백폭포 · 소천지. 천지 정상은 기상에 따라 폐쇄될 수 있음" }
  ]
}
```

가게마다 지도 링크가 아직 없으면 `grouped-directory` 대신 `cards`로 쓴다. `grouped-directory`는 모든 가게에 `href`가 있어야 한다.

### 예산 `expense-table`

```json
{
  "id": "budget", "type": "expense-table", "navLabel": "예산",
  "eyebrow": "BUDGET", "title": "확정·예상 비용",
  "summary": [{ "id": "total", "label": "총 예상", "value": "₩851,955" }],
  "items": [
    { "id": "flight", "category": "항공권 (결제 완료)", "description": "KE117 + 7C8904", "displayAmount": "₩269,555" }
  ]
}
```

- `category`나 `description`에 결제 완료 / 예약 접수 / 예상을 적는다.
- 숙박, 항공, 현지 경비, 개인 쇼핑을 한 항목에 섞지 않는다.

### 장소 `map`과 `places`

```json
"places": [
  { "id": "yanbian-museum", "name": "연변박물관", "region": "연길 시내", "description": "여권 지참", "mapUrl": "https://..." }
]
```

섹션의 `placeIds`에 보여줄 장소 ID를 순서대로 적는다. 일정·카드의 `placeId`도 같은 장소를 가리킬 수 있다.

### 참고 `reference`

```json
{
  "id": "reference", "type": "reference", "navLabel": "참고",
  "eyebrow": "REFERENCE", "title": "참고 정보",
  "groups": [
    {
      "id": "payment", "label": "결제",
      "items": [
        {
          "id": "wechat-pay", "title": "위챗페이 카드 등록", "certainty": "unverified",
          "steps": ["나(Me) → 서비스", "지갑 → 은행 카드", "카드 추가"],
          "caution": "개인 송금 QR은 실패할 수 있음"
        },
        {
          "id": "solo-order", "title": "혼밥 주문",
          "phrases": [{ "text": "我一个人吃饭。", "lang": "zh-CN", "meaning": "혼자 먹어요." }]
        }
      ]
    }
  ]
}
```

항목마다 `summary`, `points`, `steps`, `facts`, `phrases`, `caution`, `links` 중 하나 이상이 있어야 한다. 형식별 화면은 [데이터 모델의 참고 섹션](../design/data-model.md#참고-섹션)을 본다.

## 이 여행 전용 체크 항목 `checklistItems`

```json
"checklistItems": [
  { "id": "baekdu-voucher", "label": "백두산 투어 확정 바우처" }
]
```

- 공통 체크리스트(`public/data/checklist.json`)에 이미 있는 항목은 넣지 않는다. ID가 겹치면 검사에서 실패한다.
- 체크 상태는 기기에 저장되므로, 이미 끝낸 항목도 데이터에서 체크된 상태로 만들 수는 없다.

## 출처 `sources`

```json
"sources": [
  { "id": "jejuair-battery", "title": "제주항공 운송 제한 품목", "url": "https://...", "publisher": "제주항공", "sourceType": "official", "accessedAt": "2026-12-22" }
]
```

- `sourceType`: `official` 공식, `article` 기사, `blog` 블로그, `map` 지도, `personal` 개인 기록
- 일정, 카드, 참고 항목, 할인 정보에서 `sourceIds`로 연결한다. 없는 출처를 가리키면 검사에서 실패한다.
- 규정과 가격은 출발 전에 다시 열어 보고 `accessedAt`을 고친다.
