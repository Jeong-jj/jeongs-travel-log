// 새 여행 JSON 뼈대를 만들고 trips.json에 등록한다.
// 사용법: pnpm new:trip [--dry-run]
import { spawnSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import { readFile, rm, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { createInterface } from 'node:readline';
import { fileURLToPath } from 'node:url';
import { parseArgs } from 'node:util';
import {
  ID_PATTERN,
  SECTION_PRESETS,
  TIMEZONE_BY_COUNTRY,
  buildIndexEntry,
  buildTrip,
  formatDuration,
  inferStatus,
  isValidDate,
  isValidTimezone,
  listDates,
  todayIn,
} from './lib/trip-skeleton.mjs';

const projectRoot = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  '..',
);
const dataRoot = path.join(projectRoot, 'public', 'data');
const indexPath = path.join(dataRoot, 'trips.json');

const STATUS_LABELS = {
  planning: '준비 중',
  upcoming: '출발 예정',
  ongoing: '여행 중',
  completed: '완료',
};

const { values: options } = parseArgs({
  options: {
    'dry-run': { type: 'boolean', default: false },
    help: { type: 'boolean', short: 'h', default: false },
  },
});

if (options.help) {
  console.log(`새 여행 기록의 뼈대를 만듭니다.

  pnpm new:trip            질문에 답하면 파일을 만들고 trips.json에 등록
  pnpm new:trip --dry-run  만들어질 JSON만 보여주고 아무것도 쓰지 않음`);
  process.exit(0);
}

// 파이프 입력에서도 줄을 잃지 않도록 입력을 대기열로 받는다.
const lines = [];
const waiting = [];
let inputClosed = false;
const rl = createInterface({ input: process.stdin, terminal: false });
rl.on('line', (line) => {
  const next = waiting.shift();
  if (next) next.resolve(line);
  else lines.push(line);
});
rl.on('close', () => {
  inputClosed = true;
  for (const next of waiting.splice(0))
    next.reject(new Error('입력이 끝났습니다.'));
});

const readLine = () => {
  if (lines.length > 0) return Promise.resolve(lines.shift());
  if (inputClosed) return Promise.reject(new Error('입력이 끝났습니다.'));
  return new Promise((resolve, reject) => waiting.push({ resolve, reject }));
};

/**
 * 한 항목을 묻는다. validate가 문자열을 돌려주면 그 이유를 보여주고 다시 묻는다.
 */
async function ask(label, { defaultValue = '', validate, hint } = {}) {
  for (;;) {
    const suffix = defaultValue ? ` (${defaultValue})` : '';
    process.stdout.write(`${label}${suffix}${hint ? ` — ${hint}` : ''}: `);
    const raw = (await readLine()).trim();
    if (!process.stdin.isTTY) process.stdout.write(`${raw}\n`);
    const value = raw || defaultValue;
    const problem = validate?.(value);
    if (!problem) return value;
    console.log(`  ! ${problem}`);
  }
}

const required = (value) => (value ? undefined : '값을 입력하세요.');

async function askYesNo(label, defaultYes) {
  const answer = await ask(label, {
    defaultValue: defaultYes ? 'Y' : 'n',
    validate: (value) =>
      /^(y|yes|n|no)$/i.test(value) ? undefined : 'y 또는 n으로 답하세요.',
  });
  return /^y/i.test(answer);
}

async function collectInput(index) {
  const existingIds = new Set(index.trips.map((trip) => trip.id));

  const destination = await ask('목적지 (한글)', { validate: required });
  const destinationEn = (
    await ask('영문 표기', {
      hint: '예: OSAKA',
      validate: (value) =>
        /^[A-Za-z][A-Za-z0-9 .'-]*$/.test(value)
          ? undefined
          : "영문, 숫자, 공백, . ' - 만 쓸 수 있습니다.",
    })
  ).toUpperCase();
  const country = (
    await ask('나라 코드', {
      hint: 'ISO 3166-1 두 글자, 예: JP',
      validate: (value) =>
        /^[A-Za-z]{2}$/.test(value) ? undefined : '두 글자로 입력하세요.',
    })
  ).toUpperCase();

  const startDate = await ask('출발일', {
    hint: 'YYYY-MM-DD',
    validate: (value) =>
      isValidDate(value) ? undefined : '날짜 형식이 올바르지 않습니다.',
  });
  const endDate = await ask('도착일', {
    defaultValue: startDate,
    hint: 'YYYY-MM-DD',
    validate: (value) => {
      if (!isValidDate(value)) return '날짜 형식이 올바르지 않습니다.';
      if (value < startDate) return '출발일보다 빠를 수 없습니다.';
      return undefined;
    },
  });
  const dayCount = listDates(startDate, endDate).length;

  const slug = destinationEn
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
  const id = await ask('여행 ID', {
    defaultValue: `${slug}-${startDate.slice(0, 4)}`,
    hint: '소문자, 숫자, 하이픈',
    validate: (value) => {
      if (!ID_PATTERN.test(value))
        return '소문자, 숫자, 하이픈만 쓸 수 있습니다.';
      if (existingIds.has(value)) return '이미 등록된 ID입니다.';
      if (existsSync(path.join(dataRoot, 'trips', `${value}.json`))) {
        return '같은 이름의 파일이 이미 있습니다.';
      }
      return undefined;
    },
  });

  const timezone = await ask('시간대', {
    defaultValue: TIMEZONE_BY_COUNTRY[country] ?? '',
    hint: 'IANA 이름, 예: Asia/Tokyo',
    validate: (value) =>
      isValidTimezone(value) ? undefined : '알 수 없는 시간대입니다.',
  });
  const travelers = Number(
    await ask('인원', {
      defaultValue: '2',
      validate: (value) =>
        /^[1-9]\d*$/.test(value) ? undefined : '1 이상의 정수로 입력하세요.',
    }),
  );
  const status = await ask('상태', {
    defaultValue: inferStatus(startDate, endDate, todayIn(timezone)),
    hint: Object.entries(STATUS_LABELS)
      .map(([key, label]) => `${key} ${label}`)
      .join(', '),
    validate: (value) =>
      value in STATUS_LABELS ? undefined : '목록에 있는 상태로 입력하세요.',
  });

  const title = await ask('제목', {
    defaultValue: `${destination} ${formatDuration(dayCount)}`,
    validate: required,
  });
  const subtitle = await ask('부제', { hint: '비워도 됨' });
  const tags = [
    ...new Set(
      (await ask('태그', { defaultValue: destination, hint: '쉼표로 구분' }))
        .split(',')
        .map((tag) => tag.trim())
        .filter(Boolean),
    ),
  ];
  const sealText = await ask('도장 글자', { hint: '비우면 도장 없음' });

  console.log('\n만들 섹션 (내용은 비어 있는 상태로 만들어집니다)');
  SECTION_PRESETS.forEach((preset, index) => {
    console.log(`  ${index + 1}. ${preset.label}`);
  });
  const defaultSections = SECTION_PRESETS.flatMap((preset, index) =>
    preset.selected ? [index + 1] : [],
  ).join(',');
  const sectionAnswer = await ask('번호', {
    defaultValue: defaultSections,
    hint: '쉼표로 구분, 0이면 없음',
    validate: (value) =>
      value === '0' ||
      value.split(',').every((part) => {
        const number = Number(part.trim());
        return (
          Number.isInteger(number) &&
          number >= 1 &&
          number <= SECTION_PRESETS.length
        );
      })
        ? undefined
        : `0 또는 1~${SECTION_PRESETS.length} 사이 번호로 입력하세요.`,
  });
  const sectionIds =
    sectionAnswer === '0'
      ? []
      : [
          ...new Set(
            sectionAnswer.split(',').map((part) => Number(part.trim())),
          ),
        ]
          .sort((a, b) => a - b)
          .map((number) => SECTION_PRESETS[number - 1].id);

  const makeDefault = await askYesNo(
    `사이트를 열면 이 여행이 먼저 보이게 할까요? (지금 기본: ${index.defaultTripId})`,
    true,
  );

  return {
    trip: {
      id,
      title,
      subtitle,
      destination,
      destinationEn,
      country,
      timezone,
      startDate,
      endDate,
      travelers,
      status,
      tags,
      sealText,
      sectionIds,
    },
    makeDefault,
  };
}

const formatFiles = (files) => {
  const result = spawnSync(
    path.join(projectRoot, 'node_modules', '.bin', 'oxfmt'),
    files,
    { cwd: projectRoot, encoding: 'utf8' },
  );
  if (result.status !== 0) {
    console.warn('  ! 포맷터를 실행하지 못해 JSON 들여쓰기만 적용했습니다.');
  }
};

async function main() {
  const indexText = await readFile(indexPath, 'utf8');
  const index = JSON.parse(indexText);

  const { trip: input, makeDefault } = await collectInput(index);
  const trip = buildTrip(input);
  const entry = buildIndexEntry(trip);
  const tripPath = path.join(dataRoot, entry.dataPath);
  const relative = (file) => path.relative(projectRoot, file);

  console.log(`
미리보기
  파일     ${relative(tripPath)}
  제목     ${trip.meta.title} (${STATUS_LABELS[trip.meta.status]})
  기간     ${trip.meta.startDate} ~ ${trip.meta.endDate}, ${trip.itinerary.length}일
  섹션     ${trip.sections.map((section) => section.navLabel).join(', ') || '없음'}
  기본여행 ${makeDefault ? `${index.defaultTripId} → ${trip.id}` : `${index.defaultTripId} 유지`}`);

  if (options['dry-run']) {
    console.log(
      `\n${JSON.stringify(trip, null, 2)}\n\n--dry-run: 파일을 만들지 않았습니다.`,
    );
    return;
  }
  if (!(await askYesNo('\n이대로 만들까요?', true))) {
    console.log('취소했습니다. 아무것도 바뀌지 않았습니다.');
    return;
  }

  const nextIndex = {
    ...index,
    defaultTripId: makeDefault ? trip.id : index.defaultTripId,
    trips: [...index.trips, entry],
  };
  await writeFile(tripPath, `${JSON.stringify(trip, null, 2)}\n`, {
    flag: 'wx',
  });
  await writeFile(indexPath, `${JSON.stringify(nextIndex, null, 2)}\n`);
  formatFiles([tripPath, indexPath]);

  console.log('\n데이터 검증');
  const validation = spawnSync(
    process.execPath,
    [path.join(projectRoot, 'scripts', 'validate-trips.mjs')],
    { cwd: projectRoot, stdio: 'inherit' },
  );
  if (validation.status !== 0) {
    await rm(tripPath, { force: true });
    await writeFile(indexPath, indexText);
    console.error(
      '\n검증에 실패해 만든 파일을 지우고 trips.json을 되돌렸습니다.',
    );
    process.exitCode = 1;
    return;
  }

  console.log(`
완료
  - ${relative(tripPath)}에 일정과 섹션 내용을 채우세요.
  - pnpm dev 실행 후 #/trip/${trip.id} 에서 확인할 수 있습니다.`);
}

try {
  await main();
} catch (error) {
  console.error(
    `\n중단했습니다: ${error instanceof Error ? error.message : error}`,
  );
  process.exitCode = 1;
} finally {
  rl.close();
}
