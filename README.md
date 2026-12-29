# react-native-checkers

Checkers for Android, iOS and the web, built with React Native, Expo and TypeScript. It is the mobile sibling of [checkers-js](https://github.com/dipo1/checkers-js).

**Play it in a browser:** https://dipo1.github.io/react-native-checkers/

- English draughts: compulsory captures, multiple jumps, kings, draws
- Play against the computer on three levels, or against a person on the same phone
- Pieces glide along every square of a multiple jump
- Haptic feedback, undo, and a game that is still there when the app is opened again
- Portrait and landscape, with labels for screen readers

## Run

Requires Node 22.12 or later.

```bash
npm install
npm start            # then scan the code with Expo Go, or press a, i or w
npm test
npm run typecheck
```

## How it fits together

| Folder | |
|---|---|
| `src/game` | The rules and the computer player, in pure functions that know nothing of React |
| `src/hooks/useCheckers.ts` | The state of a game in a reducer, and the computer's turn |
| `src/hooks/useSavedGame.ts` | Saves the game on the device |
| `src/components` | The board, the pieces and the controls |

A few decisions:

- **Pieces have ids.** The board is a list of pieces and not a grid of values, so React keeps the same component as a piece moves, and it can be animated.
- **Animations run on the native thread.** Positions are animated in squares and multiplied by the size of one, so rotating the phone does not disturb them.
- **The computer does not freeze the screen.** Its search gives the thread back between moves, and is aborted by an undo or a new game.

The rules are checked against the published number of positions for English draughts. The interface tests play a game with React Native Testing Library.

## License

[MIT](LICENSE)
