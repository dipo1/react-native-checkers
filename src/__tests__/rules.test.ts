import { chooseMove } from '../game/ai';
import { createPosition, DRAW_LIMIT, getMoves, getResult, play } from '../game/rules';
import type { Kind, Position, Side } from '../game/types';

function setUp(turn: Side, pieces: [row: number, column: number, kind: Kind][]): Position {
  return { turn, quietMoves: 0, pieces: pieces.map(([row, column, kind], id) => ({ id, row, column, kind })) };
}

function countPositions(position: Position, depth: number): number {
  return depth === 0 ? 1 : getMoves(position).reduce((total, move) => total + countPositions(play(position, move), depth - 1), 0);
}

test('matches the known number of positions', () => {
  [1, 7, 49, 302, 1469, 7361].forEach((count, depth) => expect(countPositions(createPosition(), depth)).toBe(count));
});

test('captures are compulsory and go on to the end', () => {
  const position = setUp('dark', [[0, 1, 1], [2, 7, 1], [1, 2, -1], [3, 4, -1]]);
  const moves = getMoves(position);
  expect(moves).toHaveLength(1);
  expect(moves[0]!.capturedIds).toEqual([2, 3]);
  expect(getResult(play(position, moves[0]!))).toBe('dark');
});

test('a man is crowned, and stops there', () => {
  const position = setUp('light', [[2, 3, -1], [1, 4, 1], [1, 6, 1]]);
  const [move] = getMoves(position);
  expect(move!.capturedIds).toEqual([1]);
  expect(play(position, move!).pieces.find((piece) => piece.id === 0)!.kind).toBe(-2);
});

test('kings that go nowhere draw', () => {
  expect(getResult({ ...setUp('dark', [[0, 1, 2], [7, 6, -2]]), quietMoves: DRAW_LIMIT })).toBe('draw');
});

test('the computer takes the bigger capture, and stops when told to', async () => {
  const position = setUp('dark', [[0, 1, 1], [0, 7, 1], [1, 2, -1], [3, 4, -1], [1, 6, -1], [7, 0, -1]]);
  const controller = new AbortController();
  expect((await chooseMove(position, 3, controller.signal))!.capturedIds).toHaveLength(2);
  controller.abort();
  expect(await chooseMove(position, 3, controller.signal)).toBeNull();
});
