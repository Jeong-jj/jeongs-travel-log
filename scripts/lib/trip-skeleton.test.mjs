import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import Ajv2020 from 'ajv/dist/2020.js';
import {
  SECTION_PRESETS,
  buildIndexEntry,
  buildTrip,
  formatDateLabel,
  formatDuration,
  inferStatus,
  isValidDate,
  isValidTimezone,
  listDates,
  todayIn,
} from './trip-skeleton.mjs';

const input = {
  id: 'osaka-2027',
  title: '오사카 3박 4일',
  subtitle: '',
  destination: '오사카',
  destinationEn: 'OSAKA',
  country: 'JP',
  timezone: 'Asia/Tokyo',
  startDate: '2027-03-30',
  endDate: '2027-04-02',
  travelers: 2,
  status: 'planning',
  tags: ['오사카'],
  sealText: '',
  sectionIds: ['sights', 'budget'],
};

test('날짜 목록은 월을 넘어가도 양 끝을 포함한다', () => {
  assert.deepEqual(listDates('2027-03-30', '2027-04-02'), [
    '2027-03-30',
    '2027-03-31',
    '2027-04-01',
    '2027-04-02',
  ]);
  assert.deepEqual(listDates('2027-01-05', '2027-01-05'), ['2027-01-05']);
});

test('잘못된 날짜와 순서를 거부한다', () => {
  assert.equal(isValidDate('2027-02-29'), false);
  assert.equal(isValidDate('2028-02-29'), true);
  assert.equal(isValidDate('2027-1-05'), false);
  assert.throws(() => listDates('2027-04-02', '2027-03-30'), /빠릅니다/);
});

test('날짜 라벨은 기존 후쿠오카 형식과 같다', () => {
  assert.equal(formatDateLabel('2026-09-18'), '9/18 금');
  assert.equal(formatDateLabel('2026-09-22'), '9/22 화');
});

test('박/일 표기', () => {
  assert.equal(formatDuration(1), '당일치기');
  assert.equal(formatDuration(5), '4박 5일');
});

test('상태는 여행지 날짜 기준으로 정한다', () => {
  assert.equal(
    inferStatus('2027-03-30', '2027-04-02', '2027-03-29'),
    'planning',
  );
  assert.equal(
    inferStatus('2027-03-30', '2027-04-02', '2027-03-30'),
    'ongoing',
  );
  assert.equal(
    inferStatus('2027-03-30', '2027-04-02', '2027-04-03'),
    'completed',
  );
  // 서울이 이미 다음 날이어도 런던은 아직 전날이다.
  const now = new Date('2026-12-22T01:00:00Z');
  assert.equal(todayIn('Asia/Seoul', now), '2026-12-22');
  assert.equal(todayIn('Europe/London', now), '2026-12-22');
  assert.equal(todayIn('America/Los_Angeles', now), '2026-12-21');
});

test('시간대 검사', () => {
  assert.equal(isValidTimezone('Asia/Tokyo'), true);
  assert.equal(isValidTimezone('Asia/Nowhere'), false);
});

test('뼈대는 날짜별 일정과 고른 섹션만 담는다', () => {
  const trip = buildTrip(input);
  assert.equal(trip.itinerary.length, 4);
  assert.deepEqual(trip.itinerary[0], {
    id: 'day-1',
    date: '2027-03-30',
    dateLabel: '3/30 화',
    title: 'DAY 1',
    events: [],
  });
  assert.deepEqual(
    trip.sections.map((section) => section.id),
    ['sights', 'budget'],
  );
  assert.deepEqual(trip.hero.headline, ['오사카', '3박 4일']);
  assert.equal('seal' in trip.hero, false);
  assert.deepEqual(buildTrip({ ...input, sealText: '大阪' }).hero.seal, {
    primary: '大阪',
    secondary: 'OSAKA',
  });
});

test('목록 항목은 여행 메타와 일치하고 빈 부제는 생략한다', () => {
  const entry = buildIndexEntry(buildTrip(input));
  assert.deepEqual(entry, {
    id: 'osaka-2027',
    title: '오사카 3박 4일',
    startDate: '2027-03-30',
    endDate: '2027-04-02',
    status: 'planning',
    tags: ['오사카'],
    dataPath: 'trips/osaka-2027.json',
  });
});

test('모든 섹션 프리셋으로 만든 뼈대가 스키마를 통과한다', () => {
  const schema = JSON.parse(
    readFileSync(new URL('../../schemas/trip.schema.json', import.meta.url)),
  );
  const validate = new Ajv2020({ allErrors: true, strict: true }).compile(
    schema,
  );
  const trip = buildTrip({
    ...input,
    sectionIds: SECTION_PRESETS.map((preset) => preset.id),
  });
  assert.equal(trip.sections.length, SECTION_PRESETS.length);
  assert.equal(validate(trip), true, JSON.stringify(validate.errors));
});
