import AsyncStorage from '@react-native-async-storage/async-storage';
import { useEffect, useState } from 'react';
import type { GameState } from './useCheckers';

const KEY = 'checkers.game.v1';

/** Restore before saving moves. */
export function useSavedGame(state: GameState, restore: (state: GameState) => void): boolean {
  const [isReady, setIsReady] = useState(false);

  useEffect(() => {
    AsyncStorage.getItem(KEY)
      .then((saved) => {
        if (saved) {
          restore({ ...(JSON.parse(saved) as GameState), selectedId: null });
        }
      })
      .catch((e: unknown) => console.warn('The saved game could not be read.', e))
      .finally(() => setIsReady(true));
  }, [restore]);

  useEffect(() => {
    if (isReady) {
      AsyncStorage.setItem(KEY, JSON.stringify(state)).catch((e: unknown) => console.warn('The game could not be saved.', e));
    }
  }, [isReady, state]);

  return isReady;
}
