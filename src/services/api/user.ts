import axios from 'axios';
import type { UserProfileResponse } from '../../types/user';
import { api, api2 } from './config';

export const getUserProfileData = async (email: string): Promise<UserProfileResponse> => {
  try {
    const response = await api.post('/user_details', {
      email: email,
    });
    return response.data;
  } catch (error) {
    if (axios.isAxiosError(error) && error.response) {
      throw error.response.data;
    }
    throw error;
  }
};

export interface UpdateUserDetailsParams {
  email: string;
  first_name: string;
  last_name: string;
  phone_number: string;
  gender?: string | null;
  dob?: string | null;
}

export const updateUserDetails = async (params: UpdateUserDetailsParams): Promise<any> => {
  try {
    const response = await api.post('/update_user_details', params);
    return response.data;
  } catch (error) {
    if (axios.isAxiosError(error) && error.response) {
      throw error.response.data;
    }
    throw error;
  }
};

export const forgotPassword = async (email: string): Promise<any> => {
  try {
    const response = await api.post('/forgot_password', { email });
    return response.data;
  } catch (error) {
    if (axios.isAxiosError(error) && error.response) {
      throw error.response.data;
    }
    throw error;
  }
};

export const sendMagicLink = async (email: string): Promise<any> => {
  try {
    const response = await api.post('/magic_link', { email });
    return response.data;
  } catch (error) {
    if (axios.isAxiosError(error) && error.response) {
      throw error.response.data;
    }
    throw error;
  }
};