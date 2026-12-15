import { useCallback } from 'react';
import { getJson } from '../api/client.js';
import { CapabilityCard } from './CapabilityCard.js';
import { useCollection } from './useCollection.js';

type Activity = { type: string; minutes: number; points: number };

export default function Activities() {
  const load = useCallback(() => getJson<{ activities: Activity[] }>('/api/activities'), []);
  const state = useCollection<Activity>(load, 'activities');

  return (
    <CapabilityCard<Activity>
      title="Activities"
      description="Track student activity minutes and points."
      {...state}
      emptyText="No activities yet."
      renderItem={(activity) => `${activity.type}: ${activity.minutes} minutes, ${activity.points} points`}
    />
  );
}
