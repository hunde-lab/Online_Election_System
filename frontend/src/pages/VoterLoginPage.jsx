// import React, { useState } from 'react';
// import { useNavigate } from 'react-router-dom';
// import { useAuth } from '../context/AuthContext';
// import { IdentificationIcon, CalendarIcon, ShieldCheckIcon } from '@heroicons/react/24/outline';
// import LoadingSpinner from '../components/LoadingSpinner';
// // import { useAuth } from '../context/AuthContext';
// const VoterLoginPage = () => {
//   const navigate = useNavigate();
//   const { voterLogin } = useAuth();

//   const [formData, setFormData] = useState({
//     fayda_id: '',
//     date_of_birth: ''
//   });
  
//   // UI state
//   const [loading, setLoading] = useState(false);
//   const [showOtpModal, setShowOtpModal] = useState(false);
//   const [otp, setOtp] = useState(['', '', '', '', '', '']);
//   const [simulatedOtp, setSimulatedOtp] = useState('');
//   const [error, setError] = useState('');
//   const [rememberMe, setRememberMe] = useState(false);





//   // Handle input change
//   const handleChange = (e) => {
//     setFormData({
//       ...formData,
//       [e.target.name]: e.target.value
//     });
//     setError('');
//   };

//   // Handle form submission
//   const handleSubmit = async (e) => {
//     e.preventDefault();
//     setLoading(true);
//     setError('');

//     const result = await voterLogin(formData);
    
//     if (result.success) {
//       // In development, show the simulated OTP
//       if (import.meta.env.DEV && result.data.simulated_otp) {
//         setSimulatedOtp(result.data.simulated_otp);
//       }
//       setShowOtpModal(true);
//     } else {
//       setError(result.error);
//     }
    
//     setLoading(false);
//   };


//   // Handle OTP input change
//   const handleOtpChange = (index, value) => {
//     if (value.length > 1) return; // Only allow single digit
    
//     const newOtp = [...otp];
//     newOtp[index] = value;
//     setOtp(newOtp);

//     // Auto-focus next input
//     if (value && index < 5) {
//       const nextInput = document.getElementById(`otp-${index + 1}`);
//       if (nextInput) nextInput.focus();
//     }
//   };

//   // Handle OTP keydown (for backspace)
//   const handleOtpKeyDown = (index, e) => {
//     if (e.key === 'Backspace' && !otp[index] && index > 0) {
//       const prevInput = document.getElementById(`otp-${index - 1}`);
//       if (prevInput) prevInput.focus();
//     }
//   };

//   const handleOtpSubmit = (e) => {
//   e.preventDefault();
//   const otpString = otp.join('');
  
//   console.log('📱 OTP submitted:', otpString);
  
//   // Check if token exists before proceeding
//   const token = localStorage.getItem('voterToken');
//   console.log('📱 Token exists before redirect:', token ? 'YES' : 'NO');
  
//   if (otpString.length === 6) {
//     // Show success message
//     toast.success('Login verified! Redirecting...');
//     setShowOtpModal(false);
    
//     // Force navigation with window.location
//     console.log('📱 Redirecting to /vote');
//     window.location.href = '/vote';
//   } else {
//     toast.error('Please enter 6-digit code');
//   }
// };

//   // Resend OTP
//   const handleResendOtp = () => {
//     setOtp(['', '', '', '', '', '']);
//     toast.success('New OTP sent!');
//     // In a real app, you'd call an API to resend OTP
//   };

//   const directLoginTest = async () => {
//   console.log('🧪 Direct login test starting...');
  
//   try {
//     const response = await fetch('http://localhost:5000/api/voters/login', {
//       method: 'POST',
//       headers: { 'Content-Type': 'application/json' },
//       body: JSON.stringify({
//         fayda_id: 'FAYDA001',
//         date_of_birth: '1990-01-01'
//       })
//     });
    
//     const data = await response.json();
//     console.log('🧪 Response:', data);
    
//     if (data.success) {
//       const token = data.data.token;
//       console.log('🧪 Token received:', token);
      
//       // Save token manually
//       localStorage.setItem('voterToken', token);
//       console.log('🧪 Token saved manually');
      
//       // Verify
//       const saved = localStorage.getItem('voterToken');
//       console.log('🧪 Verification - Token saved:', saved ? 'YES' : 'NO');
      
//       if (saved) {
//         alert('Token saved successfully! Now try navigating to /vote');
//         window.location.href = '/vote';
//       } else {
//         alert('Failed to save token!');
//       }
//     } else {
//       alert('Login failed: ' + data.error);
//     }
//   } catch (err) {
//     console.error('🧪 Error:', err);
//     alert('Error: ' + err.message);
//   }
// };

// // Add this button in your JSX
// <button
//   type="button"
//   onClick={directLoginTest}
//   className="w-full bg-orange-600 text-white py-2 px-4 rounded-lg mb-4"
// >
//   🧪 Direct Login Test (Saves Token)
// </button>

//   return (
//     <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-100 py-12 px-4 sm:px-6 lg:px-8">
//       <div className="max-w-md w-full">
//         {/* Header */}
//         <div className="text-center mb-8">
//           <div className="flex justify-center mb-4">
//             <ShieldCheckIcon className="h-16 w-16 text-primary-600" />
//           </div>
//           <h2 className="text-3xl font-extrabold text-gray-900">
//             Voter Login
//           </h2>
//           <p className="mt-2 text-sm text-gray-600">
//             Enter your Fayda National ID and Date of Birth to vote
//           </p>
//         </div>

//         {/* Main Login Form */}
//         <div className="bg-white rounded-2xl shadow-xl p-8">
//           {error && (
//             <div className="mb-4 bg-red-50 border-l-4 border-red-400 p-4 rounded">
//               <p className="text-sm text-red-700">{error}</p>
//             </div>
//           )}

//           <form onSubmit={handleSubmit} className="space-y-6">
//             {/* Fayda ID Field */}
//             <div>
//               <label htmlFor="fayda_id" className="block text-sm font-medium text-gray-700 mb-2">
//                 Fayda National ID
//               </label>
//               <div className="relative">
//                 <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
//                   <IdentificationIcon className="h-5 w-5 text-gray-400" />
//                 </div>
//                 <input
//                   id="fayda_id"
//                   name="fayda_id"
//                   type="text"
//                   required
//                   value={formData.fayda_id}
//                   onChange={handleChange}
//                   className="block w-full pl-10 pr-3 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all duration-200"
//                   placeholder="Enter your Fayda ID"
//                   disabled={loading}
//                 />
//               </div>
//               <p className="mt-1 text-xs text-gray-500">
//                 Demo: Use "FAYDA001", "FAYDA002", or "FAYDA003"
//               </p>
//             </div>

//             {/* Date of Birth Field */}
//             <div>
//               <label htmlFor="date_of_birth" className="block text-sm font-medium text-gray-700 mb-2">
//                 Date of Birth
//               </label>
//               <div className="relative">
//                 <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
//                   <CalendarIcon className="h-5 w-5 text-gray-400" />
//                 </div>
//                 <input
//                   id="date_of_birth"
//                   name="date_of_birth"
//                   type="date"
//                   required
//                   value={formData.date_of_birth}
//                   onChange={handleChange}
//                   className="block w-full pl-10 pr-3 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all duration-200"
//                   disabled={loading}
//                 />
//               </div>
//               <p className="mt-1 text-xs text-gray-500">
//                 Demo: Use "1990-01-01" for FAYDA001
//               </p>
//             </div>

//             {/* Remember Me Checkbox */}
//             <div className="flex items-center justify-between">
//               <div className="flex items-center">
//                 <input
//                   id="remember_me"
//                   name="remember_me"
//                   type="checkbox"
//                   checked={rememberMe}
//                   onChange={(e) => setRememberMe(e.target.checked)}
//                   className="h-4 w-4 text-primary-600 focus:ring-primary-500 border-gray-300 rounded"
//                 />
//                 <label htmlFor="remember_me" className="ml-2 block text-sm text-gray-700">
//                   Remember me
//                 </label>
//               </div>
//               <div className="text-sm">
//                 <a href="#" className="font-medium text-primary-600 hover:text-primary-500">
//                   Forgot your ID?
//                 </a>
//               </div>
//             </div>

//             {/* Submit Button */}
//             <button
//               type="submit"
//               disabled={loading}
//               className="w-full flex justify-center py-3 px-4 border border-transparent rounded-lg shadow-sm text-sm font-medium text-white bg-primary-600 hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200"
//             >
//               {loading ? <LoadingSpinner size="small" color="white" /> : 'Continue to Vote'}
//             </button>
//           </form>

//           {/* Demo Credentials Card */}
//           <div className="mt-6 bg-blue-50 rounded-lg p-4">
//             <h3 className="text-sm font-semibold text-blue-800 mb-2">Demo Credentials:</h3>
//             <div className="space-y-1 text-xs text-blue-700">
//               <p>• FAYDA001 / 1990-01-01 (Has not voted)</p>
//               <p>• FAYDA002 / 1995-05-15 (Has not voted)</p>
//               <p>• FAYDA003 / 1988-12-20 (Has not voted)</p>
//             </div>
//           </div>

//           {/* Back to Home Link */}
//           <div className="mt-6 text-center">
//             <button
//               onClick={() => navigate('/')}
//               className="text-sm text-gray-600 hover:text-primary-600 transition-colors"
//             >
//               ← Back to Home
//             </button>
//           </div>
//         </div>
//       </div>

//       {/* OTP Modal */}
//       {showOtpModal && (
//         <div className="fixed inset-0 bg-gray-500 bg-opacity-75 flex items-center justify-center p-4 z-50 animate-fade-in">
//           <div className="bg-white rounded-2xl max-w-md w-full p-8 transform transition-all animate-slide-up">
//             {/* Modal Header */}
//             <div className="text-center mb-6">
//               <div className="flex justify-center mb-4">
//                 <ShieldCheckIcon className="h-16 w-16 text-green-500" />
//               </div>
//               <h3 className="text-2xl font-bold text-gray-900 mb-2">
//                 Verify Your Identity
//             </h3>
//               <p className="text-sm text-gray-600">
//                 Enter the 6-digit code sent to your phone
//               </p>
//             </div>

//             {/* Simulated OTP for Demo */}
//             {simulatedOtp && (
//               <div className="mb-6 p-4 bg-yellow-50 border-2 border-yellow-200 rounded-xl">
//                 <p className="text-sm text-yellow-800 text-center">
//                   <span className="font-bold">🔐 Demo Mode:</span> Your OTP is{' '}
//                   <span className="font-mono font-bold text-lg text-yellow-900">
//                     {simulatedOtp}
//                   </span>
//                 </p>
//               </div>
//             )}

//             {/* OTP Input Fields */}
//             <form onSubmit={handleOtpSubmit}>
//               <div className="flex justify-center space-x-2 mb-6">
//                 {otp.map((digit, index) => (
//                   <input
//                     key={index}
//                     id={`otp-${index}`}
//                     type="text"
//                     inputMode="numeric"
//                     pattern="[0-9]*"
//                     maxLength="1"
//                     value={digit}
//                     onChange={(e) => handleOtpChange(index, e.target.value)}
//                     onKeyDown={(e) => handleOtpKeyDown(index, e)}
//                     className="w-12 h-12 text-center text-2xl font-bold border-2 border-gray-300 rounded-lg focus:border-primary-500 focus:ring-2 focus:ring-primary-500 outline-none transition-all"
//                     required
//                     disabled={loading}
//                   />
//                 ))}
//               </div>

//               {/* Error Message */}
//               {error && (
//                 <p className="text-sm text-red-600 text-center mb-4">{error}</p>
//               )}

//               {/* Action Buttons */}
//               <div className="space-y-3">
//                 <button
//                   type="submit"
//                   disabled={loading || otp.join('').length !== 6}
//                   className="w-full bg-primary-600 text-white py-3 px-4 rounded-lg hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-primary-500 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 font-medium"
//                 >
//                   {loading ? <LoadingSpinner size="small" color="white" /> : 'Verify OTP'}
//                 </button>

//                 <button
//                   type="button"
//                   onClick={handleResendOtp}
//                   className="w-full bg-gray-100 text-gray-700 py-3 px-4 rounded-lg hover:bg-gray-200 focus:outline-none focus:ring-2 focus:ring-gray-400 transition-all duration-200 font-medium"
//                   disabled={loading}
//                 >
//                   Resend OTP
//                 </button>

//                 <button
//                   type="button"
//                   onClick={() => setShowOtpModal(false)}
//                   className="w-full text-gray-500 hover:text-gray-700 text-sm"
//                   disabled={loading}
//                 >
//                   Cancel
//                 </button>
//               </div>


//               {/* Add this button right after your submit button */}
// <button
//   type="button"
//   onClick={async () => {
//     console.log('🧪 Direct login test starting...');
    
//     try {
//       const response = await fetch('http://localhost:5000/api/voters/login', {
//         method: 'POST',
//         headers: { 'Content-Type': 'application/json' },
//         body: JSON.stringify({
//           fayda_id: 'FAYDA001',
//           date_of_birth: '1990-01-01'
//         })
//       });
      
//       const data = await response.json();
//       console.log('🧪 Response:', data);
      
//       if (data.success) {
//         const token = data.data.token;
//         console.log('🧪 Token received:', token.substring(0, 50) + '...');
        
//         // Save token manually
//         localStorage.setItem('voterToken', token);
//         console.log('🧪 Token saved manually');
        
//         // Verify
//         const saved = localStorage.getItem('voterToken');
//         console.log('🧪 Verification - Token saved:', saved ? 'YES' : 'NO');
        
//         if (saved) {
//           alert('✅ Token saved successfully! Now check the debug section above - it should show ✅ Present');
//           // Force refresh of debug section by re-rendering
//           window.location.reload();
//         } else {
//           alert('❌ Failed to save token!');
//         }
//       } else {
//         alert('Login failed: ' + data.error);
//       }
//     } catch (err) {
//       console.error('🧪 Error:', err);
//       alert('Error: ' + err.message);
//     }
//   }}
//   className="w-full bg-orange-600 text-white py-3 px-4 rounded-lg hover:bg-orange-700 transition-colors font-medium mb-4"
// >
//   🧪 Direct Login Test (Saves Token)
// </button>
//             </form>


//             {/* Security Note */}
//             <p className="mt-4 text-xs text-center text-gray-500">
//               ⚡ For demo purposes, any 6-digit code will work
//             </p>
//           </div>
//         </div>
//       )}
//     </div>
//   );
// };

// export default VoterLoginPage;

import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { IdentificationIcon, CalendarIcon, ShieldCheckIcon } from '@heroicons/react/24/outline';
import LoadingSpinner from '../components/LoadingSpinner';
import toast from 'react-hot-toast';

const VoterLoginPage = () => {
  const navigate = useNavigate();
  const { voterLogin } = useAuth();
  
  const [formData, setFormData] = useState({
    fayda_id: '',
    date_of_birth: ''
  });
  const [loading, setLoading] = useState(false);
  const [showOtpModal, setShowOtpModal] = useState(false);
  const [otp, setOtp] = useState(['', '', '', '', '', '']);
  const [simulatedOtp, setSimulatedOtp] = useState('');
  const [error, setError] = useState('');
  const [rememberMe, setRememberMe] = useState(false);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
    setError('');
  };

  // Regular login using AuthContext
  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    console.log('🔐 Regular login with:', formData);
    const result = await voterLogin(formData);
    console.log('🔐 Regular login result:', result);
    
    if (result.success) {
      console.log('✅ Login successful');
      if (import.meta.env.DEV && result.data.simulated_otp) {
        setSimulatedOtp(result.data.simulated_otp);
      }
      setShowOtpModal(true);
    } else {
      setError(result.error);
    }
    setLoading(false);
  };

  // DIRECT TEST - This is the orange button function
  const directLoginTest = async () => {
    console.log('🧪 DIRECT TEST: Starting...');
    
    try {
      const response = await fetch('http://localhost:5000/api/voters/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fayda_id: 'FAYDA001',
          date_of_birth: '1990-01-01'
        })
      });
      
      const data = await response.json();
      console.log('🧪 Response:', data);
      
      if (data.success) {
        const token = data.data.token;
        console.log('🧪 Token received:', token);
        
        localStorage.setItem('voterToken', token);
        console.log('🧪 Token saved');
        
        const saved = localStorage.getItem('voterToken');
        if (saved) {
          alert('✅ TOKEN SAVED SUCCESSFULLY! Now check the debug section below.');
          // Force page to show updated token status
          window.location.reload();
        } else {
          alert('❌ Failed to save token!');
        }
      } else {
        alert('Login failed: ' + data.error);
      }
    } catch (err) {
      console.error('🧪 Error:', err);
      alert('Error: ' + err.message);
    }
  };

  // Test navigation
  const testNavigation = () => {
    console.log('🧭 Testing navigation to /vote');
    const token = localStorage.getItem('voterToken');
    console.log('Current token:', token ? 'YES' : 'NO');
    window.location.href = '/vote';
  };

  // Clear token
  const clearToken = () => {
    localStorage.removeItem('voterToken');
    console.log('🗑️ Token cleared');
    alert('Token cleared! Debug section should show ❌ Not present');
    window.location.reload();
  };

  const handleOtpChange = (index, value) => {
    if (value.length > 1) return;
    const newOtp = [...otp];
    newOtp[index] = value;
    setOtp(newOtp);
    if (value && index < 5) {
      const nextInput = document.getElementById(`otp-${index + 1}`);
      if (nextInput) nextInput.focus();
    }
  };

  const handleOtpKeyDown = (index, e) => {
    if (e.key === 'Backspace' && !otp[index] && index > 0) {
      const prevInput = document.getElementById(`otp-${index - 1}`);
      if (prevInput) prevInput.focus();
    }
  };

 const handleOtpSubmit = (e) => {
  e.preventDefault();
  const otpString = otp.join('');
  
  console.log('📱 OTP submitted:', otpString);
  
  if (otpString.length === 6) {
    console.log('📱 OTP valid, redirecting to /vote...');
    
    // Check if token exists before redirect
    const token = localStorage.getItem('voterToken');
    console.log('📱 Token before redirect:', token ? 'YES' : 'NO');
    
    if (!token) {
      console.error('📱 No token found!');
      toast.error('Please login again');
      return;
    }
    
    // Show success message
    toast.success('Login successful! Redirecting...');
    
    // Close modal
    setShowOtpModal(false);
    
    // Use multiple methods to ensure redirect works
    setTimeout(() => {
      // Method 1: React Router navigate
      navigate('/vote');
      
      // Method 2: Force redirect after a short delay if needed
      setTimeout(() => {
        if (window.location.pathname !== '/vote') {
          console.log('📱 Force redirect using window.location');
          window.location.href = '/vote';
        }
      }, 500);
    }, 500);
    
  } else {
    console.log('📱 OTP invalid - need 6 digits, got:', otpString.length);
    toast.error('Please enter 6-digit code');
    setError('Please enter a valid 6-digit OTP');
  }
};

  const handleResendOtp = () => {
    setOtp(['', '', '', '', '', '']);
    toast.success('New OTP sent!');
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-100 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full">
        <div className="text-center mb-8">
          <div className="flex justify-center mb-4">
            <ShieldCheckIcon className="h-16 w-16 text-primary-600" />
          </div>
          <h2 className="text-3xl font-extrabold text-gray-900">Voter Login</h2>
          <p className="mt-2 text-sm text-gray-600">Enter your Fayda National ID and Date of Birth</p>
        </div>

        <div className="bg-white rounded-2xl shadow-xl p-8">
          {error && (
            <div className="mb-4 bg-red-50 border-l-4 border-red-400 p-4 rounded">
              <p className="text-sm text-red-700">{error}</p>
            </div>
          )}

          {/* TEST BUTTONS SECTION - These will be visible */}
          <div className="space-y-2 mb-6">
            <button
              onClick={directLoginTest}
              className="w-full bg-orange-600 text-white py-3 px-4 rounded-lg hover:bg-orange-700 transition-colors font-medium"
            >
              🧪 DIRECT LOGIN TEST (Saves Token)
            </button>
            
            <button
              onClick={testNavigation}
              className="w-full bg-green-600 text-white py-3 px-4 rounded-lg hover:bg-green-700 transition-colors font-medium"
            >
              🧭 TEST NAVIGATION to /vote
            </button>
            
            <button
              onClick={clearToken}
              className="w-full bg-red-600 text-white py-3 px-4 rounded-lg hover:bg-red-700 transition-colors font-medium"
            >
              🗑️ CLEAR TOKEN
            </button>
          </div>

          <div className="relative my-6">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-gray-300"></div>
            </div>
            <div className="relative flex justify-center text-sm">
              <span className="px-2 bg-white text-gray-500">OR Regular Login</span>
            </div>
          </div>

          {/* Regular Login Form */}
          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label htmlFor="fayda_id" className="block text-sm font-medium text-gray-700 mb-2">
                Fayda National ID
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <IdentificationIcon className="h-5 w-5 text-gray-400" />
                </div>
                <input
                  id="fayda_id"
                  name="fayda_id"
                  type="text"
                  required
                  value={formData.fayda_id}
                  onChange={handleChange}
                  className="block w-full pl-10 pr-3 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                  placeholder="Enter your Fayda ID"
                  disabled={loading}
                />
              </div>
              <p className="mt-1 text-xs text-gray-500">Demo: Use "FAYDA001", "FAYDA002", etc.</p>
            </div>

            <div>
              <label htmlFor="date_of_birth" className="block text-sm font-medium text-gray-700 mb-2">
                Date of Birth
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <CalendarIcon className="h-5 w-5 text-gray-400" />
                </div>
                <input
                  id="date_of_birth"
                  name="date_of_birth"
                  type="date"
                  required
                  value={formData.date_of_birth}
                  onChange={handleChange}
                  className="block w-full pl-10 pr-3 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                  disabled={loading}
                />
              </div>
              <p className="mt-1 text-xs text-gray-500">Demo: Use "1990-01-01" for FAYDA001</p>
            </div>

            <div className="flex items-center justify-between">
              <div className="flex items-center">
                <input
                  id="remember_me"
                  name="remember_me"
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="h-4 w-4 text-primary-600 focus:ring-primary-500 border-gray-300 rounded"
                />
                <label htmlFor="remember_me" className="ml-2 block text-sm text-gray-700">
                  Remember me
                </label>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full flex justify-center py-3 px-4 border border-transparent rounded-lg shadow-sm text-sm font-medium text-white bg-primary-600 hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500 disabled:opacity-50"
            >
              {loading ? <LoadingSpinner size="small" color="white" /> : 'Continue to Vote'}
            </button>
          </form>

          {/* DEBUG SECTION - Shows token status */}
          <div className="mt-6 p-4 bg-gray-100 rounded-lg">
            <p className="text-sm font-medium text-gray-700 mb-2">🔍 Debug Info:</p>
            <p className="text-xs text-gray-600">
              Token in storage: {localStorage.getItem('voterToken') ? '✅ Present' : '❌ Not present'}
            </p>
            <button 
              onClick={() => {
                const token = localStorage.getItem('voterToken');
                console.log('Current token:', token ? token.substring(0, 50) + '...' : 'No token');
                alert('Token: ' + (token ? 'Present (check console)' : 'Not present'));
              }}
              className="mt-2 text-xs text-blue-600 hover:text-blue-800"
            >
              Log Token to Console
            </button>
          </div>

          <div className="mt-6 text-center">
            <button
              onClick={() => navigate('/')}
              className="text-sm text-gray-600 hover:text-primary-600 transition-colors"
            >
              ← Back to Home
            </button>
          </div>
        </div>
      </div>

      {/* OTP Modal */}
      {showOtpModal && (
        <div className="fixed inset-0 bg-gray-500 bg-opacity-75 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl max-w-md w-full p-8">
            <div className="text-center mb-6">
              <div className="flex justify-center mb-4">
                <ShieldCheckIcon className="h-16 w-16 text-green-500" />
              </div>
              <h3 className="text-2xl font-bold text-gray-900 mb-2">Verify Your Identity</h3>
              <p className="text-sm text-gray-600">Enter the 6-digit code sent to your phone</p>
            </div>

            {simulatedOtp && (
              <div className="mb-6 p-4 bg-yellow-50 border-2 border-yellow-200 rounded-xl">
                <p className="text-sm text-yellow-800 text-center">
                  <span className="font-bold">🔐 Demo Mode:</span> Your OTP is{' '}
                  <span className="font-mono font-bold text-lg text-yellow-900">{simulatedOtp}</span>
                </p>
              </div>
            )}

            <form onSubmit={handleOtpSubmit}>
              <div className="flex justify-center space-x-2 mb-6">
                {otp.map((digit, index) => (
                  <input
                    key={index}
                    id={`otp-${index}`}
                    type="text"
                    inputMode="numeric"
                    pattern="[0-9]*"
                    maxLength="1"
                    value={digit}
                    onChange={(e) => handleOtpChange(index, e.target.value)}
                    onKeyDown={(e) => handleOtpKeyDown(index, e)}
                    className="w-12 h-12 text-center text-2xl font-bold border-2 border-gray-300 rounded-lg focus:border-primary-500 focus:ring-2 focus:ring-primary-500 outline-none"
                    required
                  />
                ))}
              </div>

              <div className="space-y-3">
                <button
                  type="submit"
                  className="w-full bg-primary-600 text-white py-3 px-4 rounded-lg hover:bg-primary-700 font-medium"
                >
                  Verify OTP
                </button>
                <button
                  type="button"
                  onClick={handleResendOtp}
                  className="w-full bg-gray-100 text-gray-700 py-3 px-4 rounded-lg hover:bg-gray-200 font-medium"
                >
                  Resend OTP
                </button>
                <button
                  type="button"
                  onClick={() => setShowOtpModal(false)}
                  className="w-full text-gray-500 hover:text-gray-700 text-sm"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default VoterLoginPage;