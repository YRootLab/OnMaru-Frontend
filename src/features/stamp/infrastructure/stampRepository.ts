import type { StampRepository } from '../application/ports';
import { stampHttpRepository } from './stampHttpRepository';

export const defaultStampRepository: StampRepository = stampHttpRepository;
