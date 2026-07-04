/**
 * Hotjar utility for identifying users
 * Uses Hotjar's hj('identify', userId, attributes) method
 * 
 * IMPORTANT: The Hotjar base script should be in index.html
 * This utility only handles user identification after login
 * 
 * NOTE: For unified Sentry + Hotjar identification, use identifyUserInBothServices
 * from sentryHotjarIntegration.ts instead
 */

import * as Sentry from "@sentry/react";
import { identifyUserInBothServices } from './sentryHotjarIntegration';

declare global {
  interface Window {
    hj?: (action: string, userId: string | null, attributes?: Record<string, any>) => void;
  }
}

/**
 * Identify a user in Hotjar with email as userId and orderID in custom attributes
 * This sets the User ID that appears in Hotjar session replays
 * 
 * Format: window.hj('identify', userId, { 'orderID': orderId })
 * 
 * @param email - User's email address (used as userId)
 * @param orderId - User's order ID (passed in custom attributes, optional)
 * @deprecated Use identifyUserInBothServices from sentryHotjarIntegration.ts for unified identification
 */
export function identifyHotjarUser(email: string, orderId?: string | number): void {
  // For backward compatibility, this now uses the unified function
  // but you should migrate to identifyUserInBothServices
  identifyUserInBothServices(email, undefined, orderId);
}

/**
 * Reset Hotjar user identity (call on logout)
 * This clears the user identification for the session
 * 
 * @deprecated Use resetUserIdentity from sentryHotjarIntegration.ts for unified reset
 */
export function resetHotjarIdentity(): void {
  // Import dynamically to avoid circular dependency
  import('./sentryHotjarIntegration').then(({ resetUserIdentity }) => {
    resetUserIdentity();
  }).catch((error) => {
    console.error('Error importing resetUserIdentity:', error);
    // Fallback to old method
    if (typeof window !== 'undefined' && window.hj) {
      try {
        window.hj('identify', null);
        console.log('Hotjar user identity reset (fallback)');
      } catch (err) {
        console.error('Error resetting Hotjar identity:', err);
      }
    }
  });
}

/**
 * Track page/route changes in Hotjar
 * Call this when the route changes in React Router
 * 
 * @param pathname - The current pathname (e.g., window.location.pathname)
 */
export function trackHotjarPageChange(pathname: string): void {
  if (typeof window === 'undefined' || !window.hj) {
    return;
  }

  try {
    window.hj('stateChange', pathname);
    console.log('Hotjar page change tracked:', pathname);
  } catch (error) {
    console.error('Error tracking Hotjar page change:', error);
  }
}
