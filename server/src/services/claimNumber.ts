import { v4 as uuidv4 } from 'uuid';

/**
 * Generate a unique claim number like: CHAK-2025-AB12CD
 */
export function generateClaimNumber(): string {
  const year = new Date().getFullYear();
  const short = uuidv4().split('-')[0].toUpperCase();
  return `CHAK-${year}-${short}`;
}
