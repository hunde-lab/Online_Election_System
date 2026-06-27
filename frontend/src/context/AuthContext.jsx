import React, { createContext, useState, useContext, useEffect } from 'react';
import { voterAPI, adminAPI } from '../services/api';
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

  useEffect(() => {
    checkAuthStatus();
  }, []);

  const checkAuthStatus = async () => {
    const voterToken = localStorage.getItem('voterToken');
    const adminToken = localStorage.getItem('adminToken');

    if (voterToken) {
      try {
        const response = await voterAPI.getProfile();
        setVoter(response.data.data);
      } catch (error) {
        localStorage.removeItem('voterToken');
      }
    }

    if (adminToken) {
      try {
        const response = await adminAPI.getProfile();
        setAdmin(response.data.data);
      } catch (error) {
        localStorage.removeItem('adminToken');
      }
    }
    setLoading(false);
  };

//   const voterLogin = async (credentials) => {
//     try {
//       const response = await voterAPI.login(credentials);
//       const { token, ...voterData } = response.data.data;
      
//       localStorage.setItem('voterToken', token);
//       setVoter(voterData);
      
//       toast.success('Login successful! Please verify OTP.');
//       return { success: true, data: voterData };
//     } catch (error) {
//       return { 
//         success: false, 
//         error: error.response?.data?.error || 'Login failed' 
//       };
//     }
//   };

// const voterLogin = async (credentials) => {
//   try {
//     console.log('AuthContext: Sending login request with:', credentials);
//     const response = await voterAPI.login(credentials);
//     console.log('AuthContext: Login response:', response);
    
//     const { token, ...voterData } = response.data.data;
    
//     localStorage.setItem('voterToken', token);
//     setVoter(voterData);
    
//     console.log('AuthContext: Token saved, voter state updated:', voterData);
//     toast.success('Login successful! Please verify OTP.');
//     return { success: true, data: voterData };
//   } catch (error) {
//     console.error('AuthContext: Login error:', error);
//     console.error('AuthContext: Error response:', error.response);
//     return { 
//       success: false, 
//       error: error.response?.data?.error || 'Login failed' 
//     };
//   }
// };

const voterLogin = async (credentials) => {
  try {
    console.log('🟢 AuthContext: Login request started');
    const response = await voterAPI.login(credentials);
    console.log('🟢 AuthContext: Response received:', response);
    
    // Make sure we're extracting the token correctly
    const { token, ...voterData } = response.data.data;
    console.log('🟢 AuthContext: Token received:', token ? 'Yes (length: ' + token.length + ')' : 'No');
    console.log('🟢 AuthContext: Voter data:', voterData);
    
    // Save token to localStorage
    if (token) {
      localStorage.setItem('voterToken', token);
      console.log('🟢 AuthContext: Token saved to localStorage');
    } else {
      console.error('🔴 AuthContext: No token received!');
    }
    
    // Update state
    setVoter(voterData);
    
    console.log('🟢 AuthContext: Voter state updated');
    console.log('🟢 AuthContext: localStorage check:', localStorage.getItem('voterToken') ? 'Token exists' : 'No token');
    
    toast.success('Login successful! Please verify OTP.');
    return { success: true, data: voterData };
  } catch (error) {
    console.error('🔴 AuthContext: Login error:', error);
    console.error('🔴 AuthContext: Error response:', error.response);
    return { 
      success: false, 
      error: error.response?.data?.error || 'Login failed' 
    };
  }
};

  const adminLogin = async (credentials) => {
    try {
      const response = await adminAPI.login(credentials);
      const { token, ...adminData } = response.data.data;
      
      localStorage.setItem('adminToken', token);
      setAdmin(adminData);
      
      toast.success('Admin login successful!');
      return { success: true, data: adminData };
    } catch (error) {
      return { 
        success: false, 
        error: error.response?.data?.error || 'Login failed' 
      };
    }
  };

  const voterLogout = () => {
    localStorage.removeItem('voterToken');
    setVoter(null);
    toast.success('Logged out successfully');
  };

  const adminLogout = () => {
    localStorage.removeItem('adminToken');
    setAdmin(null);
    toast.success('Logged out successfully');
  };

  return (
    <AuthContext.Provider value={{
      voter,
      admin,
      loading,
      voterLogin,
      adminLogin,
      voterLogout,
      adminLogout,
    }}>
      {children}
    </AuthContext.Provider>
  );
};