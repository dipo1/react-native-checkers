import AsyncStorage from '@react-native-async-storage/async-storage';
import { fireEvent, render, screen, waitFor } from '@testing-library/react-native';
import App from '../../App';

beforeEach(() => AsyncStorage.clear());

test('plays a move, lets the computer answer, and takes both back', async () => {
  await render(<App />);
  expect(await screen.findByText('White to move')).toBeTruthy();
  await fireEvent.press(screen.getByLabelText('Row 6, column 3, white man'));
  await fireEvent.press(screen.getByLabelText('Row 5, column 4, empty'));
  expect(screen.getByLabelText('Row 5, column 4, white man')).toBeTruthy();
  expect(screen.getByText('Red is thinking...')).toBeTruthy();
  await waitFor(() => expect(screen.getByText(/White to move/)).toBeTruthy(), { timeout: 10000 });
  await fireEvent.press(screen.getByText('Undo'));
  expect(screen.getByLabelText('Row 6, column 3, white man')).toBeTruthy();
}, 20000);

test('ignores a piece that cannot move', async () => {
  await render(<App />);
  await screen.findByText('White to move');
  await fireEvent.press(screen.getByLabelText('Row 8, column 1, white man'));
  expect(screen.getByLabelText('Row 8, column 1, white man').props.accessibilityState.selected).toBe(false);
});

test('brings back the saved game', async () => {
  const first = await render(<App />);
  await screen.findByText('White to move');
  await fireEvent.press(screen.getByText('Two players'));
  await fireEvent.press(screen.getByLabelText('Row 6, column 3, white man'));
  await fireEvent.press(screen.getByLabelText('Row 5, column 4, empty'));
  await waitFor(async () => expect(await AsyncStorage.getItem('checkers.game.v1')).toContain('"turn":"dark"'));
  await first.unmount();
  await render(<App />);
  expect(await screen.findByText('Red to move')).toBeTruthy();
});
