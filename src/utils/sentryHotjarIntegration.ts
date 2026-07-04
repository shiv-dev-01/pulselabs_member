/**
 * Unified integration utility for Sentry and Hotjar
 * This ensures both services use the same user identification
 * and allows linking Sentry errors to Hotjar session replays
 */

import * as Sentry from "@sentry/react";

declare global {
  interface Window {
    hj?: (action: string, userId: string | null, attributes?: Record<string, any>) => void;
    _hjSettings?: {
      hjid: number;
      hjsv: number;
    };
  }
}

/**
 * Get Hotjar session replay URL
 * This can be used to link Sentry errors to Hotjar session replays
 */
function getHotjarSessionUrl(): string | null {
  if (typeof window === 'undefined' || !window._hjSettings) {
    return null;
  }

  try {
    // Hotjar session URL format: https://insights.hotjar.com/sessions/{hjid}/replay/{sessionId}
    // Note: The actual session ID is only available in Hotjar's dashboard
    // This provides a link to the Hotjar dashboard for the site
    const hjid = window._hjSettings.hjid;
    if (hjid) {
      return `https://insights.hotjar.com/sites/${hjid}/sessions`;
    }
  } catch (error) {
    console.warn('Could not generate Hotjar session URL:', error);
  }

  return null;
}

/**
 * Identify user in both Sentry and Hotjar with the same user ID
 * This ensures errors in Sentry can be linked to Hotjar session replays
 * 
 * @param email - User's email address (used as userId in both services)
 * @param userId - User's internal ID (optional, for additional context)
 * @param orderId - User's order ID (optional, for custom attributes)
 * @param additionalData - Additional user data to include in Sentry context
 */
export function identifyUserInBothServices(
  email: string,
  userId?: string | number,
  orderId?: string | number,
  additionalData?: {
    firstName?: string;
    lastName?: string;
    phoneNumber?: string;
    patientId?: string;
  }
): void {
  if (!email) {
    console.warn('Email is required to identify user in Sentry and Hotjar');
    return;
  }

  // Set Sentry user context
  try {
    Sentry.setUser({
      id: userId ? String(userId) : email,
      email: email,
      username: email,
      ...(additionalData?.firstName && { firstName: additionalData.firstName }),
      ...(additionalData?.lastName && { lastName: additionalData.lastName }),
      ...(additionalData?.phoneNumber && { phone: additionalData.phoneNumber }),
    });

    // Add custom tags for better filtering in Sentry
    Sentry.setTag('user_email', email);
    if (userId) {
      Sentry.setTag('user_id', String(userId));
    }
    if (orderId) {
      Sentry.setTag('order_id', String(orderId));
    }
    if (additionalData?.patientId) {
      Sentry.setTag('patient_id', additionalData.patientId);
    }

    // Add Hotjar session URL to Sentry context
    const hotjarUrl = getHotjarSessionUrl();
    if (hotjarUrl) {
      Sentry.setContext('hotjar', {
        site_id: window._hjSettings?.hjid,
        session_url: hotjarUrl,
        note: 'View Hotjar session replays in the Hotjar dashboard using the user email to find the session',
      });
    }

    console.log('Sentry user identified:', email);
  } catch (error) {
    console.error('Error setting Sentry user context:', error);
  }

  // Set Hotjar user identification
  if (typeof window !== 'undefined' && window.hj) {
    try {
      const attributes: Record<string, any> = {};
      
      if (orderId) {
        attributes['orderID'] = String(orderId);
      }
      if (userId) {
        attributes['userID'] = String(userId);
      }
      if (additionalData?.patientId) {
        attributes['patientID'] = additionalData.patientId;
      }

      // Use Hotjar's identify method: hj('identify', userId, attributes)
      // Email is used as userId to match Sentry
      window.hj('identify', email, attributes);
      console.log('Hotjar user identified:', email, attributes);
    } catch (error) {
      console.error('Error identifying Hotjar user:', error);
    }
  } else {
    console.warn('Hotjar is not initialized. Make sure the Hotjar script is loaded in index.html.');
  }
}

/**
 * Reset user identification in both Sentry and Hotjar
 * Call this on logout
 */
export function resetUserIdentity(): void {
  try {
    // Clear Sentry user context
    Sentry.setUser(null);
    Sentry.setTag('user_email', undefined);
    Sentry.setTag('user_id', undefined);
    Sentry.setTag('order_id', undefined);
    Sentry.setTag('patient_id', undefined);
    console.log('Sentry user identity reset');
  } catch (error) {
    console.error('Error resetting Sentry user context:', error);
  }

  // Reset Hotjar identity
  if (typeof window !== 'undefined' && window.hj) {
    try {
      window.hj('identify', null);
      console.log('Hotjar user identity reset');
    } catch (error) {
      console.error('Error resetting Hotjar identity:', error);
    }
  }
}

/**
 * Add Hotjar session information to Sentry error context
 * This is called automatically via Sentry's beforeSend hook
 */
export function enrichSentryEventWithHotjar(event: Sentry.Event): Sentry.Event {
  try {
    // Add Hotjar context if not already present
    if (!event.contexts?.hotjar) {
      const hotjarUrl = getHotjarSessionUrl();
      if (hotjarUrl) {
        event.contexts = {
          ...event.contexts,
          hotjar: {
            site_id: window._hjSettings?.hjid,
            session_url: hotjarUrl,
            note: 'Use the user email in Hotjar dashboard to find the session replay for this error',
          },
        };
      }
    }

    // Add custom tag to indicate Hotjar is available
    if (window._hjSettings?.hjid) {
      event.tags = {
        ...event.tags,
        hotjar_available: 'true',
        hotjar_site_id: String(window._hjSettings.hjid),
      };
    }
  } catch (error) {
    console.warn('Error enriching Sentry event with Hotjar data:', error);
  }

  return event;
}
