import { ExternalLink } from 'lucide-react';
import type { Place } from '../types/trip';
import { EmptyState } from './EmptyState';

export function PlaceList({
  placeIds,
  places = [],
}: {
  placeIds: string[];
  places?: Place[];
}) {
  const placesById = new Map(places.map((place) => [place.id, place]));
  const listed = placeIds.flatMap((id) => placesById.get(id) ?? []);
  if (listed.length === 0) {
    return <EmptyState message="아직 저장된 장소가 없습니다." />;
  }

  return (
    <div className="cards">
      {listed.map((place) => {
        const labels = [place.region, ...(place.categories ?? [])].filter(
          Boolean,
        );
        return (
          <article className="card" key={place.id}>
            {labels.length > 0 && (
              <span className="place-labels">{labels.join(' · ')}</span>
            )}
            <h3>{place.name}</h3>
            {place.description && <p>{place.description}</p>}
            {place.note && <p className="place-note">{place.note}</p>}
            {place.mapUrl && (
              <a
                className="card-link"
                href={place.mapUrl}
                target="_blank"
                rel="noreferrer"
              >
                지도 보기 <ExternalLink size={14} />
              </a>
            )}
          </article>
        );
      })}
    </div>
  );
}
