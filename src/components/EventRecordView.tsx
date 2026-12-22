import type { EventRecord, VisitStatus } from '../types/trip';

const STATUS_LABELS: Record<VisitStatus, string> = {
  planned: '방문 예정',
  visited: '방문 완료',
  skipped: '건너뜀',
  changed: '계획 변경',
  cancelled: '취소',
};

export function EventRecordView({ record }: { record: EventRecord }) {
  return (
    <div className={`event-record event-record-${record.status}`}>
      <div className="event-record-head">
        <strong>{STATUS_LABELS[record.status]}</strong>
        {record.actualTimeLabel && <span>실제 {record.actualTimeLabel}</span>}
        {record.rating && <span>★ {record.rating} / 5</span>}
      </div>
      {record.note && <p>{record.note}</p>}
    </div>
  );
}
