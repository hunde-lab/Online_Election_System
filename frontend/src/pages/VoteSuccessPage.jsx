// import React, { useEffect, useState } from 'react';
// import { useNavigate } from 'react-router-dom';
// import { CheckCircleIcon, DocumentTextIcon, ShareIcon, HomeIcon } from '@heroicons/react/24/outline';

// const VoteSuccessPage = () => {
//   const navigate = useNavigate();
//   const [voteHash, setVoteHash] = useState('');
//   const [showConfetti, setShowConfetti] = useState(true);

//   useEffect(() => {
//     // Generate a random vote hash for display
//     const hash = '0x' + Array.from({length: 40}, () => 
//       Math.floor(Math.random() * 16).toString(16)
//     ).join('');
//     setVoteHash(hash);

//     // Trigger confetti effect
//     if (showConfetti) {
//       const duration = 3 * 1000;
//       const animationEnd = Date.now() + duration;
      
//       const randomInRange = (min, max) => {
//         return Math.random() * (max - min) + min;
//       };

//       const runAnimation = () => {
//         const timeLeft = animationEnd - Date.now();
        
//         if (timeLeft <= 0) {
//           setShowConfetti(false);
//           return;
//         }

//         // Launch confetti from random positions
//         for (let i = 0; i < 3; i++) {
//           setTimeout(() => {
//             // Simple confetti simulation with colored divs
//             const colors = ['#f00', '#0f0', '#00f', '#ff0', '#f0f', '#0ff'];
//             const color = colors[Math.floor(Math.random() * colors.length)];
            
//             // You can add actual confetti library here
//             console.log('🎉 Confetti!', color);
//           }, i * 100);
//         }

//         requestAnimationFrame(runAnimation);
//       };

//       runAnimation();
//     }

//     // You can install and use actual confetti library:
//     // npm install canvas-confetti
//     // import confetti from 'canvas-confetti';
//     // confetti({particleCount: 100, spread: 70, origin: { y: 0.6 }});
//   }, [showConfetti]);

//   const handleShare = async () => {
//     const shareData = {
//       title: 'I just voted!',
//       text: 'I participated in the online election. Your voice matters! 🗳️',
//       url: window.location.origin
//     };

//     try {
//       if (navigator.share) {
//         await navigator.share(shareData);
//       } else {
//         await navigator.clipboard.writeText(window.location.origin);
//         alert('Link copied to clipboard!');
//       }
//     } catch (err) {
//       console.log('Share cancelled:', err);
//     }
//   };

//   return (
//     <div className="min-h-screen bg-gradient-to-b from-green-50 to-blue-50 py-12 px-4 sm:px-6 lg:px-8">
//       <div className="max-w-3xl mx-auto">
//         {/* Success Card */}
//         <div className="bg-white rounded-3xl shadow-2xl overflow-hidden transform transition-all animate-slide-up">
//           {/* Success Header */}
//           <div className="bg-green-600 p-8 text-center relative overflow-hidden">
//             <div className="absolute inset-0 bg-white opacity-10"></div>
//             <div className="relative">
//               <div className="flex justify-center mb-4">
//                 <div className="bg-white rounded-full p-4 animate-bounce-slow">
//                   <CheckCircleIcon className="h-20 w-20 text-green-600" />
//                 </div>
//               </div>
//               <h1 className="text-4xl font-bold text-white mb-2">
//                 Vote Cast Successfully!
//               </h1>
//               <p className="text-green-100 text-lg">
//                 Thank you for participating in the democratic process
//               </p>
//             </div>
//           </div>

//           {/* Content */}
//           <div className="p-8 space-y-8">
//             {/* Vote Receipt Card */}
//             <div className="bg-gray-50 rounded-xl p-6 border-2 border-gray-200">
//               <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
//                 <DocumentTextIcon className="h-5 w-5 text-primary-600 mr-2" />
//                 Your Vote Receipt (Demo)
//               </h3>
              
//               <div className="bg-gray-900 rounded-lg p-4 font-mono text-sm">
//                 <div className="flex items-center space-x-2 text-green-400 mb-2">
//                   <span className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></span>
//                   <span>Vote Transaction Hash</span>
//                 </div>
//                 <code className="text-gray-300 break-all">
//                   {voteHash}
//                 </code>
//               </div>

//               <p className="text-xs text-gray-500 mt-3">
//                 ⚡ This hash proves your vote was recorded. Keep it for verification (demo only).
//               </p>
//             </div>

//             {/* Important Information */}
//             <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
//               <div className="bg-blue-50 rounded-lg p-4 border border-blue-200">
//                 <h4 className="font-medium text-blue-800 mb-2">🔒 Vote Privacy</h4>
//                 <p className="text-sm text-blue-700">
//                   Your vote is completely anonymous. We only track that you voted, not who you voted for.
//                 </p>
//               </div>

//               <div className="bg-purple-50 rounded-lg p-4 border border-purple-200">
//                 <h4 className="font-medium text-purple-800 mb-2">📊 Live Results</h4>
//                 <p className="text-sm text-purple-700">
//                   Watch the election results update in real-time on our results page.
//                 </p>
//               </div>

//               <div className="bg-green-50 rounded-lg p-4 border border-green-200">
//                 <h4 className="font-medium text-green-800 mb-2">✅ One Person, One Vote</h4>
//                 <p className="text-sm text-green-700">
//                   You cannot vote again. The system prevents duplicate voting.
//                 </p>
//               </div>

//               <div className="bg-yellow-50 rounded-lg p-4 border border-yellow-200">
//                 <h4 className="font-medium text-yellow-800 mb-2">⏰ Election Status</h4>
//                 <p className="text-sm text-yellow-700">
//                   You can still view results even after voting.
//                 </p>
//               </div>
//             </div>

//             {/* Action Buttons */}
//             <div className="flex flex-col sm:flex-row gap-4 pt-4">
//               <button
//                 onClick={() => navigate('/results')}
//                 className="flex-1 bg-primary-600 text-white px-6 py-4 rounded-xl hover:bg-primary-700 transition-all duration-200 transform hover:scale-105 font-medium text-lg flex items-center justify-center"
//               >
//                 <span>📊 View Live Results</span>
//               </button>

//               <button
//                 onClick={() => navigate('/')}
//                 className="flex-1 bg-gray-100 text-gray-700 px-6 py-4 rounded-xl hover:bg-gray-200 transition-all duration-200 transform hover:scale-105 font-medium text-lg flex items-center justify-center"
//               >
//                 <HomeIcon className="h-5 w-5 mr-2" />
//                 <span>Return Home</span>
//               </button>
//             </div>

//             {/* Share Button */}
//             <div className="text-center">
//               <button
//                 onClick={handleShare}
//                 className="inline-flex items-center text-gray-600 hover:text-primary-600 transition-colors"
//               >
//                 <ShareIcon className="h-5 w-5 mr-2" />
//                 Share that you voted
//               </button>
//             </div>

//             {/* Social Proof */}
//             <div className="text-center text-sm text-gray-500 pt-4 border-t">
//               <p>🎉 Thank you for being part of democracy!</p>
//               <p className="text-xs mt-1">Total voters have made their voices heard today</p>
//             </div>
//           </div>
//         </div>

//         {/* Decorative Elements */}
//         <div className="mt-8 text-center text-gray-500 text-sm">
//           <p>This is a demo project for portfolio purposes. Not a real election.</p>
//         </div>
//       </div>
//     </div>
//   );
// };

// export default VoteSuccessPage;

import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { CheckCircleIcon, DocumentTextIcon, ShareIcon, HomeIcon } from '@heroicons/react/24/outline';

const VoteSuccessPage = () => {
  const navigate = useNavigate();
  const [voteHash, setVoteHash] = useState('');
  const [showConfetti, setShowConfetti] = useState(true);

  useEffect(() => {
    // Generate a random vote hash for display
    const hash = '0x' + Array.from({length: 40}, () => 
      Math.floor(Math.random() * 16).toString(16)
    ).join('');
    setVoteHash(hash);

    // Trigger confetti effect
    if (showConfetti) {
      const duration = 3 * 1000;
      const animationEnd = Date.now() + duration;
      
      const randomInRange = (min, max) => {
        return Math.random() * (max - min) + min;
      };

      const runAnimation = () => {
        const timeLeft = animationEnd - Date.now();
        
        if (timeLeft <= 0) {
          setShowConfetti(false);
          return;
        }

        // Launch confetti from random positions
        for (let i = 0; i < 3; i++) {
          setTimeout(() => {
            // Simple confetti simulation with colored divs
            const colors = ['#f00', '#0f0', '#00f', '#ff0', '#f0f', '#0ff'];
            const color = colors[Math.floor(Math.random() * colors.length)];
            
            // You can add actual confetti library here
            console.log('🎉 Confetti!', color);
          }, i * 100);
        }

        requestAnimationFrame(runAnimation);
      };

      runAnimation();
    }

    // You can install and use actual confetti library:
    // npm install canvas-confetti
    // import confetti from 'canvas-confetti';
    // confetti({particleCount: 100, spread: 70, origin: { y: 0.6 }});
  }, [showConfetti]);

  const handleShare = async () => {
    const shareData = {
      title: 'I just voted!',
      text: 'I participated in the online election. Your voice matters! 🗳️',
      url: window.location.origin
    };

    try {
      if (navigator.share) {
        await navigator.share(shareData);
      } else {
        await navigator.clipboard.writeText(window.location.origin);
        alert('Link copied to clipboard!');
      }
    } catch (err) {
      console.log('Share cancelled:', err);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-green-50 to-blue-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-3xl mx-auto">
        {/* Success Card */}
        <div className="bg-white rounded-3xl shadow-2xl overflow-hidden transform transition-all animate-slide-up">
          {/* Success Header */}
          <div className="bg-green-600 p-8 text-center relative overflow-hidden">
            <div className="absolute inset-0 bg-white opacity-10"></div>
            <div className="relative">
              <div className="flex justify-center mb-4">
                <div className="bg-white rounded-full p-4 animate-bounce-slow">
                  <CheckCircleIcon className="h-20 w-20 text-green-600" />
                </div>
              </div>
              <h1 className="text-4xl font-bold text-white mb-2">
                Vote Cast Successfully!
              </h1>
              <p className="text-green-100 text-lg">
                Thank you for participating in the democratic process
              </p>
            </div>
          </div>

          {/* Content */}
          <div className="p-8 space-y-8">
            {/* Vote Receipt Card */}
            <div className="bg-gray-50 rounded-xl p-6 border-2 border-gray-200">
              <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                <DocumentTextIcon className="h-5 w-5 text-primary-600 mr-2" />
                Your Vote Receipt (Demo)
              </h3>
              
              <div className="bg-gray-900 rounded-lg p-4 font-mono text-sm">
                <div className="flex items-center space-x-2 text-green-400 mb-2">
                  <span className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></span>
                  <span>Vote Transaction Hash</span>
                </div>
                <code className="text-gray-300 break-all">
                  {voteHash}
                </code>
              </div>

              <p className="text-xs text-gray-500 mt-3">
                ⚡ This hash proves your vote was recorded. Keep it for verification (demo only).
              </p>
            </div>

            {/* Important Information */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="bg-blue-50 rounded-lg p-4 border border-blue-200">
                <h4 className="font-medium text-blue-800 mb-2">🔒 Vote Privacy</h4>
                <p className="text-sm text-blue-700">
                  Your vote is completely anonymous. We only track that you voted, not who you voted for.
                </p>
              </div>

              <div className="bg-purple-50 rounded-lg p-4 border border-purple-200">
                <h4 className="font-medium text-purple-800 mb-2">📊 Live Results</h4>
                <p className="text-sm text-purple-700">
                  Watch the election results update in real-time on our results page.
                </p>
              </div>

              <div className="bg-green-50 rounded-lg p-4 border border-green-200">
                <h4 className="font-medium text-green-800 mb-2">✅ One Person, One Vote</h4>
                <p className="text-sm text-green-700">
                  You cannot vote again. The system prevents duplicate voting.
                </p>
              </div>

              <div className="bg-yellow-50 rounded-lg p-4 border border-yellow-200">
                <h4 className="font-medium text-yellow-800 mb-2">⏰ Election Status</h4>
                <p className="text-sm text-yellow-700">
                  You can still view results even after voting.
                </p>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex flex-col sm:flex-row gap-4 pt-4">
              <button
                onClick={() => navigate('/results')}
                className="flex-1 bg-primary-600 text-white px-6 py-4 rounded-xl hover:bg-primary-700 transition-all duration-200 transform hover:scale-105 font-medium text-lg flex items-center justify-center"
              >
                <span>📊 View Live Results</span>
              </button>

              <button
                onClick={() => navigate('/')}
                className="flex-1 bg-gray-100 text-gray-700 px-6 py-4 rounded-xl hover:bg-gray-200 transition-all duration-200 transform hover:scale-105 font-medium text-lg flex items-center justify-center"
              >
                <HomeIcon className="h-5 w-5 mr-2" />
                <span>Return Home</span>
              </button>
            </div>

            {/* Share Button */}
            <div className="text-center">
              <button
                onClick={handleShare}
                className="inline-flex items-center text-gray-600 hover:text-primary-600 transition-colors"
              >
                <ShareIcon className="h-5 w-5 mr-2" />
                Share that you voted
              </button>
            </div>

            {/* Social Proof */}
            <div className="text-center text-sm text-gray-500 pt-4 border-t">
              <p>🎉 Thank you for being part of democracy!</p>
              <p className="text-xs mt-1">Total voters have made their voices heard today</p>
            </div>
          </div>
        </div>

        {/* Decorative Elements */}
        <div className="mt-8 text-center text-gray-500 text-sm">
          <p>This is a demo project for portfolio purposes. Not a real election.</p>
        </div>
      </div>
    </div>
  );
};

export default VoteSuccessPage;