export interface User {
  id: number;
  email: string;
  name: string;
  isAdmin: boolean;
  createdAt?: string;
}

export interface League {
  id: number;
  name: string;
  inviteCode: string;
  ownerId: number;
  memberCount: number;
  createdAt: string;
}

export type MatchStatus = "upcoming" | "live" | "finished";

export interface MyPrediction {
  homeScore: number;
  awayScore: number;
  updatedAt: string;
  points: number | null;
  exact: boolean | null;
}

export interface Match {
  id: number;
  competition: string;
  homeTeam: string;
  awayTeam: string;
  kickoffAt: string;
  status: MatchStatus;
  homeScore: number | null;
  awayScore: number | null;
  predictionOpen: boolean;
  predictionsCount: number;
  myPrediction: MyPrediction | null;
}

export interface PublicPrediction {
  userId: number;
  name: string;
  homeScore: number;
  awayScore: number;
  updatedAt: string;
  points: number | null;
  exact: boolean | null;
}

export interface StandingRow {
  rank: number;
  userId: number;
  name: string;
  points: number;
  exactScores: number;
  correctOutcomes: number;
  predictionsCount: number;
}
