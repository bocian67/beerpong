import type { Team, MatchWithTeams, TeamStanding } from "@/lib/types";

export function computeStandings(teams: Team[], matches: MatchWithTeams[]): TeamStanding[] {
  const standings = teams.map((team) => {
    const played = matches.filter(
      (m) =>
        m.status === "completed" &&
        (m.team1Id === team.id || m.team2Id === team.id)
    );
    const wins = played.filter((m) => m.winnerId === team.id).length;
    const cups = played.reduce((sum, m) => {
      if (m.team1Id === team.id) return sum + (m.team1Score ?? 0);
      if (m.team2Id === team.id) return sum + (m.team2Score ?? 0);
      return sum;
    }, 0);
    return { team, played: played.length, wins, cupsRemaining: cups };
  });

  standings.sort((a, b) => b.wins - a.wins || b.cupsRemaining - a.cupsRemaining);
  return standings.map((s, i) => ({ ...s, rank: i + 1 }));
}
