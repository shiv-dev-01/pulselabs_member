import { useState, useEffect, useCallback } from 'react';
import { getUserProfileData } from '../services/api/user';
import { storage } from '../utils/storage';
import type { UserDetails } from '../types/user';

export function useUserDetails() {
  const [userDetails, setUserDetails] = useState<UserDetails | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchUserDetails = useCallback(async () => {
    try {
      setIsLoading(true);
      setError(null);
      const userData = storage.getUserData();
      if (!userData?.email) {
        throw new Error('User email not found');
      }

      const response = await getUserProfileData(userData.email);
      
      // Handle both array and object response structures
      const details = Array.isArray(response.user_details) 
        ? response.user_details[0] 
        : response.user_details;
      
      if (response.status === 1 && details) {
        setUserDetails(details);
      } else {
        throw new Error(response.message || 'Failed to fetch user details');
      }
    } catch (error: any) {
      console.error('Failed to fetch user details:', error);
      setError(error.message || 'Failed to fetch user details');
      setUserDetails(null);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchUserDetails();
  }, [fetchUserDetails]);

  return { 
    userDetails, 
    isLoading, 
    error, 
    refetch: fetchUserDetails 
  };
}
