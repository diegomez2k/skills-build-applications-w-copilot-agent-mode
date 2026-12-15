import { useCallback } from 'react';
import { getJson } from '../api/client.js';
import { CapabilityCard } from './CapabilityCard.js';
import { useCollection } from './useCollection.js';

type LeaderboardEntry = { teamName: string; totalPoints: number; rank: number };

export default function Leaderboard() {
  const load = useCallback(() => getJson<{ leaderboard: LeaderboardEntry[] }>('/api/leaderboard'), []);
  const state = useCollection<LeaderboardEntry>(load, 'leaderboard');

  return (
    <CapabilityCard<LeaderboardEntry>
      title="Leaderboard"
      description="Compare team point totals."
      {...state}
      emptyText="No leaderboard scores yet."
      renderItem={(entry) => `${entry.rank}. ${entry.teamName}: ${entry.totalPoints} points`}
    />
  );
}
