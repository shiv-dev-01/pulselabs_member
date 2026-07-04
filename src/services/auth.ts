import axios from "axios";
import type { LoginResponse } from "../types/auth";
import { api, loginApi } from "./api/config";

export const loginUser = async (
  email: string,
  password: string,
  isMagic?: boolean
): Promise<LoginResponse> => {
  try {
    const payload: any = {
      email,
      password,
    };

    if (isMagic) {
      payload.is_magic = 1;
    }

    const response = await loginApi.post("/user_login", payload);
    return response.data;
  } catch (error) {
    if (axios.isAxiosError(error) && error.response) {
      throw error.response.data;
    }
    throw error;
  }
};

export const changePassword = async (
  email: string,
  oldPassword: string,
  newPassword: string
): Promise<LoginResponse> => {
  try {
    const response = await api.post("/change_password_new", {
      email,
      old_password: oldPassword,
      password: newPassword,
    });
    return response.data;
  } catch (error) {
    if (axios.isAxiosError(error) && error.response) {
      throw error.response.data;
    }
    throw error;
  }
};

export const getUserPassword = async (
  email: string
): Promise<{ password: string; status: number; message: string }> => {
  try {
    const response = await api.post("/get_user_password", {
      email,
    });
    return response.data;
  } catch (error) {
    if (axios.isAxiosError(error) && error.response) {
      throw error.response.data;
    }
    throw error;
  }
};

export const updatePassword = async ({
  userId,
  email,
  oldPassword,
  newPassword,
}: {
  userId: number;
  email: string;
  oldPassword: string;
  newPassword: string;
}): Promise<{ status: number; message: string }> => {
  try {
    const response = await api.post("/change_password", {
      user_id: userId,
      email,
      password: newPassword,
      old_password: oldPassword,
    });
    return response.data;
  } catch (error) {
    if (axios.isAxiosError(error) && error.response) {
      throw error.response.data;
    }
    throw error;
  }
};

export const sendPhoneOTP = async (
  phone: string
): Promise<{ status: number; message: string }> => {
  try {
    const response = await loginApi.post("/phone_verification", {
      phone,
    });
    return response.data;
  } catch (error) {
    if (axios.isAxiosError(error) && error.response) {
      throw error.response.data;
    }
    throw error;
  }
};

export const verifyPhoneOTP = async (
  phoneNumber: string,
  verificationCode: string
): Promise<LoginResponse> => {
  try {
    const response = await loginApi.post("/verify_verification_code", {
      phone: phoneNumber,
      verification_code: verificationCode,
    });
    return response.data;
  } catch (error) {
    if (axios.isAxiosError(error) && error.response) {
      throw error.response.data;
    }
    throw error;
  }
};

export const expireToken = async (
  email: string
): Promise<{ status?: number; message?: string } | any> => {
  try {
    const response = await api.post("/expire-token", { email });
    return response.data;
  } catch (error) {
    if (axios.isAxiosError(error) && error.response) {
      return error.response.data;
    }
    throw error;
  }
};
