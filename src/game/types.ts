export type Side = 'dark' | 'light';

/** Positive is dark, negative is light, and 2 is a king. */
export type Kind = 1 | 2 | -1 | -2;

export interface Piece {
  /** Stable ID for move animations. */
  id: number;
  kind: Kind;
  row: number;
  column: number;
}

export interface Square {
  row: number;
  column: number;
}

export interface Move {
  pieceId: number;
  /** Move path including the starting square. */
  path: Square[];
  capturedIds: number[];
}

export interface Position {
  pieces: Piece[];
  turn: Side;
  /** Moves in a row without a capture or a man moving. */
  quietMoves: number;
}

export type Result = Side | 'draw' | null;
