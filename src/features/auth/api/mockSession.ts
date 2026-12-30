type MockUser = {
  id: string;
  displayName: string;
  characterId?: string;
  backgroundId?: string;
  onboardingCompleted?: boolean;
};

// Keep only the reader so a reset or logout immediately clears the mock profile.
export let readMockUser: () => MockUser | null | undefined = () => undefined;

export function bindMockUser(read: typeof readMockUser) {
  readMockUser = read;
}
