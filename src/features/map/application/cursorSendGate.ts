export interface CursorCoordinates {
  lat: number | null;
  lng: number | null;
}

const sameCoordinates = (a: CursorCoordinates, b: CursorCoordinates) =>
  a.lat === b.lat && a.lng === b.lng;

const CLEAR: CursorCoordinates = { lat: null, lng: null };
const SEND_WINDOW_MS = 1_000;
const MAX_SENDS_PER_WINDOW = 15;

const isValidCoordinates = ({ lat, lng }: CursorCoordinates) =>
  (lat === null && lng === null) ||
  (lat !== null &&
    lng !== null &&
    Number.isFinite(lat) &&
    Number.isFinite(lng) &&
    lat >= -90 &&
    lat <= 90 &&
    lng >= -180 &&
    lng <= 180);

/** Drops intermediate pointer samples instead of queueing them. */
export class CursorSendGate {
  private lastSentAt = Number.NEGATIVE_INFINITY;
  private lastSent = CLEAR;
  private sentAt: number[] = [];

  constructor(private readonly minimumIntervalMs = 80) {}

  send(
    coordinates: CursorCoordinates,
    now: number,
    transmit: (coordinates: CursorCoordinates) => void,
  ): boolean {
    if (
      !isValidCoordinates(coordinates) ||
      sameCoordinates(this.lastSent, coordinates)
    ) {
      return false;
    }

    const isClear = coordinates.lat === null;
    this.sentAt = this.sentAt.filter((sentAt) => now - sentAt < SEND_WINDOW_MS);
    // Save one slot for an immediate clear after each position send.
    if (
      !isClear &&
      (now - this.lastSentAt < this.minimumIntervalMs ||
        this.sentAt.length >= MAX_SENDS_PER_WINDOW - 1)
    )
      return false;

    transmit(coordinates);
    this.sentAt.push(now);
    this.lastSent = coordinates;
    this.lastSentAt = now;
    return true;
  }

  reset(): void {
    this.lastSentAt = Number.NEGATIVE_INFINITY;
    this.lastSent = CLEAR;
    this.sentAt = [];
  }
}
