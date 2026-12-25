import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ChartBarIcon,
  UserGroupIcon,
  BuildingLibraryIcon,
  Cog6ToothIcon,
  ClipboardDocumentListIcon,
  PlusIcon,
  PencilSquareIcon,
  TrashIcon,
  PowerIcon,
  ArrowPathIcon,
  TrophyIcon,
  CheckCircleIcon,
  XCircleIcon,
  ScaleIcon,
} from '@heroicons/react/24/outline';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Cell,
  PieChart,
  Pie,
} from 'recharts';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { adminAPI, extractApiError } from '../services/api';
import {
  Alert,
  Badge,
  Button,
  Card,
  CardSkeleton,
  ConfirmDialog,
  EmptyState,
  Pagination,
  SearchBar,
  Select,
  StatSkeleton,
} from '../components/ui';
import PartyModal from '../components/admin/PartyModal';
import VoterModal from '../components/admin/VoterModal';
import ElectionSettingsPanel from '../components/admin/ElectionSettingsPanel';

const NAV_ITEMS = [
  { id: 'overview', label: 'Overview', icon: ChartBarIcon },
  { id: 'election', label: 'Election Control', icon: Cog6ToothIcon },
  { id: 'parties', label: 'Parties', icon: BuildingLibraryIcon },
  { id: 'voters', label: 'Voters', icon: UserGroupIcon },
  { id: 'logs', label: 'Activity Logs', icon: ClipboardDocumentListIcon },
];

const FALLBACK_COLORS = ['#2563EB', '#0D9488', '#D6A84F', '#102A43', '#4F46E5'];

const AdminDashboardPage = () => {
  const { admin } = useAuth();
  const { isDark } = useTheme();

  const [activeTab, setActiveTab] = useState('overview');
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const [stats, setStats] = useState(null);
  const [parties, setParties] = useState([]);
  const [electionStatus, setElectionStatus] = useState(null);
  const [logs, setLogs] = useState([]);

  // Voters server-side query state
  const [voters, setVoters] = useState([]);
  const [voterSearch, setVoterSearch] = useState('');
  const [voterFilter, setVoterFilter] = useState('all');
  const [voterPage, setVoterPage] = useState(1);
  const [voterPagination, setVoterPagination] = useState({
    page: 1,
    limit: 10,
    total: 0,
    total_pages: 1,
  });
  const [votersLoading, setVotersLoading] = useState(false);

  // Party search
  const [partySearch, setPartySearch] = useState('');

  // Modals & dialogs
  const [partyModalOpen, setPartyModalOpen] = useState(false);
  const [editingParty, setEditingParty] = useState(null);
  const [partySaving, setPartySaving] = useState(false);
  const [partyToDelete, setPartyToDelete] = useState(null);
  const [deletingParty, setDeletingParty] = useState(false);

  const [voterModalOpen, setVoterModalOpen] = useState(false);
  const [editingVoter, setEditingVoter] = useState(null);
  const [voterSaving, setVoterSaving] = useState(false);

  const [toggleDialogOpen, setToggleDialogOpen] = useState(false);
  const [togglingStatus, setTogglingStatus] = useState(false);
  const [savingSettings, setSavingSettings] = useState(false);

  const loadCoreData = useCallback(async (isRefresh = false) => {
    if (isRefresh) setRefreshing(true);
    try {
      const [statsRes, partiesRes, statusRes, logsRes] = await Promise.all([
        adminAPI.getStats(),
        adminAPI.getParties(),
        adminAPI.getElectionStatus(),
        adminAPI.getActivityLogs({ limit: 40 }),
      ]);
      setStats(statsRes.data.data);
      setParties(partiesRes.data.data || []);
      setElectionStatus(statusRes.data.data);
      setLogs(logsRes.data.data || []);
    } catch (err) {
      toast.error(extractApiError(err, 'Failed to load dashboard data.'));
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  const loadVoters = useCallback(async () => {
    setVotersLoading(true);
    try {
      const res = await adminAPI.getVoters({
        search: voterSearch.trim(),
        status: voterFilter,
        page: voterPage,
        limit: 10,
      });
      setVoters(res.data.data || []);
      if (res.data.pagination) {
        setVoterPagination(res.data.pagination);
      }
    } catch (err) {
      toast.error(extractApiError(err, 'Failed to load voters list.'));
    } finally {
      setVotersLoading(false);
    }
  }, [voterSearch, voterFilter, voterPage]);

  useEffect(() => {
    loadCoreData(false);
  }, [loadCoreData]);

  useEffect(() => {
    loadVoters();
  }, [loadVoters]);

  const filteredParties = useMemo(() => {
    const q = partySearch.trim().toLowerCase();
    if (!q) return parties;
    return parties.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.leader.toLowerCase().includes(q) ||
        (p.symbol || '').toLowerCase().includes(q)
    );
  }, [parties, partySearch]);

  const handleConfirmToggleElection = async () => {
    const nextStatus = electionStatus?.status === 'OPEN' ? 'CLOSED' : 'OPEN';
    setTogglingStatus(true);
    try {
      await adminAPI.updateElectionStatus({ status: nextStatus });
      toast.success(`Election is now ${nextStatus}.`);
      setToggleDialogOpen(false);
      await loadCoreData(true);
    } catch (err) {
      toast.error(extractApiError(err, 'Failed to update election status.'));
    } finally {
      setTogglingStatus(false);
    }
  };

  const handleSaveElectionSettings = async (payload) => {
    setSavingSettings(true);
    try {
      await adminAPI.updateElectionStatus(payload);
      toast.success('Election settings saved.');
      await loadCoreData(true);
    } catch (err) {
      toast.error(extractApiError(err, 'Failed to save election settings.'));
    } finally {
      setSavingSettings(false);
    }
  };

  const handleSaveParty = async (payload) => {
    setPartySaving(true);
    try {
      if (editingParty) {
        await adminAPI.updateParty(editingParty.id, payload);
        toast.success('Party updated successfully.');
      } else {
        await adminAPI.createParty(payload);
        toast.success('Party created successfully.');
      }
      setPartyModalOpen(false);
      setEditingParty(null);
      await loadCoreData(true);
    } catch (err) {
      toast.error(extractApiError(err, 'Failed to save party.'));
    } finally {
      setPartySaving(false);
    }
  };

  const handleDeleteParty = async () => {
    if (!partyToDelete) return;
    setDeletingParty(true);
    try {
      await adminAPI.deleteParty(partyToDelete.id);
      toast.success(`Deleted "${partyToDelete.name}".`);
      setPartyToDelete(null);
      await loadCoreData(true);
    } catch (err) {
      toast.error(extractApiError(err, 'Could not delete party.'));
    } finally {
      setDeletingParty(false);
    }
  };

  const handleSaveVoter = async (payload) => {
    setVoterSaving(true);
    try {
      if (editingVoter) {
        await adminAPI.updateVoter(editingVoter.id, payload);
        toast.success('Voter updated successfully.');
      } else {
        await adminAPI.createVoter(payload);
        toast.success('Voter registered successfully.');
      }
      setVoterModalOpen(false);
      setEditingVoter(null);
      await Promise.all([loadVoters(), loadCoreData(true)]);
    } catch (err) {
      toast.error(extractApiError(err, 'Failed to save voter.'));
    } finally {
      setVoterSaving(false);
    }
  };

  const isOpen = electionStatus?.status === 'OPEN';
  const overview = stats?.overview || {
    total_voters: 0,
    total_votes: 0,
    voter_turnout: 0,
    remaining_voters: 0,
    total_parties: parties.length,
  };
  const partyResults = stats?.party_results || [];
  const turnoutChartData = [
    { name: 'Voted', value: overview.total_votes, color: '#0D9488' },
    { name: 'Remaining', value: overview.remaining_voters, color: isDark ? '#334155' : '#E8EEF5' },
  ];

  const axisColor = isDark ? '#94a3b8' : '#64748b';
  const gridColor = isDark ? '#1e293b' : '#e8eef5';

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <StatSkeleton />
          <StatSkeleton />
          <StatSkeleton />
          <StatSkeleton />
        </div>
        <CardSkeleton lines={6} />
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 animate-fade-in">
      <div className="flex flex-col lg:flex-row gap-6">
        {/* Sidebar Navigation */}
        <aside className="lg:w-60 shrink-0">
          <Card padding="p-3" className="lg:sticky lg:top-24">
            <div className="hidden lg:block px-3 py-2.5 mb-2 border-b border-[#E8EEF5] dark:border-slate-800">
              <p className="text-[11px] font-bold uppercase tracking-wider text-muted dark:text-slate-400">
                Admin Console
              </p>
              <p className="text-sm font-bold text-navy-900 dark:text-white truncate mt-0.5">
                {admin?.username}
              </p>
              <p className="text-xs text-muted dark:text-slate-400 truncate capitalize">
                {(admin?.role || 'admin').replace('_', ' ')}
              </p>
            </div>

            <nav className="flex lg:flex-col gap-1 overflow-x-auto pb-1 lg:pb-0" aria-label="Admin sections">
              {NAV_ITEMS.map((item) => {
                const active = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setActiveTab(item.id)}
                    className={`flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-sm font-medium whitespace-nowrap transition-colors ${
                      active
                        ? 'bg-navy-900 text-white dark:bg-brand-600'
                        : 'text-slate-600 dark:text-slate-300 hover:bg-[#F5F7FB] dark:hover:bg-slate-800'
                    }`}
                  >
                    <item.icon className="h-4 w-4 shrink-0" />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </nav>
          </Card>
        </aside>

        {/* Main Panel */}
        <div className="flex-1 min-w-0 space-y-6">
          {/* Page Header */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h1 className="text-2xl font-extrabold text-navy-900 dark:text-white">
                {NAV_ITEMS.find((i) => i.id === activeTab)?.label}
              </h1>
              <p className="text-sm text-muted dark:text-slate-400 mt-0.5">
                {electionStatus?.title || 'Online Election System'}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <Button
                variant="secondary"
                size="sm"
                onClick={() => {
                  loadCoreData(true);
                  loadVoters();
                }}
                loading={refreshing}
                leftIcon={ArrowPathIcon}
              >
                Refresh
              </Button>
              <Button
                variant={isOpen ? 'danger' : 'teal'}
                size="sm"
                leftIcon={PowerIcon}
                onClick={() => setToggleDialogOpen(true)}
              >
                {isOpen ? 'Close Election' : 'Open Election'}
              </Button>
            </div>
          </div>

          {/* Election Status Strip */}
          <div
            className={`rounded-xl border px-4 py-3 flex flex-wrap items-center justify-between gap-3 ${
              isOpen
                ? 'bg-teal-50 border-teal-200 text-teal-900 dark:bg-teal-950/40 dark:border-teal-800 dark:text-teal-100'
                : 'bg-amber-50 border-amber-200 text-amber-900 dark:bg-amber-950/40 dark:border-amber-800 dark:text-amber-100'
            }`}
          >
            <div className="flex items-center gap-2 text-sm font-semibold">
              {isOpen ? (
                <CheckCircleIcon className="h-5 w-5 text-teal-600 dark:text-teal-400" />
              ) : (
                <XCircleIcon className="h-5 w-5 text-amber-600 dark:text-amber-400" />
              )}
              <span>Election is currently {electionStatus?.status || 'CLOSED'}</span>
            </div>
            <span className="text-xs opacity-80">
              Public results:{' '}
              <strong>
                {electionStatus?.results_published === false ? 'Withheld' : 'Published'}
              </strong>
            </span>
          </div>

          {/* OVERVIEW TAB */}
          {activeTab === 'overview' && (
            <div className="space-y-6">
              {/* KPI Grid */}
              <div className="grid grid-cols-2 xl:grid-cols-4 gap-4">
                <Card padding="p-5">
                  <p className="text-xs font-semibold text-muted dark:text-slate-400">
                    Registered Voters
                  </p>
                  <p className="text-2xl sm:text-3xl font-extrabold text-navy-900 dark:text-white mt-1 tabular-nums">
                    {overview.total_voters}
                  </p>
                  <p className="text-xs text-muted dark:text-slate-400 mt-1">
                    {overview.remaining_voters} remaining
                  </p>
                </Card>

                <Card padding="p-5">
                  <p className="text-xs font-semibold text-muted dark:text-slate-400">
                    Votes Cast
                  </p>
                  <p className="text-2xl sm:text-3xl font-extrabold text-teal-600 dark:text-teal-400 mt-1 tabular-nums">
                    {overview.total_votes}
                  </p>
                  <p className="text-xs text-muted dark:text-slate-400 mt-1">
                    Verified ballots
                  </p>
                </Card>

                <Card padding="p-5">
                  <p className="text-xs font-semibold text-muted dark:text-slate-400">
                    Voter Turnout
                  </p>
                  <p className="text-2xl sm:text-3xl font-extrabold text-brand-600 dark:text-brand-400 mt-1 tabular-nums">
                    {overview.voter_turnout}%
                  </p>
                  <p className="text-xs text-muted dark:text-slate-400 mt-1">
                    Participation rate
                  </p>
                </Card>

                <Card padding="p-5">
                  <p className="text-xs font-semibold text-muted dark:text-slate-400">
                    Contesting Parties
                  </p>
                  <p className="text-2xl sm:text-3xl font-extrabold text-navy-900 dark:text-white mt-1 tabular-nums">
                    {overview.total_parties ?? parties.length}
                  </p>
                  <p className="text-xs text-muted dark:text-slate-400 mt-1">
                    Active on ballot
                  </p>
                </Card>
              </div>

              {/* Leading Party Banner */}
              {stats?.leading_parties?.length > 0 && (
                <div className="rounded-xl bg-navy-900 text-white p-5 flex items-center gap-4">
                  <div className="h-11 w-11 rounded-xl bg-gold-400/20 border border-gold-400/30 flex items-center justify-center shrink-0">
                    {stats.is_tie ? (
                      <ScaleIcon className="h-6 w-6 text-gold-400" />
                    ) : (
                      <TrophyIcon className="h-6 w-6 text-gold-400" />
                    )}
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs font-semibold uppercase tracking-wider text-gold-300">
                      {stats.is_tie ? 'Currently Tied' : 'Leading Party'}
                    </p>
                    <p className="text-lg font-bold truncate">
                      {stats.leading_parties.map((p) => p.name).join(' · ')}
                    </p>
                    <p className="text-xs text-slate-300 tabular-nums">
                      {stats.leading_parties[0].votes} votes ({stats.leading_parties[0].percentage}%)
                    </p>
                  </div>
                </div>
              )}

              {/* Analytics Charts */}
              <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
                <Card className="xl:col-span-2">
                  <h3 className="text-base font-bold text-navy-900 dark:text-white mb-4">
                    Votes by Party
                  </h3>
                  {partyResults.length === 0 ? (
                    <p className="text-sm text-muted dark:text-slate-400 py-16 text-center">
                      No parties configured yet.
                    </p>
                  ) : (
                    <div className="h-[270px]">
                      <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={partyResults} margin={{ top: 8, right: 12, left: 0, bottom: 20 }}>
                          <CartesianGrid strokeDasharray="3 3" stroke={gridColor} vertical={false} />
                          <XAxis
                            dataKey="party_name"
                            tick={{ fill: axisColor, fontSize: 11 }}
                            tickLine={false}
                            axisLine={{ stroke: gridColor }}
                            interval={0}
                            angle={-15}
                            textAnchor="end"
                            height={52}
                          />
                          <YAxis
                            allowDecimals={false}
                            tick={{ fill: axisColor, fontSize: 11 }}
                            tickLine={false}
                            axisLine={false}
                          />
                          <Tooltip
                            contentStyle={{
                              backgroundColor: isDark ? '#0f172a' : '#ffffff',
                              borderColor: isDark ? '#334155' : '#e8eef5',
                              borderRadius: '10px',
                              fontSize: '12px',
                              color: isDark ? '#f1f5f9' : '#172b4d',
                            }}
                          />
                          <Bar dataKey="vote_count" name="Votes" radius={[6, 6, 0, 0]} maxBarSize={48}>
                            {partyResults.map((entry, idx) => (
                              <Cell
                                key={entry.party_id}
                                fill={entry.color_code || FALLBACK_COLORS[idx % FALLBACK_COLORS.length]}
                              />
                            ))}
                          </Bar>
                        </BarChart>
                      </ResponsiveContainer>
                    </div>
                  )}
                </Card>

                <Card>
                  <h3 className="text-base font-bold text-navy-900 dark:text-white mb-4">
                    Turnout Breakdown
                  </h3>
                  <div className="h-[210px]">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={turnoutChartData}
                          innerRadius={52}
                          outerRadius={82}
                          dataKey="value"
                          nameKey="name"
                          stroke="none"
                        >
                          {turnoutChartData.map((entry) => (
                            <Cell key={entry.name} fill={entry.color} />
                          ))}
                        </Pie>
                        <Tooltip
                          contentStyle={{
                            backgroundColor: isDark ? '#0f172a' : '#ffffff',
                            borderColor: isDark ? '#334155' : '#e8eef5',
                            borderRadius: '10px',
                            fontSize: '12px',
                            color: isDark ? '#f1f5f9' : '#172b4d',
                          }}
                        />
                      </PieChart>
                    </ResponsiveContainer>
                  </div>
                  <div className="mt-2 flex items-center justify-center gap-5 text-xs">
                    <span className="inline-flex items-center gap-1.5 text-ink dark:text-slate-200 font-medium">
                      <span className="h-2.5 w-2.5 rounded-full bg-teal-600" />
                      Voted ({overview.total_votes})
                    </span>
                    <span className="inline-flex items-center gap-1.5 text-muted dark:text-slate-400 font-medium">
                      <span className="h-2.5 w-2.5 rounded-full bg-[#E8EEF5] dark:bg-slate-700" />
                      Pending ({overview.remaining_voters})
                    </span>
                  </div>
                </Card>
              </div>

              {/* Party Results Table */}
              <Card padding="p-0" className="overflow-hidden">
                <div className="px-6 py-4 border-b border-[#E8EEF5] dark:border-slate-800">
                  <h3 className="text-base font-bold text-navy-900 dark:text-white">
                    Party Standings (Aggregate Counts Only)
                  </h3>
                </div>
                <div className="overflow-x-auto">
                  <table className="min-w-full divide-y divide-[#E8EEF5] dark:divide-slate-800">
                    <thead className="bg-[#F5F7FB] dark:bg-slate-800/70">
                      <tr>
                        <th className="px-5 py-3 text-left text-xs font-semibold uppercase tracking-wider text-muted dark:text-slate-400">
                          Party
                        </th>
                        <th className="px-5 py-3 text-left text-xs font-semibold uppercase tracking-wider text-muted dark:text-slate-400">
                          Leader
                        </th>
                        <th className="px-5 py-3 text-right text-xs font-semibold uppercase tracking-wider text-muted dark:text-slate-400">
                          Votes
                        </th>
                        <th className="px-5 py-3 text-left text-xs font-semibold uppercase tracking-wider text-muted dark:text-slate-400">
                          Share
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#E8EEF5] dark:divide-slate-800">
                      {partyResults.map((party) => (
                        <tr key={party.party_id} className="hover:bg-[#F5F7FB]/60 dark:hover:bg-slate-800/40">
                          <td className="px-5 py-3.5 whitespace-nowrap">
                            <span className="inline-flex items-center gap-2.5 font-semibold text-sm text-navy-900 dark:text-white">
                              <span
                                className="h-3 w-3 rounded-full shrink-0"
                                style={{ backgroundColor: party.color_code }}
                              />
                              {party.party_name}
                            </span>
                          </td>
                          <td className="px-5 py-3.5 whitespace-nowrap text-sm text-muted dark:text-slate-300">
                            {party.leader || '—'}
                          </td>
                          <td className="px-5 py-3.5 whitespace-nowrap text-sm font-bold text-right text-navy-900 dark:text-white tabular-nums">
                            {party.vote_count}
                          </td>
                          <td className="px-5 py-3.5 whitespace-nowrap">
                            <div className="flex items-center gap-2.5">
                              <div className="w-24 bg-[#E8EEF5] dark:bg-slate-800 rounded-full h-2 overflow-hidden">
                                <div
                                  className="h-full rounded-full"
                                  style={{ width: `${party.percentage}%`, backgroundColor: party.color_code }}
                                />
                              </div>
                              <span className="text-xs font-semibold text-muted dark:text-slate-300 tabular-nums">
                                {party.percentage}%
                              </span>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </Card>
            </div>
          )}

          {/* ELECTION CONTROL TAB */}
          {activeTab === 'election' && (
            <ElectionSettingsPanel
              electionStatus={electionStatus}
              onRequestToggleStatus={() => setToggleDialogOpen(true)}
              onSaveSettings={handleSaveElectionSettings}
              saving={savingSettings}
            />
          )}

          {/* PARTIES TAB */}
          {activeTab === 'parties' && (
            <div className="space-y-5">
              <div className="flex flex-col sm:flex-row gap-3 justify-between">
                <div className="sm:max-w-sm w-full">
                  <SearchBar
                    value={partySearch}
                    onChange={setPartySearch}
                    placeholder="Search parties or leaders…"
                  />
                </div>
                <Button
                  leftIcon={PlusIcon}
                  onClick={() => {
                    setEditingParty(null);
                    setPartyModalOpen(true);
                  }}
                >
                  Add Party
                </Button>
              </div>

              {filteredParties.length === 0 ? (
                <EmptyState
                  icon={BuildingLibraryIcon}
                  title="No parties found"
                  description="Add a political party to appear on the voting ballot."
                  action={
                    <Button
                      onClick={() => {
                        setEditingParty(null);
                        setPartyModalOpen(true);
                      }}
                    >
                      Add First Party
                    </Button>
                  }
                />
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {filteredParties.map((party) => {
                    const hasVotes = (party.vote_count || 0) > 0;
                    return (
                      <Card key={party.id} padding="p-0" className="overflow-hidden">
                        <div className="h-1.5" style={{ backgroundColor: party.color_code || '#2563EB' }} />
                        <div className="p-5 space-y-3">
                          <div className="flex items-start justify-between gap-3">
                            <div className="flex items-center gap-3 min-w-0">
                              <span
                                className="h-10 w-10 rounded-lg flex items-center justify-center text-white text-xs font-bold shrink-0"
                                style={{ backgroundColor: party.color_code || '#2563EB' }}
                              >
                                {party.symbol && party.symbol.length <= 4
                                  ? party.symbol
                                  : party.name.slice(0, 2).toUpperCase()}
                              </span>
                              <div className="min-w-0">
                                <h3 className="font-bold text-navy-900 dark:text-white truncate">
                                  {party.name}
                                </h3>
                                <p className="text-xs text-muted dark:text-slate-400 truncate">
                                  Leader: {party.leader}
                                </p>
                              </div>
                            </div>
                            <div className="flex items-center gap-1 shrink-0">
                              <button
                                type="button"
                                onClick={() => {
                                  setEditingParty(party);
                                  setPartyModalOpen(true);
                                }}
                                aria-label={`Edit ${party.name}`}
                                className="p-2 rounded-lg text-slate-500 hover:text-brand-600 hover:bg-brand-50 dark:hover:bg-brand-950/50 transition-colors"
                              >
                                <PencilSquareIcon className="h-4 w-4" />
                              </button>
                              <button
                                type="button"
                                onClick={() => setPartyToDelete(party)}
                                disabled={hasVotes}
                                title={
                                  hasVotes
                                    ? 'Cannot delete a party with recorded votes'
                                    : `Delete ${party.name}`
                                }
                                aria-label={`Delete ${party.name}`}
                                className="p-2 rounded-lg text-slate-500 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-950/50 disabled:opacity-35 disabled:cursor-not-allowed transition-colors"
                              >
                                <TrashIcon className="h-4 w-4" />
                              </button>
                            </div>
                          </div>

                          <div className="flex flex-wrap items-center gap-2 text-xs">
                            <Badge variant="neutral">Symbol: {party.symbol}</Badge>
                            {party.founded_year && (
                              <Badge variant="neutral">Est. {party.founded_year}</Badge>
                            )}
                            <Badge variant={hasVotes ? 'teal' : 'neutral'}>
                              {party.vote_count || 0} vote{(party.vote_count || 0) === 1 ? '' : 's'}
                            </Badge>
                          </div>

                          {party.description && (
                            <p className="text-xs text-muted dark:text-slate-400 leading-relaxed line-clamp-2">
                              {party.description}
                            </p>
                          )}
                        </div>
                      </Card>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* VOTERS TAB */}
          {activeTab === 'voters' && (
            <div className="space-y-4">
              <div className="flex flex-col sm:flex-row gap-3 justify-between">
                <div className="flex flex-col sm:flex-row gap-3 flex-1">
                  <div className="flex-1 sm:max-w-xs">
                    <SearchBar
                      value={voterSearch}
                      onChange={(val) => {
                        setVoterSearch(val);
                        setVoterPage(1);
                      }}
                      placeholder="Search name or Fayda ID…"
                    />
                  </div>
                  <div className="sm:w-44">
                    <Select
                      aria-label="Filter voters by status"
                      value={voterFilter}
                      onChange={(e) => {
                        setVoterFilter(e.target.value);
                        setVoterPage(1);
                      }}
                      options={[
                        { value: 'all', label: 'All Voters' },
                        { value: 'voted', label: 'Voted' },
                        { value: 'pending', label: 'Not Voted' },
                      ]}
                    />
                  </div>
                </div>

                <Button
                  leftIcon={PlusIcon}
                  onClick={() => {
                    setEditingVoter(null);
                    setVoterModalOpen(true);
                  }}
                >
                  Register Voter
                </Button>
              </div>

              <Alert variant="info">
                For voter privacy, this registry shows participation status only — never which party a voter selected.
              </Alert>

              <Card padding="p-0" className="overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="min-w-full divide-y divide-[#E8EEF5] dark:divide-slate-800">
                    <thead className="bg-[#F5F7FB] dark:bg-slate-800/70">
                      <tr>
                        <th className="px-5 py-3 text-left text-xs font-semibold uppercase tracking-wider text-muted dark:text-slate-400">
                          Fayda ID
                        </th>
                        <th className="px-5 py-3 text-left text-xs font-semibold uppercase tracking-wider text-muted dark:text-slate-400">
                          Full Name
                        </th>
                        <th className="px-5 py-3 text-left text-xs font-semibold uppercase tracking-wider text-muted dark:text-slate-400">
                          Date of Birth
                        </th>
                        <th className="px-5 py-3 text-left text-xs font-semibold uppercase tracking-wider text-muted dark:text-slate-400">
                          Status
                        </th>
                        <th className="px-5 py-3 text-left text-xs font-semibold uppercase tracking-wider text-muted dark:text-slate-400">
                          Registered
                        </th>
                        <th className="px-5 py-3 text-right text-xs font-semibold uppercase tracking-wider text-muted dark:text-slate-400">
                          Action
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#E8EEF5] dark:divide-slate-800">
                      {votersLoading ? (
                        <tr>
                          <td colSpan={6} className="px-5 py-10 text-center text-sm text-muted dark:text-slate-400">
                            Loading voters…
                          </td>
                        </tr>
                      ) : voters.length === 0 ? (
                        <tr>
                          <td colSpan={6} className="px-5 py-10 text-center text-sm text-muted dark:text-slate-400">
                            No matching voters found.
                          </td>
                        </tr>
                      ) : (
                        voters.map((voter) => (
                          <tr key={voter.id} className="hover:bg-[#F5F7FB]/60 dark:hover:bg-slate-800/40">
                            <td className="px-5 py-3.5 whitespace-nowrap font-mono text-xs font-semibold text-navy-900 dark:text-white">
                              {voter.fayda_id}
                            </td>
                            <td className="px-5 py-3.5 whitespace-nowrap text-sm font-medium text-ink dark:text-slate-100">
                              {voter.full_name}
                            </td>
                            <td className="px-5 py-3.5 whitespace-nowrap text-sm text-muted dark:text-slate-400 tabular-nums">
                              {String(voter.date_of_birth || '').slice(0, 10)}
                            </td>
                            <td className="px-5 py-3.5 whitespace-nowrap">
                              <Badge variant={voter.has_voted ? 'teal' : 'warning'} dot>
                                {voter.has_voted ? 'Voted' : 'Pending'}
                              </Badge>
                            </td>
                            <td className="px-5 py-3.5 whitespace-nowrap text-xs text-muted dark:text-slate-400">
                              {voter.created_at
                                ? new Date(voter.created_at).toLocaleDateString()
                                : '—'}
                            </td>
                            <td className="px-5 py-3.5 whitespace-nowrap text-right">
                              <button
                                type="button"
                                onClick={() => {
                                  setEditingVoter(voter);
                                  setVoterModalOpen(true);
                                }}
                                className="inline-flex items-center gap-1 text-xs font-semibold text-brand-600 dark:text-brand-400 hover:underline"
                              >
                                <PencilSquareIcon className="h-4 w-4" />
                                Edit
                              </button>
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
                <div className="px-5 pb-4">
                  <Pagination
                    page={voterPagination.page}
                    totalPages={voterPagination.total_pages}
                    totalItems={voterPagination.total}
                    pageSize={voterPagination.limit}
                    onPageChange={setVoterPage}
                  />
                </div>
              </Card>
            </div>
          )}

          {/* ACTIVITY LOGS TAB */}
          {activeTab === 'logs' && (
            <Card>
              <div className="mb-4">
                <h3 className="text-base font-bold text-navy-900 dark:text-white">
                  Recent Audit Timeline
                </h3>
                <p className="text-xs text-muted dark:text-slate-400">
                  Tracks administrative actions and non-sensitive participation events (never records ballot choices).
                </p>
              </div>
              {logs.length === 0 ? (
                <EmptyState
                  icon={ClipboardDocumentListIcon}
                  title="No activity recorded yet"
                  description="Actions such as sign-ins, election state toggles, and party updates will appear here."
                />
              ) : (
                <ol className="divide-y divide-[#E8EEF5] dark:divide-slate-800">
                  {logs.map((entry) => (
                    <li key={entry.id} className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                      <div className="space-y-0.5 min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <Badge
                            variant={
                              entry.actor_type === 'admin'
                                ? 'navy'
                                : entry.actor_type === 'voter'
                                  ? 'teal'
                                  : 'neutral'
                            }
                          >
                            {entry.actor_type}
                          </Badge>
                          <span className="text-xs font-mono font-semibold text-ink dark:text-slate-200">
                            {entry.action}
                          </span>
                        </div>
                        {entry.details && (
                          <p className="text-xs text-muted dark:text-slate-400">
                            {entry.details}
                          </p>
                        )}
                      </div>
                      <span className="text-xs text-muted dark:text-slate-500 whitespace-nowrap shrink-0">
                        {entry.created_at ? new Date(entry.created_at).toLocaleString() : ''}
                      </span>
                    </li>
                  ))}
                </ol>
              )}
            </Card>
          )}
        </div>
      </div>

      {/* Modals & Confirm Dialogs */}
      <PartyModal
        open={partyModalOpen}
        onClose={() => {
          setPartyModalOpen(false);
          setEditingParty(null);
        }}
        party={editingParty}
        onSave={handleSaveParty}
        loading={partySaving}
      />

      <VoterModal
        open={voterModalOpen}
        onClose={() => {
          setVoterModalOpen(false);
          setEditingVoter(null);
        }}
        voter={editingVoter}
        onSave={handleSaveVoter}
        loading={voterSaving}
      />

      <ConfirmDialog
        open={Boolean(partyToDelete)}
        onClose={() => setPartyToDelete(null)}
        onConfirm={handleDeleteParty}
        title="Delete Political Party"
        message={
          partyToDelete
            ? `Are you sure you want to permanently remove "${partyToDelete.name}"? This cannot be undone.`
            : ''
        }
        confirmText="Delete Party"
        loading={deletingParty}
      />

      <ConfirmDialog
        open={toggleDialogOpen}
        onClose={() => setToggleDialogOpen(false)}
        onConfirm={handleConfirmToggleElection}
        title={isOpen ? 'Close Election Now?' : 'Open Election Now?'}
        message={
          isOpen
            ? 'Closing the election immediately prevents voters from submitting additional ballots.'
            : 'Opening the election allows eligible registered voters to cast their ballots.'
        }
        confirmText={isOpen ? 'Close Election' : 'Open Election'}
        variant={isOpen ? 'danger' : 'teal'}
        loading={togglingStatus}
      />
    </div>
  );
};

export default AdminDashboardPage;
