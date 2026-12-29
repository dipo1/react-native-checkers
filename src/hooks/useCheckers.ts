import { useCallback, useEffect, useMemo, useReducer } from 'react';
import { chooseMove } from '../game/ai';
import { createPosition, getDestination, getMoves, getResult, isSameSquare, play } from '../game/rules';
import type { Move, Position, Square } from '../game/types';

/** How many moves the computer looks ahead, or 0 for a second person. */
export type Level = 0 | 1 | 3 | 5;

export interface GameState {
  position: Position;
  history: Position[];
  lastMove: Move | null;
  selectedId: number | null;
  level: Level;
}

type Action =
  | { type: 'press'; square: Square }
  | { type: 'play'; move: Move }
  | { type: 'undo' }
  | { type: 'restart' }
  | { type: 'level'; level: Level }
  | { type: 'restore'; state: GameState };

export const STEP_DURATION = 180;

export function createState(level: Level = 3): GameState {
  return { position: createPosition(), history: [], lastMove: null, selectedId: null, level };
}

function isComputerTurn(state: GameState): boolean {
  return state.level > 0 && state.position.turn === 'dark';
}

function applyMove(state: GameState, move: Move): GameState {
  return { ...state, position: play(state.position, move), history: [...state.history, state.position], lastMove: move, selectedId: null };
}

export function reduce(state: GameState, action: Action): GameState {
  switch (action.type) {
    case 'press': {
      if (isComputerTurn(state) || getResult(state.position) !== null) {
        return state;
      }
      const moves = getMoves(state.position);
      const move = moves
        .filter((candidate) => candidate.pieceId === state.selectedId && isSameSquare(getDestination(candidate), action.square))
        .sort((first, second) => second.capturedIds.length - first.capturedIds.length)[0];
      if (move) {
        return applyMove(state, move);
      }
      const piece = state.position.pieces.find((candidate) => isSameSquare(candidate, action.square));
      const canMove = piece !== undefined && moves.some((candidate) => candidate.pieceId === piece.id);
      return { ...state, selectedId: canMove && piece.id !== state.selectedId ? piece.id : null };
    }
    case 'play':
      return applyMove(state, action.move);
    case 'undo': {
      // Against the computer, go back to before the person's own last move.
      const isOwn = (position: Position) => state.level === 0 || position.turn === 'light';
      const index = state.history.findLastIndex(isOwn);
      return index < 0 ? state : { ...state, position: state.history[index]!, history: state.history.slice(0, index), lastMove: null, selectedId: null };
    }
    case 'restart':
      return createState(state.level);
    case 'level':
      return { ...state, level: action.level, selectedId: null };
    case 'restore':
      return action.state;
  }
}

export function useCheckers() {
  const [state, dispatch] = useReducer(reduce, undefined, () => createState());
  const { position, level, lastMove, selectedId } = state;
  const moves = useMemo(() => getMoves(position), [position]);
  const result = useMemo(() => getResult(position), [position]);
  const isThinking = result === null && isComputerTurn(state);

  useEffect(() => {
    if (!isThinking) {
      return;
    }
    const controller = new AbortController();
    // Let the person's own move finish on the screen first.
    const delay = ((lastMove?.path.length ?? 1) - 1) * STEP_DURATION + 150;
    const timer = setTimeout(async () => {
      const move = await chooseMove(position, level, controller.signal);
      if (move && !controller.signal.aborted) {
        dispatch({ type: 'play', move });
      }
    }, delay);
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [isThinking, position, level, lastMove]);

  const isLocked = isThinking || result !== null;
  return {
    state,
    result,
    isThinking,
    mustCapture: !isLocked && moves[0]!.capturedIds.length > 0,
    movableIds: useMemo(() => new Set(isLocked ? [] : moves.map((move) => move.pieceId)), [isLocked, moves]),
    targets: useMemo(() => moves.filter((move) => move.pieceId === selectedId).map(getDestination), [moves, selectedId]),
    press: useCallback((square: Square) => dispatch({ type: 'press', square }), []),
    undo: useCallback(() => dispatch({ type: 'undo' }), []),
    restart: useCallback(() => dispatch({ type: 'restart' }), []),
    setLevel: useCallback((next: Level) => dispatch({ type: 'level', level: next }), []),
    restore: useCallback((next: GameState) => dispatch({ type: 'restore', state: next }), []),
  };
}
