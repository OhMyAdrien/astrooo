import type { ZodiacSign } from "./astrology";

export type RoomStatus = "waiting" | "guessing" | "revealed";

export interface Room {
  id: string;
  code: string;
  host_id: string;
  status: RoomStatus;
  created_at: string;
}

export interface Player {
  id: string;
  room_id: string;
  name: string;
  sun_sign: ZodiacSign;
  is_host: boolean;
  created_at: string;
}

export interface Guess {
  id: string;
  room_id: string;
  guesser_id: string;
  target_id: string;
  guessed_sign: ZodiacSign;
  is_correct: boolean;
  created_at: string;
}
