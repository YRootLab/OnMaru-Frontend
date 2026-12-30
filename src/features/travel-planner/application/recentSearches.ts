export interface RecentSearchStore {
  read(owner: string): string[];
  write(owner: string, queries: string[]): void;
  clear(): void;
}
