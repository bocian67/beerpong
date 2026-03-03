import type { Tournament, Team, Player, Round, Pool, Match } from "@/db/schema";

export type { Tournament, Team, Player, Round, Pool, Match };

export type TeamWithPlayers = Team & {
  players: Player[];
};

export type MatchWithTeams = Match & {
  team1: Team | null;
  team2: Team | null;
  winner: Team | null;
};

export type RoundWithMatches = Round & {
  matches: MatchWithTeams[];
};

export type TournamentWithTeams = Tournament & {
  teams: TeamWithPlayers[];
};

export type TeamStanding = {
  team: Team;
  played: number;
  wins: number;
  cupsRemaining: number;
  rank: number;
};

export type DragSource = "unassigned" | "match";

export type DragData = {
  teamId: number;
  source: DragSource;
  matchId?: number;
  slot?: 1 | 2;
};

export type DropData = {
  type: "match-slot";
  matchId: number;
  slot: 1 | 2;
} | {
  type: "unassigned";
};
