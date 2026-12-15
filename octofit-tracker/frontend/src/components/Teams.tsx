import { useCallback } from 'react';
import { getJson } from '../api/client.js';
import { CapabilityCard } from './CapabilityCard.js';
import { useCollection } from './useCollection.js';

type Team = { name: string; members?: string[] };

export default function Teams() {
  const load = useCallback(() => getJson<{ teams: Team[] }>('/api/teams'), []);
  const state = useCollection<Team>(load, 'teams');

  return (
    <CapabilityCard<Team>
      title="Teams"
      description="Manage teams and members."
      {...state}
      emptyText="No teams yet."
      renderItem={(team) => `${team.name} (${team.members?.length ?? 0} members)`}
    />
  );
}
