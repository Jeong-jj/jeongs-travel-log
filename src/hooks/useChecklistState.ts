import { useCallback, useState } from 'react';

// github.io 출처는 다른 저장소의 페이지와 공유되므로 접두사로 구분한다.
const storageKey = (tripId: string) =>
  `jeongs-travel-log:checklist:v1:${tripId}`;

const readChecked = (tripId: string): ReadonlySet<string> => {
  try {
    const saved: unknown = JSON.parse(
      window.localStorage.getItem(storageKey(tripId)) ?? '[]',
    );
    return new Set(
      Array.isArray(saved)
        ? saved.filter((id): id is string => typeof id === 'string')
        : [],
    );
  } catch {
    return new Set();
  }
};

export function useChecklistState(tripId: string) {
  const [checked, setChecked] = useState(() => readChecked(tripId));
  const [saveFailed, setSaveFailed] = useState(false);

  const update = useCallback(
    (next: ReadonlySet<string>) => {
      setChecked(next);
      try {
        window.localStorage.setItem(
          storageKey(tripId),
          JSON.stringify([...next]),
        );
        setSaveFailed(false);
      } catch {
        setSaveFailed(true);
      }
    },
    [tripId],
  );

  const toggle = (itemId: string) => {
    const next = new Set(checked);
    if (!next.delete(itemId)) next.add(itemId);
    update(next);
  };

  return { checked, toggle, reset: () => update(new Set()), saveFailed };
}
