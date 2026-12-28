export interface CursorCoordinates {
  lat: number | null;
  lng: number | null;
}

const sameCoordinates = (a: CursorCoordinates | null, b: CursorCoordinates) =>
  a?.lat === b.lat && a.lng === b.lng;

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
  private lastSent: CursorCoordinates | null = null;

  constructor(private readonly minimumIntervalMs = 80) {}

  send(
    coordinates: CursorCoordinates,
    now: number,
    transmit: (coordinates: CursorCoordinates) => void,
  ): boolean {
    if (!isValidCoordinates(coordinates) || sameCoordinates(this.lastSent, coordinates)) {
      return false;
    }

    const isClear = coordinates.lat === null;
    if (!isClear && now - this.lastSentAt < this.minimumIntervalMs) return false;

    transmit(coordinates);
    this.lastSent = coordinates;
    this.lastSentAt = now;
    return true;
  }

  reset(): void {
    this.lastSentAt = Number.NEGATIVE_INFINITY;
    this.lastSent = null;
  }
}
