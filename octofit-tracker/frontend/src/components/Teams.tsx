import { CapabilityCard } from './CapabilityCard.js';

type Team = { name: string; members?: string[] };

export default function Teams() {
  return (
    <CapabilityCard<Team>
      title="Teams"
      description="Manage teams and members."
      endpoint="/api/teams"
      collection="teams"
      emptyText="No teams yet."
      renderItem={(team) => `${team.name} (${team.members?.length ?? 0} members)`}
    />
  );
}
