export function EmptyState({
  message = '아직 정리된 내용이 없습니다.',
}: {
  message?: string;
}) {
  return <p className="empty-state">{message}</p>;
}
