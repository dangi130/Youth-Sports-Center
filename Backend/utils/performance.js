export const buildPerformanceUpdate = ({ currentStats, scored = 0, conceded = 0, outcome }) => {
  const stats = {
    matchesPlayed: (currentStats?.matchesPlayed || 0) + 1,
    wins: currentStats?.wins || 0,
    losses: currentStats?.losses || 0,
    draws: currentStats?.draws || 0,
    points: currentStats?.points || 0,
    scoresFor: (currentStats?.scoresFor || 0) + scored,
    scoresAgainst: (currentStats?.scoresAgainst || 0) + conceded,
  };

  if (outcome === "win") {
    stats.wins += 1;
    stats.points += 3;
  } else if (outcome === "loss") {
    stats.losses += 1;
  } else {
    stats.draws += 1;
    stats.points += 1;
  }

  return stats;
};
