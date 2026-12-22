import { useState } from 'react';
import { ExternalLink } from 'lucide-react';
import { useTripData } from '../data/TripDataProvider';
import { useChecklistState } from '../hooks/useChecklistState';
import type { ChecklistGroup, ChecklistNotice, Source } from '../types/trip';
import { SectionHeading } from './SectionHeading';

const HOME_COUNTRY = 'KR';

function NoticeCard({
  notice,
  sources,
}: {
  notice: ChecklistNotice;
  sources: Source[];
}) {
  const cited = sources.filter((source) =>
    notice.sourceIds?.includes(source.id),
  );
  return (
    <article className="card">
      <h3>{notice.title}</h3>
      <ul className="checklist-notice">
        {notice.items.map((item) => (
          <li key={item.id}>
            <strong>{item.label}</strong>
            {item.description && <span>{item.description}</span>}
          </li>
        ))}
      </ul>
      <div className="card-links">
        {cited.map((source) => (
          <a
            className="card-link"
            href={source.url}
            target="_blank"
            rel="noreferrer"
            key={source.id}
          >
            {source.title}
            {source.accessedAt && ` · ${source.accessedAt} 확인`}{' '}
            <ExternalLink size={14} />
          </a>
        ))}
      </div>
    </article>
  );
}

export function ChecklistView() {
  const { checklist, trip } = useTripData();
  const { checked, toggle, reset, saveFailed } = useChecklistState(trip.id);
  const [confirmingReset, setConfirmingReset] = useState(false);

  if (!checklist) return <p>체크리스트를 불러오지 못했습니다.</p>;

  const groups: ChecklistGroup[] = checklist.groups.filter(
    (group) => !group.overseasOnly || trip.meta.country !== HOME_COUNTRY,
  );
  if (trip.checklistItems?.length) {
    groups.push({
      id: 'trip-only',
      label: '이번 여행',
      lists: [{ id: 'trip-only-items', items: trip.checklistItems }],
    });
  }

  const progress = (target: ChecklistGroup[]) => {
    const items = target.flatMap((group) =>
      group.lists.flatMap((list) => list.items),
    );
    const done = items.filter((item) => checked.has(item.id)).length;
    return `${done} / ${items.length}`;
  };

  return (
    <>
      <SectionHeading
        eyebrow="CHECKLIST"
        title="여행 전 체크리스트"
        note={progress(groups)}
      />
      <div className="checklist-toolbar">
        <p>
          {saveFailed
            ? '이 브라우저에 저장할 수 없어 화면을 닫으면 체크가 사라집니다.'
            : '체크 상태는 이 기기의 브라우저에 여행별로 저장됩니다.'}
        </p>
        {confirmingReset ? (
          <div>
            <button
              onClick={() => {
                reset();
                setConfirmingReset(false);
              }}
            >
              모두 해제
            </button>
            <button onClick={() => setConfirmingReset(false)}>취소</button>
          </div>
        ) : (
          <button
            disabled={checked.size === 0}
            onClick={() => setConfirmingReset(true)}
          >
            초기화
          </button>
        )}
      </div>
      <div className="checklist-groups">
        {groups.map((group) => (
          <section key={group.id} aria-label={group.label}>
            <div className="food-region-head">
              <h3>{group.label}</h3>
              <span>{progress([group])}</span>
            </div>
            {group.lists.map((list) => (
              <div className="checklist-list" key={list.id}>
                {list.label && <h4>{list.label}</h4>}
                <div className="checklist-items">
                  {list.items.map((item) => (
                    <label key={item.id}>
                      <input
                        type="checkbox"
                        checked={checked.has(item.id)}
                        onChange={() => toggle(item.id)}
                      />
                      <span>{item.label}</span>
                    </label>
                  ))}
                </div>
              </div>
            ))}
          </section>
        ))}
        {checklist.notices.length > 0 && (
          <section aria-label="수하물 참고사항">
            <div className="food-region-head">
              <h3>수하물 참고사항</h3>
            </div>
            <div className="cards">
              {checklist.notices.map((notice) => (
                <NoticeCard
                  notice={notice}
                  sources={checklist.sources}
                  key={notice.id}
                />
              ))}
            </div>
            {checklist.noticeFooter && (
              <p className="checklist-footnote">{checklist.noticeFooter}</p>
            )}
          </section>
        )}
      </div>
    </>
  );
}
