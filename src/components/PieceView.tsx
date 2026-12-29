import { memo, useEffect, useRef } from 'react';
import { Animated, Platform, StyleSheet, Text, View } from 'react-native';
import { isKing, sideOf } from '../game/rules';
import type { Piece, Square } from '../game/types';
import { STEP_DURATION } from '../hooks/useCheckers';
import { colors } from '../theme';

interface Props {
  piece: Piece;
  /** The squares of the last move when this piece made it, to be followed one by one. */
  path: Square[] | null;
  squareSize: number;
  isMovable: boolean;
  isSelected: boolean;
}

export const PieceView = memo(function PieceView({ piece, path, squareSize, isMovable, isSelected }: Props) {
  // In squares and not in pixels, so that nothing has to be moved when the board changes size.
  const place = useRef(new Animated.ValueXY({ x: piece.column, y: piece.row })).current;
  const pathRef = useRef(path);
  pathRef.current = path;

  useEffect(() => {
    const steps = pathRef.current?.slice(1) ?? [{ row: piece.row, column: piece.column }];
    const animation = Animated.sequence(
      steps.map((step) => Animated.timing(place, { toValue: { x: step.column, y: step.row }, duration: STEP_DURATION, useNativeDriver: Platform.OS !== 'web' })),
    );
    animation.start();
    return () => animation.stop();
  }, [place, piece.row, piece.column]);

  const isDark = sideOf(piece.kind) === 'dark';
  const size = squareSize * 0.76;
  const transform = [
    { translateX: Animated.multiply(place.x, squareSize) },
    { translateY: Animated.multiply(place.y, squareSize) },
  ];
  return (
    <Animated.View style={[styles.square, { width: squareSize, height: squareSize, transform, zIndex: path ? 1 : 0 }]}>
      <View
        style={[
          { width: size, height: size, borderRadius: size / 2, borderBottomWidth: size * 0.08 },
          styles.piece,
          isDark ? styles.dark : styles.light,
        ]}
      >
        <View style={[styles.ring, { width: size * 0.64, height: size * 0.64, borderRadius: size / 2, borderColor: isDark ? '#ffffff66' : '#6b5a3f55' }]}>
          {isKing(piece.kind) && <Text style={{ fontSize: size * 0.4, lineHeight: size * 0.5, color: isDark ? '#ffe1c9' : '#6b5a3f' }}>♛</Text>}
        </View>
      </View>
      {isMovable && <View style={[styles.mark, { borderRadius: squareSize / 2, borderWidth: isSelected ? 4 : 2 }]} />}
    </Animated.View>
  );
});

const styles = StyleSheet.create({
  square: { position: 'absolute', alignItems: 'center', justifyContent: 'center', pointerEvents: 'none' },
  piece: { alignItems: 'center', justifyContent: 'center' },
  dark: { backgroundColor: colors.dark, borderBottomColor: colors.darkEdge },
  light: { backgroundColor: colors.light, borderBottomColor: colors.lightEdge },
  ring: { alignItems: 'center', justifyContent: 'center', borderWidth: 2 },
  mark: { position: 'absolute', top: 2, right: 2, bottom: 2, left: 2, borderColor: colors.mark },
});
