import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, waitFor } from '@testing-library/react-native';

import type { TabScreenProps } from '@/navigation/types';
import SessionsScreen from '@/screens/SessionsScreen';
import { fetchSessions } from '@/services/sessionsApi';
import { allSessions } from '@/testing/sampleData';

// Mock the services so tests do not connect to Supabase.
jest.mock('@/services/sessionsApi', () => ({
  fetchSessions: jest.fn(),
}));

jest.mock('@/services/bookingsApi', () => ({
  fetchMyBookings: jest.fn(),
}));

jest.mock('@/context/AuthContext', () => ({
  useAuth: () => ({ session: null, loading: false }),
}));

const mockedFetchSessions = jest.mocked(fetchSessions);

// Fake navigation props for the screen.
const props = {
  navigation: { navigate: jest.fn() },
  route: { key: 'Sessions', name: 'Sessions' },
} as unknown as TabScreenProps<'Sessions'>;

async function renderScreen() {
  const client = new QueryClient({
    defaultOptions: {
      queries: {
        retry: false,
        gcTime: Infinity,
      },
    },
  });

  return await render(
    <QueryClientProvider client={client}>
      <SessionsScreen {...props} />
    </QueryClientProvider>,
  );
}

describe('SessionsScreen', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('shows the sessions from the service', async () => {
    mockedFetchSessions.mockResolvedValueOnce(allSessions);

    const { getByText } = await renderScreen();

    await waitFor(() => {
      expect(getByText('Data Structures')).toBeOnTheScreen();
    });

    // Uses the real length of the sample data and ignores letter case
    expect(
      getByText(new RegExp(`${allSessions.length} sessions`, 'i')),
    ).toBeOnTheScreen();
  });

  it('shows the error view with Retry when the service fails', async () => {
    mockedFetchSessions.mockRejectedValueOnce(
      new Error('Could not load sessions.'),
    );

    const { getByText } = await renderScreen();

    await waitFor(() => {
      expect(getByText('Could not load sessions.')).toBeOnTheScreen();
    });

    expect(getByText('Retry')).toBeOnTheScreen();
  });
});