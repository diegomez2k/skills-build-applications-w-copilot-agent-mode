import { useCallback } from 'react';
import { getJson } from '../api/client.js';
import { CapabilityCard } from './CapabilityCard.js';
import { useCollection } from './useCollection.js';

type Workout = { title: string; reason?: string };

export default function Workouts() {
  const load = useCallback(
    () => getJson<{ suggestions: Workout[] }>(`/api/workouts/suggestions/${encodeURIComponent('mona@example.com')}`),
    [],
  );
  const state = useCollection<Workout>(load, 'suggestions');

  return (
    <CapabilityCard<Workout>
      title="Workout suggestions"
      description="Recommend workouts from activity patterns."
      {...state}
      emptyText="No workout suggestions available."
      renderItem={(workout) => `${workout.title}${workout.reason ? ` — ${workout.reason}` : ''}`}
    />
  );
}
