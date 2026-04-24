import { getLeaderboard } from "@/lib/leaderboard";

type Listener = (data: string) => void;

const globalForLeaderboard = globalThis as typeof globalThis & {
  leaderboardListeners?: Set<Listener>;
};

function getListeners() {
  if (!globalForLeaderboard.leaderboardListeners) {
    globalForLeaderboard.leaderboardListeners = new Set<Listener>();
  }

  return globalForLeaderboard.leaderboardListeners;
}

export function subscribeToLeaderboard(listener: Listener) {
  const listeners = getListeners();
  listeners.add(listener);

  return () => {
    listeners.delete(listener);
  };
}

export async function sendLeaderboardUpdate() {
  const leaderboard = await getLeaderboard();
  const data = JSON.stringify(leaderboard);

  for (const listener of getListeners()) {
    listener(data);
  }
}
