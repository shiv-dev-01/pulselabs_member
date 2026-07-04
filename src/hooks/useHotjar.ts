import { useEffect } from 'react';
import { resetHotjarIdentity, trackHotjarPageChange } from '../utils/hotjar';
import { identifyUserInBothServices } from '../utils/sentryHotjarIntegration';
import { getUserOrders } from '../services/api';
import { storage } from '../utils/storage';
import { useLocation } from 'react-router-dom';

/**
 * Hook to automatically identify users in both Sentry and Hotjar
 * This hook should be called after user login when user data is available
 * 
 * BEST PRACTICE: Call this in a component that has access to authenticated user data
 * 
 * Usage:
 * ```tsx
 * function Dashboard() {
 *   useHotjarIdentify();
 *   // ... rest of component
 * }
 * ```
 */
export function useHotjarIdentify(): void {
  useEffect(() => {
    const identifyUser = async () => {
      try {
        const userData = storage.getUserData();
        
        if (!userData?.email) {
          return;
        }

        // Try to get orderID from user's orders
        let orderId: string | number | undefined;
        
        try {
          if (userData.userId && userData.email) {
            const response = await getUserOrders(userData.userId, userData.email);
            
            if (response.status === 1 && response.product && response.product.length > 0) {
              // Use the first order's ID
              const firstOrder = response.product[0];
              orderId = firstOrder.order_id;
            }
          }
        } catch (error) {
          // If fetching orders fails, continue without orderID
          console.warn('Could not fetch orders for user identification:', error);
        }

        // Identify user in both Sentry and Hotjar with unified user ID
        // This ensures errors in Sentry can be linked to Hotjar session replays
        identifyUserInBothServices(
          userData.email,
          userData.userId,
          orderId,
          {
            firstName: userData.firstName,
            lastName: userData.lastName,
            phoneNumber: userData.phoneNumber,
            patientId: userData.patientId,
          }
        );
      } catch (error) {
        console.error('Failed to identify user in Sentry and Hotjar:', error);
      }
    };

    // Small delay to ensure Hotjar script is fully loaded
    const timeoutId = setTimeout(identifyUser, 1000);
    
    return () => clearTimeout(timeoutId);
  }, []); // Only run once when component mounts
}

/**
 * Hook to track route changes in Hotjar
 * This ensures Hotjar records correct page views in session replays
 * 
 * Usage:
 * ```tsx
 * function App() {
 *   useHotjarRouteTracking();
 *   // ... rest of app
 * }
 * ```
 */
export function useHotjarRouteTracking(): void {
  const location = useLocation();

  useEffect(() => {
    // Track page change when route changes
    trackHotjarPageChange(location.pathname);
  }, [location.pathname]);
}

/**
 * Hook to reset Hotjar identity on logout
 * Call this in your logout handler
 * 
 * Usage:
 * ```tsx
 * function LogoutButton() {
 *   const resetIdentity = useHotjarResetIdentity();
 *   
 *   const handleLogout = () => {
 *     resetIdentity();
 *     // ... other logout logic
 *   };
 * }
 * ```
 */
export function useHotjarResetIdentity(): () => void {
  return () => {
    resetHotjarIdentity();
  };
}
