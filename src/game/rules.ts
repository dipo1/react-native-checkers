import type { Kind, Move, Piece, Position, Result, Side, Square } from './types';

export const SIZE = 8;
export const DRAW_LIMIT = 80;

type Grid = (Piece | null)[][];

const DOWN = [[1, -1], [1, 1]] as const;
const UP = [[-1, -1], [-1, 1]] as const;
const BOTH = [...UP, ...DOWN] as const;

export function createPosition(): Position {
  const pieces: Piece[] = [];
  for (let row = 0; row < SIZE; row++) {
    for (let column = 0; column < SIZE; column++) {
      if ((row + column) % 2 === 1 && (row < 3 || row > 4)) {
        pieces.push({ id: pieces.length, kind: row < 3 ? 1 : -1, row, column });
      }
    }
  }
  // Light starts at the bottom and moves first.
  return { pieces, turn: 'light', quietMoves: 0 };
}

export function sideOf(kind: Kind): Side {
  return kind > 0 ? 'dark' : 'light';
}

export function isKing(kind: Kind): boolean {
  return Math.abs(kind) === 2;
}

export function isSameSquare(first: Square, second: Square): boolean {
  return first.row === second.row && first.column === second.column;
}

export function getDestination(move: Move): Square {
  return move.path[move.path.length - 1]!;
}

/** Captures are mandatory. */
export function getMoves(position: Position): Move[] {
  const grid = createGrid(position.pieces);
  const own = position.pieces.filter((piece) => sideOf(piece.kind) === position.turn);
  const captures: Move[] = [];
  own.forEach((piece) => findCaptures(grid, piece, [{ row: piece.row, column: piece.column }], [], captures));
  return captures.length > 0 ? captures : own.flatMap((piece) => findSteps(grid, piece));
}

export function play(position: Position, move: Move): Position {
  const to = getDestination(move);
  let isQuiet = move.capturedIds.length === 0;
  const pieces = position.pieces
    .filter((piece) => !move.capturedIds.includes(piece.id))
    .map((piece) => {
      if (piece.id !== move.pieceId) {
        return piece;
      }
      isQuiet = isQuiet && isKing(piece.kind);
      return { ...piece, ...to, kind: crown(piece.kind, to.row) };
    });
  return { pieces, turn: position.turn === 'dark' ? 'light' : 'dark', quietMoves: isQuiet ? position.quietMoves + 1 : 0 };
}

/** `null` while the game goes on. A side with no move left loses. */
export function getResult(position: Position): Result {
  if (getMoves(position).length === 0) {
    return position.turn === 'dark' ? 'light' : 'dark';
  }
  return position.quietMoves >= DRAW_LIMIT ? 'draw' : null;
}

function createGrid(pieces: Piece[]): Grid {
  const grid: Grid = Array.from({ length: SIZE }, () => new Array<Piece | null>(SIZE).fill(null));
  pieces.forEach((piece) => {
    grid[piece.row]![piece.column] = piece;
  });
  return grid;
}

function directionsOf(kind: Kind): readonly (readonly [number, number])[] {
  if (isKing(kind)) {
    return BOTH;
  }
  return kind > 0 ? DOWN : UP;
}

function isOnBoard(row: number, column: number): boolean {
  return row >= 0 && row < SIZE && column >= 0 && column < SIZE;
}

function crown(kind: Kind, row: number): Kind {
  if (kind === 1 && row === SIZE - 1) {
    return 2;
  }
  return kind === -1 && row === 0 ? -2 : kind;
}

function findSteps(grid: Grid, piece: Piece): Move[] {
  const from = { row: piece.row, column: piece.column };
  return directionsOf(piece.kind)
    .map(([rowStep, columnStep]) => ({ row: piece.row + rowStep, column: piece.column + columnStep }))
    .filter((to) => isOnBoard(to.row, to.column) && grid[to.row]![to.column] === null)
    .map((to) => ({ pieceId: piece.id, path: [from, to], capturedIds: [] }));
}

function findCaptures(grid: Grid, piece: Piece, path: Square[], capturedIds: number[], moves: Move[]): void {
  const from = path[path.length - 1]!;
  let isEnd = true;
  for (const [rowStep, columnStep] of directionsOf(piece.kind)) {
    const to = { row: from.row + 2 * rowStep, column: from.column + 2 * columnStep };
    if (!isOnBoard(to.row, to.column)) {
      continue;
    }
    const over = grid[from.row + rowStep]![from.column + columnStep];
    const isOpponent = over && sideOf(over.kind) !== sideOf(piece.kind);
    const landing = grid[to.row]![to.column];
    // A king may come back to the square it started from.
    if (isOpponent && !capturedIds.includes(over.id) && (!landing || landing.id === piece.id)) {
      isEnd = false;
      findCaptures(grid, piece, [...path, to], [...capturedIds, over.id], moves);
    }
  }
  if (isEnd && capturedIds.length > 0) {
    moves.push({ pieceId: piece.id, path, capturedIds });
  }
}
