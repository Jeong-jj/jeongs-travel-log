// 새 여행 JSON 뼈대를 만드는 순수 함수 모음. 파일 입출력은 new-trip.mjs가 맡는다.

export const ID_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;
const WEEKDAYS = ['일', '월', '화', '수', '목', '금', '토'];
const DAY_MS = 24 * 60 * 60 * 1000;

// 질문 단계에서 기본값으로 제안하는 나라별 시간대. 없는 나라는 직접 입력한다.
export const TIMEZONE_BY_COUNTRY = {
  KR: 'Asia/Seoul',
  JP: 'Asia/Tokyo',
  TW: 'Asia/Taipei',
  HK: 'Asia/Hong_Kong',
  CN: 'Asia/Shanghai',
  TH: 'Asia/Bangkok',
  VN: 'Asia/Ho_Chi_Minh',
  SG: 'Asia/Singapore',
  PH: 'Asia/Manila',
  GB: 'Europe/London',
  FR: 'Europe/Paris',
  DE: 'Europe/Berlin',
  IT: 'Europe/Rome',
  ES: 'Europe/Madrid',
};

export const SECTION_PRESETS = [
  {
    id: 'sights',
    label: '관광',
    selected: true,
    build: () => ({
      id: 'sights',
      type: 'cards',
      navLabel: '관광',
      eyebrow: 'PLACES',
      title: '관광 포인트',
      items: [],
    }),
  },
  {
    id: 'transport',
    label: '교통',
    selected: true,
    build: () => ({
      id: 'transport',
      type: 'cards',
      navLabel: '교통',
      eyebrow: 'TRANSIT',
      title: '교통 상세',
      items: [],
    }),
  },
  {
    id: 'food',
    label: '먹거리',
    selected: true,
    build: () => ({
      id: 'food',
      type: 'grouped-directory',
      navLabel: '먹거리',
      eyebrow: 'FOOD',
      title: '지역별 먹거리 후보',
      regions: [],
    }),
  },
  {
    id: 'shopping',
    label: '쇼핑',
    selected: true,
    build: () => ({
      id: 'shopping',
      type: 'shopping',
      navLabel: '쇼핑',
      eyebrow: 'SHOPPING',
      title: '쇼핑 정보',
      shoppingList: [],
    }),
  },
  {
    id: 'budget',
    label: '예산',
    selected: true,
    build: () => ({
      id: 'budget',
      type: 'expense-table',
      navLabel: '예산',
      eyebrow: 'BUDGET',
      title: '확정·예상 비용',
      items: [],
    }),
  },
  {
    id: 'places',
    label: '장소',
    selected: false,
    build: () => ({
      id: 'places',
      type: 'map',
      navLabel: '장소',
      eyebrow: 'PLACES',
      title: '저장한 장소',
      placeIds: [],
    }),
  },
  {
    id: 'reference',
    label: '참고',
    selected: false,
    build: () => ({
      id: 'reference',
      type: 'reference',
      navLabel: '참고',
      eyebrow: 'REFERENCE',
      title: '참고 정보',
      groups: [],
    }),
  },
];

const parseDate = (value) => {
  if (!DATE_PATTERN.test(value)) return null;
  const time = Date.parse(`${value}T00:00:00Z`);
  if (Number.isNaN(time)) return null;
  // 2026-02-30처럼 넘어가는 날짜를 막는다.
  return new Date(time).toISOString().slice(0, 10) === value ? time : null;
};

export const isValidDate = (value) => parseDate(value) !== null;

export const isValidTimezone = (value) => {
  try {
    new Intl.DateTimeFormat('en-US', { timeZone: value });
    return true;
  } catch {
    return false;
  }
};

/** 출발일부터 도착일까지의 날짜 목록 (둘 다 포함) */
export const listDates = (startDate, endDate) => {
  const start = parseDate(startDate);
  const end = parseDate(endDate);
  if (start === null || end === null)
    throw new Error('날짜 형식이 올바르지 않습니다.');
  if (end < start) throw new Error('도착일이 출발일보다 빠릅니다.');
  const dates = [];
  for (let time = start; time <= end; time += DAY_MS) {
    dates.push(new Date(time).toISOString().slice(0, 10));
  }
  return dates;
};

/** 2026-09-18 → "9/18 금" */
export const formatDateLabel = (date) => {
  const day = new Date(parseDate(date));
  return `${day.getUTCMonth() + 1}/${day.getUTCDate()} ${WEEKDAYS[day.getUTCDay()]}`;
};

/** 박/일 표기. 당일치기는 "당일치기" */
export const formatDuration = (dayCount) =>
  dayCount === 1 ? '당일치기' : `${dayCount - 1}박 ${dayCount}일`;

/** today는 여행지 시간대 기준 YYYY-MM-DD */
export const inferStatus = (startDate, endDate, today) => {
  if (today > endDate) return 'completed';
  if (today >= startDate) return 'ongoing';
  return 'planning';
};

export const todayIn = (timezone, now = new Date()) =>
  new Intl.DateTimeFormat('en-CA', {
    timeZone: timezone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(now);

export function buildTrip(input) {
  const dates = listDates(input.startDate, input.endDate);
  const duration = formatDuration(dates.length);
  const presets = new Map(SECTION_PRESETS.map((preset) => [preset.id, preset]));

  const trip = {
    schemaVersion: 1,
    id: input.id,
    meta: {
      title: input.title,
      subtitle: input.subtitle,
      destination: input.destination,
      country: input.country,
      startDate: input.startDate,
      endDate: input.endDate,
      timezone: input.timezone,
      locale: 'ko-KR',
      travelers: input.travelers,
      status: input.status,
      tags: input.tags,
    },
    hero: {
      eyebrow: `${input.destinationEn} TRIP PLANNER`,
      headline: [input.destination, duration],
      ...(input.sealText && {
        seal: { primary: input.sealText, secondary: input.destinationEn },
      }),
      facts: [],
    },
    itinerary: dates.map((date, index) => ({
      id: `day-${index + 1}`,
      date,
      dateLabel: formatDateLabel(date),
      title: `DAY ${index + 1}`,
      events: [],
    })),
    sections: input.sectionIds.map((id) => {
      const preset = presets.get(id);
      if (!preset) throw new Error(`알 수 없는 섹션입니다: ${id}`);
      return preset.build();
    }),
  };
  return trip;
}

export const buildIndexEntry = (trip) => ({
  id: trip.id,
  title: trip.meta.title,
  ...(trip.meta.subtitle && { subtitle: trip.meta.subtitle }),
  startDate: trip.meta.startDate,
  endDate: trip.meta.endDate,
  status: trip.meta.status,
  tags: trip.meta.tags,
  dataPath: `trips/${trip.id}.json`,
});
