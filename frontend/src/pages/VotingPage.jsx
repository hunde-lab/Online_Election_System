// import React, { useState, useEffect } from 'react';
// import { useNavigate } from 'react-router-dom';
// import { useAuth } from '../context/AuthContext';
// import { voterAPI } from '../services/api';
// import LoadingSpinner from '../components/LoadingSpinner';
// import { 
//   CheckCircleIcon, 
//   ShieldCheckIcon, 
//   UserGroupIcon,
//   ClockIcon,
//   ExclamationTriangleIcon
// } from '@heroicons/react/24/outline';

// const VotingPage = () => {
//   const navigate = useNavigate();
//   const { voter } = useAuth();
  
//   // State
//   const [parties, setParties] = useState([]);
//   const [selectedParty, setSelectedParty] = useState(null);
//   const [loading, setLoading] = useState(true);
//   const [voting, setVoting] = useState(false);
//   const [error, setError] = useState('');
//   const [showConfirmModal, setShowConfirmModal] = useState(false);
//   const [searchTerm, setSearchTerm] = useState('');
//   const [sortBy, setSortBy] = useState('name');

//   // Fetch parties on component mount
//   useEffect(() => {
//     fetchParties();
//   }, []);



//   // Fetch parties from API
//   const fetchParties = async () => {
//     try {
//       setLoading(true);
//       const response = await voterAPI.getParties();
//       setParties(response.data.data);
//       setError('');
//     } catch (error) {
//       setError('Failed to load parties. Please try again.');
//       console.error('Error fetching parties:', error);
//     } finally {
//       setLoading(false);
//     }
//   };

//   // Handle party selection
//   const handlePartySelect = (party) => {
//     setSelectedParty(party);
//     setShowConfirmModal(true);
//   };

//   // Handle vote submission
//   const handleVote = async () => {
//     if (!selectedParty) return;
    
//     setVoting(true);
//     setError('');

//     try {
//       await voterAPI.castVote(selectedParty.id);
//       setShowConfirmModal(false);
//       navigate('/vote/success');
//     } catch (error) {
//       setError(error.response?.data?.error || 'Failed to cast vote. Please try again.');
//       setShowConfirmModal(false);
//     } finally {
//       setVoting(false);
//     }
//   };

//   // Filter parties based on search
//   const filteredParties = parties.filter(party =>
//     party.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
//     party.leader.toLowerCase().includes(searchTerm.toLowerCase())
//   );

//   // Sort parties
//   const sortedParties = [...filteredParties].sort((a, b) => {
//     if (sortBy === 'name') {
//       return a.name.localeCompare(b.name);
//     } else if (sortBy === 'leader') {
//       return a.leader.localeCompare(b.leader);
//     }
//     return 0;
//   });

//   // Loading state
//   if (loading) {
//     return (
//       <div className="min-h-screen flex items-center justify-center">
//         <div className="text-center">
//           <LoadingSpinner size="large" />
//           <p className="mt-4 text-gray-600">Loading parties...</p>
//         </div>
//       </div>
//     );
//   }

//   return (
//     <div className="min-h-screen bg-gray-50 py-8 px-4 sm:px-6 lg:px-8">
//       <div className="max-w-7xl mx-auto">
//         {/* Header Section */}
//         <div className="text-center mb-8">
//           <div className="flex justify-center mb-4">
//             <div className="bg-primary-100 p-3 rounded-full">
//               <UserGroupIcon className="h-12 w-12 text-primary-600" />
//             </div>
//           </div>
//           <h1 className="text-4xl font-bold text-gray-900 mb-2">
//             Cast Your Vote
//           </h1>
//           <p className="text-lg text-gray-600">
//             Welcome, <span className="font-semibold text-primary-600">{voter?.name}</span>
//           </p>
          
//           {/* Security Badge */}
//           <div className="mt-4 inline-flex items-center px-4 py-2 bg-green-100 rounded-full">
//             <ShieldCheckIcon className="h-5 w-5 text-green-600 mr-2" />
//             <span className="text-green-800 font-medium">
//               Your vote is secure and anonymous
//             </span>
//           </div>
//         </div>

//         {/* Error Message */}
//         {error && (
//           <div className="mb-6 bg-red-50 border-l-4 border-red-400 p-4 rounded-lg">
//             <div className="flex">
//               <ExclamationTriangleIcon className="h-5 w-5 text-red-400" />
//               <p className="ml-3 text-sm text-red-700">{error}</p>
//             </div>
//           </div>
//         )}

//         {/* Search and Filter Bar */}
//         <div className="mb-8 flex flex-col sm:flex-row gap-4">
//           <div className="flex-1">
//             <input
//               type="text"
//               placeholder="Search parties or leaders..."
//               value={searchTerm}
//               onChange={(e) => setSearchTerm(e.target.value)}
//               className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
//             />
//           </div>
//           <div className="sm:w-48">
//             <select
//               value={sortBy}
//               onChange={(e) => setSortBy(e.target.value)}
//               className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
//             >
//               <option value="name">Sort by Name</option>
//               <option value="leader">Sort by Leader</option>
//             </select>
//           </div>
//         </div>

//         {/* Parties Grid */}
//         {sortedParties.length === 0 ? (
//           <div className="text-center py-12">
//             <p className="text-gray-500 text-lg">No parties found matching your search.</p>
//           </div>
//         ) : (
//           <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
//             {sortedParties.map((party) => (
//               <div
//                 key={party.id}
//                 className="bg-white rounded-xl shadow-md hover:shadow-xl transition-all duration-300 overflow-hidden cursor-pointer transform hover:-translate-y-1 group"
//                 style={{ borderLeft: `8px solid ${party.color_code}` }}
//                 onClick={() => handlePartySelect(party)}
//               >
//                 <div className="p-6">
//                   <div className="flex items-start justify-between">
//                     <div className="flex-1">
//                       <h3 className="text-2xl font-bold text-gray-900 mb-2 group-hover:text-primary-600 transition-colors">
//                         {party.name}
//                       </h3>
//                       <p className="text-gray-600 mb-3">
//                         <span className="font-medium">Leader:</span> {party.leader}
//                       </p>
                      
//                       {/* Party Details */}
//                       <div className="space-y-2 mt-4">
//                         {party.symbol && (
//                           <div className="flex items-center text-sm text-gray-500">
//                             <span className="font-medium w-20">Symbol:</span>
//                             <span className="ml-2">{party.symbol}</span>
//                           </div>
//                         )}
//                         {party.founded_year && (
//                           <div className="flex items-center text-sm text-gray-500">
//                             <span className="font-medium w-20">Founded:</span>
//                             <span className="ml-2">{party.founded_year}</span>
//                           </div>
//                         )}
//                         {party.description && (
//                           <div className="flex items-start text-sm text-gray-500">
//                             <span className="font-medium w-20">About:</span>
//                             <span className="ml-2">{party.description.substring(0, 100)}...</span>
//                           </div>
//                         )}
//                       </div>
//                     </div>
                    
//                     {/* Party Icon/Color */}
//                     <div 
//                       className="w-16 h-16 rounded-full flex items-center justify-center text-white font-bold text-2xl shadow-lg"
//                       style={{ backgroundColor: party.color_code }}
//                     >
//                       {party.name.charAt(0)}
//                     </div>
//                   </div>

//                   {/* Vote Button */}
//                   <button
//                     onClick={(e) => {
//                       e.stopPropagation();
//                       handlePartySelect(party);
//                     }}
//                     className="mt-6 w-full bg-primary-600 text-white py-3 px-4 rounded-lg hover:bg-primary-700 transition-colors focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2 font-medium"
//                   >
//                     Vote for {party.name}
//                   </button>
//                 </div>
//               </div>
//             ))}
//           </div>
//         )}

//         {/* Voting Instructions */}
//         <div className="mt-8 bg-blue-50 rounded-lg p-4">
//           <div className="flex items-start">
//             <div className="flex-shrink-0">
//               <ClockIcon className="h-5 w-5 text-blue-400" />
//             </div>
//             <div className="ml-3">
//               <h3 className="text-sm font-medium text-blue-800">Important Information</h3>
//               <div className="mt-2 text-sm text-blue-700">
//                 <ul className="list-disc list-inside space-y-1">
//                   <li>You can only vote once - please choose carefully</li>
//                   <li>Your vote is anonymous and secure</li>
//                   <li>Click on any party card to see more details</li>
//                   <li>Confirm your choice in the popup dialog</li>
//                 </ul>
//               </div>
//             </div>
//           </div>
//         </div>
//       </div>

//       {/* Confirmation Modal */}
//       {showConfirmModal && selectedParty && (
//         <div className="fixed inset-0 bg-gray-500 bg-opacity-75 flex items-center justify-center p-4 z-50">
//           <div className="bg-white rounded-2xl max-w-md w-full p-8 transform transition-all animate-slide-up">
//             {/* Modal Header */}
//             <div className="text-center mb-6">
//               <div className="flex justify-center mb-4">
//                 <div 
//                   className="w-20 h-20 rounded-full flex items-center justify-center text-white font-bold text-3xl"
//                   style={{ backgroundColor: selectedParty.color_code }}
//                 >
//                   {selectedParty.name.charAt(0)}
//                 </div>
//               </div>
//               <h3 className="text-2xl font-bold text-gray-900 mb-2">
//                 Confirm Your Vote
//               </h3>
//               <p className="text-gray-600">
//                 You are about to vote for:
//               </p>
//               <p className="text-2xl font-bold text-primary-600 mt-2">
//                 {selectedParty.name}
//               </p>
//             </div>

//             {/* Party Details */}
//             <div className="bg-gray-50 rounded-lg p-4 mb-6">
//               <div className="space-y-2">
//                 <p className="text-sm">
//                   <span className="font-medium text-gray-700">Leader:</span>{' '}
//                   <span className="text-gray-900">{selectedParty.leader}</span>
//                 </p>
//                 {selectedParty.symbol && (
//                   <p className="text-sm">
//                     <span className="font-medium text-gray-700">Symbol:</span>{' '}
//                     <span className="text-gray-900">{selectedParty.symbol}</span>
//                   </p>
//                 )}
//                 {selectedParty.founded_year && (
//                   <p className="text-sm">
//                     <span className="font-medium text-gray-700">Founded:</span>{' '}
//                     <span className="text-gray-900">{selectedParty.founded_year}</span>
//                   </p>
//                 )}
//               </div>
//             </div>

//             {/* Warning Message */}
//             <div className="bg-yellow-50 border-l-4 border-yellow-400 p-4 mb-6 rounded-lg">
//               <div className="flex">
//                 <ExclamationTriangleIcon className="h-5 w-5 text-yellow-400" />
//                 <p className="ml-3 text-sm text-yellow-700">
//                   <span className="font-medium">Warning!</span> This action cannot be undone. 
//                   You cannot change your vote after confirmation.
//                 </p>
//               </div>
//             </div>

//             {/* Action Buttons */}
//             <div className="flex space-x-3">
//               <button
//                 onClick={handleVote}
//                 disabled={voting}
//                 className="flex-1 bg-green-600 text-white px-4 py-3 rounded-lg hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-green-500 disabled:opacity-50 transition-all duration-200 font-medium"
//               >
//                 {voting ? <LoadingSpinner size="small" color="white" /> : '✓ Yes, Confirm Vote'}
//               </button>
//               <button
//                 onClick={() => setShowConfirmModal(false)}
//                 disabled={voting}
//                 className="flex-1 bg-gray-200 text-gray-800 px-4 py-3 rounded-lg hover:bg-gray-300 focus:outline-none focus:ring-2 focus:ring-gray-400 transition-all duration-200 font-medium"
//               >
//                 ✗ Cancel
//               </button>
//             </div>

//             {/* Security Note */}
//             <p className="mt-4 text-xs text-center text-gray-500">
//               🔒 Your vote will be encrypted and stored anonymously
//             </p>
//           </div>
//         </div>
//       )}
//     </div>
//   );
// };

// export default VotingPage;

import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { voterAPI } from '../services/api';
import LoadingSpinner from '../components/LoadingSpinner';
import { 
  CheckCircleIcon, 
  ShieldCheckIcon, 
  UserGroupIcon,
  ClockIcon,
  ExclamationTriangleIcon
} from '@heroicons/react/24/outline';

const VotingPage = () => {
  const navigate = useNavigate();
  const { voter } = useAuth();
  
  // State
  const [parties, setParties] = useState([]);
  const [selectedParty, setSelectedParty] = useState(null);
  const [loading, setLoading] = useState(true);
  const [voting, setVoting] = useState(false);
  const [error, setError] = useState('');
  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [sortBy, setSortBy] = useState('name');

  // Fetch parties on component mount
  useEffect(() => {
    fetchParties();
  }, []);

  // Fetch parties from API
  const fetchParties = async () => {
    try {
      setLoading(true);
      const response = await voterAPI.getParties();
      setParties(response.data.data);
      setError('');
    } catch (error) {
      setError('Failed to load parties. Please try again.');
      console.error('Error fetching parties:', error);
    } finally {
      setLoading(false);
    }
  };

  // Handle party selection
  const handlePartySelect = (party) => {
    setSelectedParty(party);
    setShowConfirmModal(true);
  };

  // Handle vote submission
  const handleVote = async () => {
    if (!selectedParty) return;
    
    setVoting(true);
    setError('');

    try {
      await voterAPI.castVote(selectedParty.id);
      setShowConfirmModal(false);
      navigate('/vote/success');
    } catch (error) {
      setError(error.response?.data?.error || 'Failed to cast vote. Please try again.');
      setShowConfirmModal(false);
    } finally {
      setVoting(false);
    }
  };

  // Filter parties based on search
  const filteredParties = parties.filter(party =>
    party.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    party.leader.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // Sort parties
  const sortedParties = [...filteredParties].sort((a, b) => {
    if (sortBy === 'name') {
      return a.name.localeCompare(b.name);
    } else if (sortBy === 'leader') {
      return a.leader.localeCompare(b.leader);
    }
    return 0;
  });

  // Loading state
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <LoadingSpinner size="large" />
          <p className="mt-4 text-gray-600">Loading parties...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        {/* Header Section */}
        <div className="text-center mb-8">
          <div className="flex justify-center mb-4">
            <div className="bg-primary-100 p-3 rounded-full">
              <UserGroupIcon className="h-12 w-12 text-primary-600" />
            </div>
          </div>
          <h1 className="text-4xl font-bold text-gray-900 mb-2">
            Cast Your Vote
          </h1>
          <p className="text-lg text-gray-600">
            Welcome, <span className="font-semibold text-primary-600">{voter?.name}</span>
          </p>
          
          {/* Security Badge */}
          <div className="mt-4 inline-flex items-center px-4 py-2 bg-green-100 rounded-full">
            <ShieldCheckIcon className="h-5 w-5 text-green-600 mr-2" />
            <span className="text-green-800 font-medium">
              Your vote is secure and anonymous
            </span>
          </div>
        </div>

        {/* Error Message */}
        {error && (
          <div className="mb-6 bg-red-50 border-l-4 border-red-400 p-4 rounded-lg">
            <div className="flex">
              <ExclamationTriangleIcon className="h-5 w-5 text-red-400" />
              <p className="ml-3 text-sm text-red-700">{error}</p>
            </div>
          </div>
        )}

        {/* Search and Filter Bar */}
        <div className="mb-8 flex flex-col sm:flex-row gap-4">
          <div className="flex-1">
            <input
              type="text"
              placeholder="Search parties or leaders..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
            />
          </div>
          <div className="sm:w-48">
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
            >
              <option value="name">Sort by Name</option>
              <option value="leader">Sort by Leader</option>
            </select>
          </div>
        </div>

        {/* Parties Grid */}
        {sortedParties.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-gray-500 text-lg">No parties found matching your search.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {sortedParties.map((party) => (
              <div
                key={party.id}
                className="bg-white rounded-xl shadow-md hover:shadow-xl transition-all duration-300 overflow-hidden cursor-pointer transform hover:-translate-y-1 group"
                style={{ borderLeft: `8px solid ${party.color_code}` }}
                onClick={() => handlePartySelect(party)}
              >
                <div className="p-6">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <h3 className="text-2xl font-bold text-gray-900 mb-2 group-hover:text-primary-600 transition-colors">
                        {party.name}
                      </h3>
                      <p className="text-gray-600 mb-3">
                        <span className="font-medium">Leader:</span> {party.leader}
                      </p>
                      
                      {/* Party Details */}
                      <div className="space-y-2 mt-4">
                        {party.symbol && (
                          <div className="flex items-center text-sm text-gray-500">
                            <span className="font-medium w-20">Symbol:</span>
                            <span className="ml-2">{party.symbol}</span>
                          </div>
                        )}
                        {party.founded_year && (
                          <div className="flex items-center text-sm text-gray-500">
                            <span className="font-medium w-20">Founded:</span>
                            <span className="ml-2">{party.founded_year}</span>
                          </div>
                        )}
                        {party.description && (
                          <div className="flex items-start text-sm text-gray-500">
                            <span className="font-medium w-20">About:</span>
                            <span className="ml-2">{party.description.substring(0, 100)}...</span>
                          </div>
                        )}
                      </div>
                    </div>
                    
                    {/* Party Icon/Color */}
                    <div 
                      className="w-16 h-16 rounded-full flex items-center justify-center text-white font-bold text-2xl shadow-lg"
                      style={{ backgroundColor: party.color_code }}
                    >
                      {party.name.charAt(0)}
                    </div>
                  </div>

                  {/* Vote Button */}
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      handlePartySelect(party);
                    }}
                    className="mt-6 w-full bg-primary-600 text-white py-3 px-4 rounded-lg hover:bg-primary-700 transition-colors focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2 font-medium"
                  >
                    Vote for {party.name}
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Voting Instructions */}
        <div className="mt-8 bg-blue-50 rounded-lg p-4">
          <div className="flex items-start">
            <div className="flex-shrink-0">
              <ClockIcon className="h-5 w-5 text-blue-400" />
            </div>
            <div className="ml-3">
              <h3 className="text-sm font-medium text-blue-800">Important Information</h3>
              <div className="mt-2 text-sm text-blue-700">
                <ul className="list-disc list-inside space-y-1">
                  <li>You can only vote once - please choose carefully</li>
                  <li>Your vote is anonymous and secure</li>
                  <li>Click on any party card to see more details</li>
                  <li>Confirm your choice in the popup dialog</li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Confirmation Modal */}
      {showConfirmModal && selectedParty && (
        <div className="fixed inset-0 bg-gray-500 bg-opacity-75 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl max-w-md w-full p-8 transform transition-all animate-slide-up">
            {/* Modal Header */}
            <div className="text-center mb-6">
              <div className="flex justify-center mb-4">
                <div 
                  className="w-20 h-20 rounded-full flex items-center justify-center text-white font-bold text-3xl"
                  style={{ backgroundColor: selectedParty.color_code }}
                >
                  {selectedParty.name.charAt(0)}
                </div>
              </div>
              <h3 className="text-2xl font-bold text-gray-900 mb-2">
                Confirm Your Vote
              </h3>
              <p className="text-gray-600">
                You are about to vote for:
              </p>
              <p className="text-2xl font-bold text-primary-600 mt-2">
                {selectedParty.name}
              </p>
            </div>

            {/* Party Details */}
            <div className="bg-gray-50 rounded-lg p-4 mb-6">
              <div className="space-y-2">
                <p className="text-sm">
                  <span className="font-medium text-gray-700">Leader:</span>{' '}
                  <span className="text-gray-900">{selectedParty.leader}</span>
                </p>
                {selectedParty.symbol && (
                  <p className="text-sm">
                    <span className="font-medium text-gray-700">Symbol:</span>{' '}
                    <span className="text-gray-900">{selectedParty.symbol}</span>
                  </p>
                )}
                {selectedParty.founded_year && (
                  <p className="text-sm">
                    <span className="font-medium text-gray-700">Founded:</span>{' '}
                    <span className="text-gray-900">{selectedParty.founded_year}</span>
                  </p>
                )}
              </div>
            </div>

            {/* Warning Message */}
            <div className="bg-yellow-50 border-l-4 border-yellow-400 p-4 mb-6 rounded-lg">
              <div className="flex">
                <ExclamationTriangleIcon className="h-5 w-5 text-yellow-400" />
                <p className="ml-3 text-sm text-yellow-700">
                  <span className="font-medium">Warning!</span> This action cannot be undone. 
                  You cannot change your vote after confirmation.
                </p>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex space-x-3">
              <button
                onClick={handleVote}
                disabled={voting}
                className="flex-1 bg-green-600 text-white px-4 py-3 rounded-lg hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-green-500 disabled:opacity-50 transition-all duration-200 font-medium"
              >
                {voting ? <LoadingSpinner size="small" color="white" /> : '✓ Yes, Confirm Vote'}
              </button>
              <button
                onClick={() => setShowConfirmModal(false)}
                disabled={voting}
                className="flex-1 bg-gray-200 text-gray-800 px-4 py-3 rounded-lg hover:bg-gray-300 focus:outline-none focus:ring-2 focus:ring-gray-400 transition-all duration-200 font-medium"
              >
                ✗ Cancel
              </button>
            </div>

            {/* Security Note */}
            <p className="mt-4 text-xs text-center text-gray-500">
              🔒 Your vote will be encrypted and stored anonymously
            </p>
          </div>
        </div>
      )}
    </div>
  );
};

export default VotingPage;