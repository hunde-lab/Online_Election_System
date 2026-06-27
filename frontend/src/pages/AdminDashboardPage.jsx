import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { adminAPI } from '../services/api';
import LoadingSpinner from '../components/LoadingSpinner';
import {
  ChartBarIcon,
  UserGroupIcon,
  BuildingOfficeIcon,
  CalendarIcon,
  PlusCircleIcon,
  PencilIcon,
  TrashIcon,
  PowerIcon,
  EyeIcon,
  CheckCircleIcon,
  XCircleIcon
} from '@heroicons/react/24/outline';
import { toast } from 'react-hot-toast';

const AdminDashboardPage = () => {
  const navigate = useNavigate();
  const { admin, adminLogout } = useAuth();
  
  const [activeTab, setActiveTab] = useState('overview');
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState(null);
  const [parties, setParties] = useState([]);
  const [voters, setVoters] = useState([]);
  const [electionStatus, setElectionStatus] = useState(null);
  
  // Form states
  const [showPartyModal, setShowPartyModal] = useState(false);
  const [editingParty, setEditingParty] = useState(null);
  const [partyForm, setPartyForm] = useState({
    name: '',
    symbol: '',
    leader: '',
    founded_year: '',
    description: '',
    color_code: '#3B82F6'
  });
  const [formLoading, setFormLoading] = useState(false);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [statsRes, partiesRes, votersRes, statusRes] = await Promise.all([
        adminAPI.getStats(),
        adminAPI.getParties(),
        adminAPI.getVoters(),
        adminAPI.getElectionStatus()
      ]);
      
      setStats(statsRes.data.data);
      setParties(partiesRes.data.data);
      setVoters(votersRes.data.data);
      setElectionStatus(statusRes.data.data);
    } catch (error) {
      console.error('Error fetching data:', error);
      toast.error('Failed to load dashboard data');
    } finally {
      setLoading(false);
    }
  };

  const handleElectionToggle = async () => {
    const newStatus = electionStatus?.status === 'OPEN' ? 'CLOSED' : 'OPEN';
    try {
      await adminAPI.updateElectionStatus(newStatus);
      toast.success(`Election ${newStatus} successfully!`);
      fetchData();
    } catch (error) {
      toast.error('Failed to update election status');
    }
  };

  const handlePartySubmit = async (e) => {
    e.preventDefault();
    setFormLoading(true);
    
    try {
      if (editingParty) {
        await adminAPI.updateParty(editingParty.id, partyForm);
        toast.success('Party updated successfully!');
      } else {
        await adminAPI.createParty(partyForm);
        toast.success('Party created successfully!');
      }
      setShowPartyModal(false);
      setEditingParty(null);
      setPartyForm({
        name: '',
        symbol: '',
        leader: '',
        founded_year: '',
        description: '',
        color_code: '#3B82F6'
      });
      fetchData();
    } catch (error) {
      toast.error(error.response?.data?.error || 'Failed to save party');
    } finally {
      setFormLoading(false);
    }
  };

  const handleEditParty = (party) => {
    setEditingParty(party);
    setPartyForm({
      name: party.name,
      symbol: party.symbol,
      leader: party.leader,
      founded_year: party.founded_year || '',
      description: party.description || '',
      color_code: party.color_code || '#3B82F6'
    });
    setShowPartyModal(true);
  };

  const handleDeleteParty = async (partyId, partyName) => {
    if (window.confirm(`Are you sure you want to delete "${partyName}"? This cannot be undone.`)) {
      try {
        await adminAPI.deleteParty(partyId);
        toast.success('Party deleted successfully!');
        fetchData();
      } catch (error) {
        toast.error(error.response?.data?.error || 'Failed to delete party');
      }
    }
  };

  const statsCards = [
    {
      title: 'Total Voters',
      value: stats?.overview?.total_voters || 0,
      icon: UserGroupIcon,
      color: 'bg-blue-500'
    },
    {
      title: 'Votes Cast',
      value: stats?.overview?.total_votes || 0,
      icon: ChartBarIcon,
      color: 'bg-green-500'
    },
    {
      title: 'Turnout',
      value: `${stats?.overview?.voter_turnout || 0}%`,
      icon: ChartBarIcon,
      color: 'bg-purple-500'
    },
    {
      title: 'Parties',
      value: parties.length,
      icon: BuildingOfficeIcon,
      color: 'bg-orange-500'
    }
  ];

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <LoadingSpinner size="large" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Admin Dashboard</h1>
            <p className="text-gray-600 mt-1">Welcome back, {admin?.username}</p>
          </div>
          <button
            onClick={adminLogout}
            className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
          >
            Logout
          </button>
        </div>

        {/* Election Control Banner */}
        <div className={`rounded-lg p-4 mb-8 ${electionStatus?.status === 'OPEN' ? 'bg-green-100' : 'bg-yellow-100'}`}>
          <div className="flex items-center justify-between flex-wrap gap-4">
            <div className="flex items-center">
              {electionStatus?.status === 'OPEN' ? (
                <CheckCircleIcon className="h-6 w-6 text-green-600 mr-2" />
              ) : (
                <XCircleIcon className="h-6 w-6 text-yellow-600 mr-2" />
              )}
              <span className={`font-medium ${electionStatus?.status === 'OPEN' ? 'text-green-800' : 'text-yellow-800'}`}>
                Election is currently {electionStatus?.status}
              </span>
            </div>
            <button
              onClick={handleElectionToggle}
              className={`px-4 py-2 rounded-lg text-white font-medium transition-colors flex items-center ${
                electionStatus?.status === 'OPEN' 
                  ? 'bg-red-600 hover:bg-red-700' 
                  : 'bg-green-600 hover:bg-green-700'
              }`}
            >
              <PowerIcon className="h-5 w-5 mr-2" />
              {electionStatus?.status === 'OPEN' ? 'Close Election' : 'Open Election'}
            </button>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          {statsCards.map((stat, index) => (
            <div key={index} className="bg-white rounded-xl shadow-md p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600 mb-1">{stat.title}</p>
                  <p className="text-3xl font-bold text-gray-900">{stat.value}</p>
                </div>
                <div className={`${stat.color} p-3 rounded-full`}>
                  <stat.icon className="h-6 w-6 text-white" />
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Tabs */}
        <div className="border-b border-gray-200 mb-6">
          <nav className="flex space-x-8">
            {['overview', 'parties', 'voters'].map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`py-4 px-1 border-b-2 font-medium text-sm capitalize ${
                  activeTab === tab
                    ? 'border-primary-600 text-primary-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                {tab === 'overview' && '📊 Overview'}
                {tab === 'parties' && '🏛️ Manage Parties'}
                {tab === 'voters' && '👥 Voters List'}
              </button>
            ))}
          </nav>
        </div>

        {/* Overview Tab */}
        {activeTab === 'overview' && stats && (
          <div className="space-y-6">
            {/* Leading Party */}
            {stats.leading_party && (
              <div className="bg-gradient-to-r from-yellow-400 to-yellow-500 rounded-xl p-6 text-white">
                <h3 className="text-lg font-semibold mb-2">🏆 Leading Party</h3>
                <p className="text-2xl font-bold">{stats.leading_party.name}</p>
                <p className="text-sm opacity-90">{stats.leading_party.votes} votes ({stats.leading_party.percentage}%)</p>
              </div>
            )}

            {/* Party Results Table */}
            <div className="bg-white rounded-xl shadow-md overflow-hidden">
              <div className="px-6 py-4 border-b border-gray-200">
                <h3 className="text-lg font-semibold text-gray-900">Party Results</h3>
              </div>
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Party</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Leader</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Votes</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Percentage</th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {stats.party_results.map((party) => (
                      <tr key={party.party_id} className="hover:bg-gray-50">
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="flex items-center">
                            <div 
                              className="w-3 h-3 rounded-full mr-2"
                              style={{ backgroundColor: party.color_code }}
                            ></div>
                            <span className="font-medium text-gray-900">{party.party_name}</span>
                          </div>
                        </td>
                        <td className="px-6 py-4 text-sm text-gray-500">{party.leader || '-'}</td>
                        <td className="px-6 py-4 text-sm font-semibold text-gray-900">{party.vote_count}</td>
                        <td className="px-6 py-4">
                          <div className="flex items-center">
                            <div className="w-24 bg-gray-200 rounded-full h-2 mr-2">
                              <div 
                                className="h-2 rounded-full"
                                style={{ width: `${party.percentage}%`, backgroundColor: party.color_code }}
                              ></div>
                            </div>
                            <span className="text-sm text-gray-600">{party.percentage}%</span>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* Parties Tab */}
        {activeTab === 'parties' && (
          <div>
            <button
              onClick={() => {
                setEditingParty(null);
                setPartyForm({
                  name: '',
                  symbol: '',
                  leader: '',
                  founded_year: '',
                  description: '',
                  color_code: '#3B82F6'
                });
                setShowPartyModal(true);
              }}
              className="mb-6 bg-primary-600 text-white px-4 py-2 rounded-lg hover:bg-primary-700 transition-colors flex items-center"
            >
              <PlusCircleIcon className="h-5 w-5 mr-2" />
              Add New Party
            </button>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {parties.map((party) => (
                <div key={party.id} className="bg-white rounded-xl shadow-md overflow-hidden">
                  <div className="p-6">
                    <div className="flex items-center justify-between mb-4">
                      <div className="flex items-center">
                        <div 
                          className="w-8 h-8 rounded-full mr-3"
                          style={{ backgroundColor: party.color_code }}
                        ></div>
                        <h3 className="text-xl font-bold text-gray-900">{party.name}</h3>
                      </div>
                      <div className="flex space-x-2">
                        <button
                          onClick={() => handleEditParty(party)}
                          className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                        >
                          <PencilIcon className="h-5 w-5" />
                        </button>
                        <button
                          onClick={() => handleDeleteParty(party.id, party.name)}
                          className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                        >
                          <TrashIcon className="h-5 w-5" />
                        </button>
                      </div>
                    </div>
                    <div className="space-y-2 text-sm">
                      <p><span className="font-medium text-gray-600">Leader:</span> {party.leader}</p>
                      <p><span className="font-medium text-gray-600">Symbol:</span> {party.symbol}</p>
                      {party.founded_year && (
                        <p><span className="font-medium text-gray-600">Founded:</span> {party.founded_year}</p>
                      )}
                      {party.description && (
                        <p><span className="font-medium text-gray-600">Description:</span> {party.description}</p>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Voters Tab */}
        {activeTab === 'voters' && (
          <div className="bg-white rounded-xl shadow-md overflow-hidden">
            <div className="px-6 py-4 border-b border-gray-200">
              <h3 className="text-lg font-semibold text-gray-900">Registered Voters</h3>
              <p className="text-sm text-gray-500 mt-1">Total: {voters.length} voters</p>
            </div>
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">ID</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Fayda ID</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Full Name</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Date of Birth</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Registered</th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {voters.map((voter) => (
                    <tr key={voter.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4 text-sm text-gray-500">{voter.id}</td>
                      <td className="px-6 py-4 text-sm font-mono text-gray-900">{voter.fayda_id}</td>
                      <td className="px-6 py-4 text-sm font-medium text-gray-900">{voter.full_name}</td>
                      <td className="px-6 py-4 text-sm text-gray-500">{voter.date_of_birth}</td>
                      <td className="px-6 py-4">
                        {voter.has_voted ? (
                          <span className="px-2 py-1 text-xs font-medium rounded-full bg-green-100 text-green-800">
                            Voted ✅
                          </span>
                        ) : (
                          <span className="px-2 py-1 text-xs font-medium rounded-full bg-yellow-100 text-yellow-800">
                            Not Voted
                          </span>
                        )}
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-500">
                        {new Date(voter.created_at).toLocaleDateString()}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>

      {/* Party Modal */}
      {showPartyModal && (
        <div className="fixed inset-0 bg-gray-500 bg-opacity-75 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 max-h-[90vh] overflow-y-auto">
            <h3 className="text-2xl font-bold text-gray-900 mb-4">
              {editingParty ? 'Edit Party' : 'Add New Party'}
            </h3>
            
            <form onSubmit={handlePartySubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Party Name *</label>
                <input
                  type="text"
                  required
                  value={partyForm.name}
                  onChange={(e) => setPartyForm({...partyForm, name: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                  placeholder="e.g., Democratic Party"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Symbol *</label>
                <input
                  type="text"
                  required
                  value={partyForm.symbol}
                  onChange={(e) => setPartyForm({...partyForm, symbol: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                  placeholder="e.g., 🐘 or logo name"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Leader *</label>
                <input
                  type="text"
                  required
                  value={partyForm.leader}
                  onChange={(e) => setPartyForm({...partyForm, leader: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                  placeholder="Party leader name"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Founded Year</label>
                <input
                  type="number"
                  value={partyForm.founded_year}
                  onChange={(e) => setPartyForm({...partyForm, founded_year: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                  placeholder="e.g., 1990"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Color Code</label>
                <div className="flex items-center space-x-2">
                  <input
                    type="color"
                    value={partyForm.color_code}
                    onChange={(e) => setPartyForm({...partyForm, color_code: e.target.value})}
                    className="w-12 h-12 border border-gray-300 rounded-lg cursor-pointer"
                  />
                  <input
                    type="text"
                    value={partyForm.color_code}
                    onChange={(e) => setPartyForm({...partyForm, color_code: e.target.value})}
                    className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                    placeholder="#3B82F6"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
                <textarea
                  value={partyForm.description}
                  onChange={(e) => setPartyForm({...partyForm, description: e.target.value})}
                  rows="3"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                  placeholder="Party description and ideology..."
                />
              </div>

              <div className="flex space-x-3 pt-4">
                <button
                  type="submit"
                  disabled={formLoading}
                  className="flex-1 bg-primary-600 text-white py-2 rounded-lg hover:bg-primary-700 transition-colors disabled:opacity-50"
                >
                  {formLoading ? <LoadingSpinner size="small" color="white" /> : (editingParty ? 'Update Party' : 'Create Party')}
                </button>
                <button
                  type="button"
                  onClick={() => setShowPartyModal(false)}
                  className="flex-1 bg-gray-200 text-gray-800 py-2 rounded-lg hover:bg-gray-300 transition-colors"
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

export default AdminDashboardPage;