import * as Haptics from 'expo-haptics';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import { Platform, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { BoardView } from './src/components/BoardView';
import { Controls } from './src/components/Controls';
import type { Result, Side } from './src/game/types';
import { useCheckers } from './src/hooks/useCheckers';
import { useSavedGame } from './src/hooks/useSavedGame';
import { colors } from './src/theme';

const names: Record<Side, string> = { dark: 'Red', light: 'White' };

function getStatus(turn: Side, result: Result, isThinking: boolean, mustCapture: boolean): string {
  if (result === 'draw') {
    return 'Draw';
  }
  if (result !== null) {
    return `${names[result]} wins`;
  }
  if (isThinking) {
    return `${names[turn]} is thinking...`;
  }
  return `${names[turn]} to move${mustCapture ? ', and must capture' : ''}`;
}

export default function App() {
  return (
    <SafeAreaProvider>
      <StatusBar style="dark" />
      <GameScreen />
    </SafeAreaProvider>
  );
}

function GameScreen() {
  const { width, height } = useWindowDimensions();
  const game = useCheckers();
  const { position, history, lastMove, selectedId, level } = game.state;
  const isReady = useSavedGame(game.state, game.restore);
  const isLandscape = width > height;
  const boardSize = Math.min(isLandscape ? height - 48 : width - 24, isLandscape ? width - 320 : height - 280, 640);

  useEffect(() => {
    if (lastMove && Platform.OS !== 'web') {
      const isCapture = lastMove.capturedIds.length > 0;
      void Haptics.impactAsync(isCapture ? Haptics.ImpactFeedbackStyle.Heavy : Haptics.ImpactFeedbackStyle.Light);
    }
  }, [lastMove]);

  if (!isReady) {
    return <View style={styles.screen} />;
  }
  return (
    <SafeAreaView style={[styles.screen, isLandscape && styles.landscape]}>
      <BoardView
        size={boardSize}
        pieces={position.pieces}
        lastMove={lastMove}
        selectedId={selectedId}
        movableIds={game.movableIds}
        targets={game.targets}
        onPress={game.press}
      />
      <View style={[styles.panel, isLandscape && styles.sidePanel]}>
        <Text style={styles.status} accessibilityLiveRegion="polite">
          {getStatus(position.turn, game.result, game.isThinking, game.mustCapture)}
        </Text>
        <Controls level={level} canUndo={history.length > 0} onLevel={game.setLevel} onUndo={game.undo} onRestart={game.restart} />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 24, padding: 12, backgroundColor: colors.page },
  landscape: { flexDirection: 'row' },
  panel: { gap: 16, width: '100%', alignItems: 'center' },
  sidePanel: { width: 280 },
  status: { fontSize: 20, fontWeight: '600', color: colors.ink },
});
