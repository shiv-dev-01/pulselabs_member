import { useState, useEffect, useCallback } from 'react';
import { getUserProfileData } from '../../../services/api';
import { storage } from '../../../utils/storage';
import type { UserProfileResponse } from '../../../types/user';

export function useAccountDetails() {
  const [accountDetails, setAccountDetails] = useState<UserProfileResponse | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchAccountDetails = useCallback(async () => {
    try {
      setIsLoading(true);
      setError(null);
      const userData = storage.getUserData();
      if (!userData?.email) {
        throw new Error('User email not found');
      }

      const response = await getUserProfileData(userData.email);
      
      // Handle both array and object response structures
      const userDetails = Array.isArray(response.user_details) 
        ? response.user_details[0] 
        : response.user_details;
      
      if (response.status === 1 && userDetails) {
        // Normalize the response to always have user_details as an array for consistency
        setAccountDetails({
          ...response,
          user_details: [userDetails]
        });
      } else {
        throw new Error(response.message || 'Failed to fetch account details');
      }
    } catch (error: any) {
      console.error('Failed to fetch account details:', error);
      setError(error.message || 'Failed to fetch account details');
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchAccountDetails();
  }, [fetchAccountDetails]);

  return { accountDetails, isLoading, error, refetch: fetchAccountDetails };
}