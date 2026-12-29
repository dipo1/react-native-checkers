import { Pressable, StyleSheet, Text, View } from 'react-native';
import type { Level } from '../hooks/useCheckers';
import { colors } from '../theme';

const levels: { level: Level; label: string }[] = [
  { level: 0, label: 'Two players' },
  { level: 1, label: 'Easy' },
  { level: 3, label: 'Medium' },
  { level: 5, label: 'Hard' },
];

interface Props {
  level: Level;
  canUndo: boolean;
  onLevel: (level: Level) => void;
  onUndo: () => void;
  onRestart: () => void;
}

export function Controls({ level, canUndo, onLevel, onUndo, onRestart }: Props) {
  return (
    <View style={styles.controls}>
      <View style={styles.levels} accessibilityRole="radiogroup">
        {levels.map((option) => {
          const isChecked = option.level === level;
          return (
            <Pressable
              key={option.level}
              accessibilityRole="radio"
              accessibilityState={{ checked: isChecked }}
              onPress={() => onLevel(option.level)}
              style={[styles.level, isChecked && styles.checked]}
            >
              <Text style={[styles.levelText, isChecked && styles.checkedText]}>{option.label}</Text>
            </Pressable>
          );
        })}
      </View>
      <View style={styles.actions}>
        <Action label="Undo" isDisabled={!canUndo} onPress={onUndo} />
        <Action label="New game" onPress={onRestart} />
      </View>
    </View>
  );
}

function Action({ label, isDisabled = false, onPress }: { label: string; isDisabled?: boolean; onPress: () => void }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled: isDisabled }}
      disabled={isDisabled}
      onPress={onPress}
      style={({ pressed }) => [styles.action, { opacity: isDisabled ? 0.35 : pressed ? 0.7 : 1 }]}
    >
      <Text style={styles.actionText}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  controls: { gap: 16, width: '100%', maxWidth: 480 },
  levels: { flexDirection: 'row', borderWidth: 1, borderColor: colors.ink, borderRadius: 6, overflow: 'hidden' },
  level: { flexGrow: 1, minHeight: 44, paddingHorizontal: 8, alignItems: 'center', justifyContent: 'center' },
  checked: { backgroundColor: colors.ink },
  levelText: { fontSize: 14, color: colors.ink },
  checkedText: { color: colors.page, fontWeight: '600' },
  actions: { flexDirection: 'row', gap: 12 },
  action: { flex: 1, minHeight: 48, borderRadius: 6, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.dark },
  actionText: { fontSize: 16, fontWeight: '600', color: '#ffffff' },
});
