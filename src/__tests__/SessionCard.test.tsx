import { fireEvent, render, screen } from '@testing-library/react-native';

import SessionCard from '@/components/SessionCard';
import { dataStructures } from '@/testing/sampleData';

describe('SessionCard', () => {
  it('shows the subject, the initial, the schedule and the Booked badge', async () => {
    await render(<SessionCard session={dataStructures} booked onPress={jest.fn()} />);

    expect(screen.getByText('Data Structures')).toBeOnTheScreen();
    expect(screen.getByText('D')).toBeOnTheScreen();
    expect(screen.getByText('Programming · Mon 15:00–16:30')).toBeOnTheScreen();
    expect(screen.getByText('Booked')).toBeOnTheScreen();
  });

  it('hides the Booked badge and calls onPress with the session id', async () => {
    const onPress = jest.fn();
    await render(<SessionCard session={dataStructures} booked={false} onPress={onPress} />);

    expect(screen.queryByText('Booked')).toBeNull();
    await fireEvent.press(screen.getByRole('button', { name: 'Open Data Structures' }));
    expect(onPress).toHaveBeenCalledWith(1);
  });

  it('shows the Conflict label when asked', async () => {
    await render(<SessionCard session={dataStructures} booked={false} conflict onPress={jest.fn()} />);
    expect(screen.getByText('Conflict')).toBeOnTheScreen();
  });
});
