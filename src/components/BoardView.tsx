import { Pressable, StyleSheet, View } from 'react-native';
import { isKing, isSameSquare, SIZE, sideOf } from '../game/rules';
import type { Move, Piece, Square } from '../game/types';
import { colors } from '../theme';
import { PieceView } from './PieceView';

interface Props {
  size: number;
  pieces: Piece[];
  lastMove: Move | null;
  selectedId: number | null;
  movableIds: Set<number>;
  targets: Square[];
  onPress: (square: Square) => void;
}

const FRAME = 8;
const squares: Square[] = Array.from({ length: SIZE * SIZE }, (_, index) => ({ row: Math.floor(index / SIZE), column: index % SIZE }));

function describe(square: Square, piece: Piece | undefined): string {
  const name = piece ? `${sideOf(piece.kind) === 'dark' ? 'red' : 'white'} ${isKing(piece.kind) ? 'king' : 'man'}` : 'empty';
  return `Row ${square.row + 1}, column ${square.column + 1}, ${name}`;
}

export function BoardView({ size, pieces, lastMove, selectedId, movableIds, targets, onPress }: Props) {
  const squareSize = Math.floor((size - 2 * FRAME) / SIZE);
  return (
    <View style={styles.frame}>
      <View style={{ width: squareSize * SIZE, height: squareSize * SIZE }}>
        <View style={styles.squares}>
          {squares.map((square) => {
            const key = `${square.row},${square.column}`;
            if ((square.row + square.column) % 2 === 0) {
              return <View key={key} style={{ width: squareSize, height: squareSize, backgroundColor: colors.squareLight }} />;
            }
            const piece = pieces.find((candidate) => isSameSquare(candidate, square));
            const isTarget = targets.some((target) => isSameSquare(target, square));
            const isLast = lastMove?.path.some((step) => isSameSquare(step, square));
            return (
              <Pressable
                key={key}
                accessibilityRole="button"
                accessibilityLabel={describe(square, piece)}
                accessibilityHint={isTarget ? 'Moves the selected piece here' : undefined}
                accessibilityState={{ selected: piece !== undefined && piece.id === selectedId }}
                onPress={() => onPress(square)}
                style={[styles.dark, { width: squareSize, height: squareSize }, isLast && { backgroundColor: colors.squareLast }]}
              >
                {isTarget && <View style={[styles.target, { width: squareSize * 0.3, height: squareSize * 0.3, borderRadius: squareSize }]} />}
              </Pressable>
            );
          })}
        </View>
        {pieces.map((piece) => (
          <PieceView
            key={piece.id}
            piece={piece}
            path={lastMove?.pieceId === piece.id ? lastMove.path : null}
            squareSize={squareSize}
            isMovable={movableIds.has(piece.id)}
            isSelected={piece.id === selectedId}
          />
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  frame: { padding: FRAME, borderRadius: 6, backgroundColor: colors.frame },
  squares: { position: 'absolute', flexDirection: 'row', flexWrap: 'wrap' },
  dark: { alignItems: 'center', justifyContent: 'center', backgroundColor: colors.squareDark },
  target: { backgroundColor: colors.mark },
});
