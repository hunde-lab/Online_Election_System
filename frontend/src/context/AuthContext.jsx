import React, { createContext, useState, useContext, useEffect, useCallback } from 'react';
import { voterAPI, adminAPI, extractApiError } from '../services/api';
import toast from 'react-hot-toast';

const AuthContext = createContext();

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export const AuthProvider = ({ children }) => {
  const [voter, setVoter] = useState(null);
  const [admin, setAdmin] = useState(null);
  const [loading, setLoading] = useState(true);

  const checkAuthStatus = useCallback(async () => {
    const voterToken = localStorage.getItem('voterToken');
    const adminToken = localStorage.getItem('adminToken');

    const tasks = [];

    if (voterToken) {
      tasks.push(
        voterAPI
          .getProfile({ skipAuthRedirect: true })
          .then((res) => setVoter(res.data.data))
          .catch(() => {
            localStorage.removeItem('voterToken');
            setVoter(null);
          })
      );
    }

    if (adminToken) {
      tasks.push(
        adminAPI
          .getProfile({ skipAuthRedirect: true })
          .then((res) => setAdmin(res.data.data))
          .catch(() => {
            localStorage.removeItem('adminToken');
            setAdmin(null);
          })
      );
    }

    await Promise.allSettled(tasks);
    setLoading(false);
  }, []);

  useEffect(() => {
    checkAuthStatus();
  }, [checkAuthStatus]);

  const refreshVoterProfile = useCallback(async () => {
    const voterToken = localStorage.getItem('voterToken');
    if (!voterToken) return null;
    try {
      const res = await voterAPI.getProfile({ skipAuthRedirect: true });
      setVoter(res.data.data);
      return res.data.data;
    } catch {
      return null;
    }
  }, []);

  // Step 1: Verify Fayda ID + Date of Birth & receive scoped OTP session token
  const voterLogin = async (credentials) => {
    try {
      const response = await voterAPI.login(credentials);
      const data = response.data.data;
      if (data.otp_token) {
        sessionStorage.setItem('voterOtpToken', data.otp_token);
      }
      return { success: true, data };
    } catch (error) {
      return {
        success: false,
        error: extractApiError(error, 'Unable to verify your credentials.'),
      };
    }
  };

  // Step 2: Verify real 6-digit OTP on backend & receive full voter JWT
  const verifyVoterOtp = async (otp) => {
    try {
      const response = await voterAPI.verifyOTP(otp);
      const { token, ...voterData } = response.data.data;
      sessionStorage.removeItem('voterOtpToken');
      if (token) {
        localStorage.setItem('voterToken', token);
      }
      setVoter(voterData);
      return { success: true, data: voterData };
    } catch (error) {
      return {
        success: false,
        error: extractApiError(error, 'Verification failed. Please check the code.'),
      };
    }
  };

  const resendVoterOtp = async () => {
    try {
      const response = await voterAPI.resendOTP();
      return { success: true, data: response.data.data, message: response.data.message };
    } catch (error) {
      return {
        success: false,
        error: extractApiError(error, 'Could not resend verification code.'),
      };
    }
  };

  const adminLogin = async (credentials) => {
    try {
      const response = await adminAPI.login(credentials);
      const { token, ...adminData } = response.data.data;
      if (token) {
        localStorage.setItem('adminToken', token);
      }
      setAdmin(adminData);
      return { success: true, data: adminData };
    } catch (error) {
      return {
        success: false,
        error: extractApiError(error, 'Invalid admin email or password.'),
      };
    }
  };

  const voterLogout = () => {
    localStorage.removeItem('voterToken');
    sessionStorage.removeItem('voterOtpToken');
    setVoter(null);
    toast.success('Signed out of voter portal');
  };

  const adminLogout = () => {
    localStorage.removeItem('adminToken');
    setAdmin(null);
    toast.success('Signed out of admin console');
  };

  return (
    <AuthContext.Provider
      value={{
        voter,
        admin,
        loading,
        voterLogin,
        verifyVoterOtp,
        resendVoterOtp,
        refreshVoterProfile,
        adminLogin,
        voterLogout,
        adminLogout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};
