import { DRAW_LIMIT, getMoves, isKing, play, sideOf } from './rules';
import type { Move, Position } from './types';

const WIN = 10000;

function evaluate(position: Position): number {
  return position.pieces.reduce((score, piece) => {
    const isCentral = piece.column > 1 && piece.column < 6 && piece.row > 1 && piece.row < 6;
    const advance = piece.kind > 0 ? piece.row : 7 - piece.row;
    const value = (isKing(piece.kind) ? 175 : 100 + advance * 3) + (isCentral ? 4 : 0);
    return score + (sideOf(piece.kind) === position.turn ? value : -value);
  }, 0);
}

/** Negamax with alpha-beta pruning. The score is for the side to move. */
function search(position: Position, depth: number, alpha: number, beta: number): number {
  const moves = getMoves(position);
  if (moves.length === 0) {
    return -WIN - depth;
  }
  if (position.quietMoves >= DRAW_LIMIT) {
    return 0;
  }
  // Never stop in the middle of an exchange.
  if (depth <= 0 && moves[0]!.capturedIds.length === 0) {
    return evaluate(position);
  }
  let best = -Infinity;
  for (const move of moves) {
    best = Math.max(best, -search(play(position, move), depth - 1, -beta, -alpha));
    alpha = Math.max(alpha, best);
    if (alpha >= beta) {
      break;
    }
  }
  return best;
}

/**
 * The best move for the side to move. It gives the thread back between moves, so that the screen stays responsive,
 * and gives up with `null` once the signal is aborted.
 */
export async function chooseMove(position: Position, depth: number, signal: AbortSignal): Promise<Move | null> {
  const moves = getMoves(position);
  let best = -Infinity;
  let choices: Move[] = moves.length === 1 ? moves : [];
  for (const move of moves.length === 1 ? [] : moves) {
    await new Promise((resolve) => setTimeout(resolve, 0));
    if (signal.aborted) {
      return null;
    }
    const score = -search(play(position, move), depth - 1, -Infinity, -(best - 1));
    if (score > best) {
      best = score;
      choices = [move];
    } else if (score === best) {
      choices.push(move);
    }
  }
  return choices[Math.floor(Math.random() * choices.length)] ?? null;
}
