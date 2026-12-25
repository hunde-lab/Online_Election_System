import React, { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ChartBarIcon,
  TrophyIcon,
  UserGroupIcon,
  CheckBadgeIcon,
  ArrowPathIcon,
  ClockIcon,
  EyeSlashIcon,
  ScaleIcon,
} from '@heroicons/react/24/outline';
import {
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';
import { resultsAPI, extractApiError } from '../services/api';
import { useTheme } from '../context/ThemeContext';
import {
  Alert,
  Badge,
  Button,
  Card,
  CardSkeleton,
  CountdownTimer,
  EmptyState,
  StatSkeleton,
} from '../components/ui';

const FALLBACK_COLORS = ['#2563EB', '#0D9488', '#D6A84F', '#102A43', '#4F46E5', '#0284C7'];

const ResultsPage = () => {
  const { isDark } = useTheme();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');
  const [activeTab, setActiveTab] = useState('overview');
  const [autoRefresh, setAutoRefresh] = useState(true);

  const fetchResults = useCallback(async (isManual = false) => {
    if (isManual) setRefreshing(true);
    try {
      const response = await resultsAPI.getResults();
      setData(response.data.data);
      setError('');
    } catch (err) {
      setError(extractApiError(err, 'Unable to load election results right now.'));
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    fetchResults(false);
  }, [fetchResults]);

  useEffect(() => {
    if (!autoRefresh) return;
    const interval = setInterval(() => fetchResults(false), 30000);
    return () => clearInterval(interval);
  }, [autoRefresh, fetchResults]);

  const axisColor = isDark ? '#94a3b8' : '#64748b';
  const gridColor = isDark ? '#1e293b' : '#e8eef5';

  const CustomTooltip = ({ active, payload }) => {
    if (!active || !payload || !payload.length) return null;
    const row = payload[0].payload;
    return (
      <div className="bg-white dark:bg-slate-900 border border-[#E8EEF5] dark:border-slate-700 rounded-xl shadow-card-hover p-3 text-xs space-y-1">
        <p className="font-bold text-navy-900 dark:text-white flex items-center gap-1.5">
          <span
            className="h-2.5 w-2.5 rounded-full shrink-0"
            style={{ backgroundColor: row.color_code || '#2563EB' }}
          />
          {row.party_name}
        </p>
        <p className="text-muted dark:text-slate-400">Leader: {row.leader}</p>
        <p className="font-semibold text-ink dark:text-slate-100 tabular-nums">
          Votes: {row.votes} ({row.percentage}%)
        </p>
      </div>
    );
  };

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <StatSkeleton />
          <StatSkeleton />
          <StatSkeleton />
          <StatSkeleton />
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <CardSkeleton lines={6} />
          <CardSkeleton lines={6} />
        </div>
      </div>
    );
  }

  if (error && !data) {
    return (
      <div className="max-w-xl mx-auto px-4 py-16">
        <EmptyState
          icon={ChartBarIcon}
          title="Could not load election results"
          description={error}
          action={
            <Button onClick={() => fetchResults(true)} loading={refreshing}>
              Try Again
            </Button>
          }
        />
      </div>
    );
  }

  const election = data?.election;
  const results = data?.results || [];
  const totalVotes = data?.total_votes || 0;
  const totalVoters = data?.total_voters || 0;
  const remainingVoters = data?.remaining_voters ?? Math.max(0, totalVoters - totalVotes);
  const turnout = data?.turnout ?? 0;
  const resultsHidden = Boolean(data?.results_hidden);
  const isTie = Boolean(data?.is_tie);
  const leadingParties = data?.leading_parties || [];
  const pieData = results.filter((r) => r.votes > 0);
  const percentageSum = Number(results.reduce((acc, r) => acc + Number(r.percentage || 0), 0).toFixed(2));

  const statusBadge =
    election?.result_type === 'HIDDEN'
      ? { label: 'Results Withheld', variant: 'warning' }
      : election?.result_type === 'PRELIMINARY'
        ? { label: 'Preliminary / Live Results', variant: 'teal' }
        : { label: 'Final Election Results', variant: 'navy' };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div className="space-y-2">
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant={statusBadge.variant} dot>
              {statusBadge.label}
            </Badge>
            <Badge variant={election?.effective_open ? 'success' : 'neutral'}>
              Voting: {election?.effective_open ? 'OPEN' : 'CLOSED'}
            </Badge>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-navy-900 dark:text-white">
            {election?.title || 'Election Results Dashboard'}
          </h1>
          <p className="text-xs sm:text-sm text-muted dark:text-slate-400 flex flex-wrap items-center gap-x-4 gap-y-1">
            <span className="inline-flex items-center gap-1">
              <ClockIcon className="h-4 w-4" />
              Last updated:{' '}
              {data?.last_updated ? new Date(data.last_updated).toLocaleTimeString() : '—'}
            </span>
            <label className="inline-flex items-center gap-1.5 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={autoRefresh}
                onChange={(e) => setAutoRefresh(e.target.checked)}
                className="rounded border-slate-300 text-brand-600 focus:ring-brand-500"
              />
              Auto-refresh (30s)
            </label>
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {election?.effective_open && election?.end_at && (
            <CountdownTimer targetDate={election.end_at} label="Closes in" compact />
          )}
          <Button
            variant="secondary"
            size="sm"
            onClick={() => fetchResults(true)}
            loading={refreshing}
            leftIcon={ArrowPathIcon}
          >
            Refresh
          </Button>
        </div>
      </div>

      {error && (
        <Alert variant="warning" title="Showing last loaded data">
          {error}
        </Alert>
      )}

      {/* KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <Card padding="p-5">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-semibold text-muted dark:text-slate-400">
              Total Votes Cast
            </span>
            <CheckBadgeIcon className="h-4 w-4 text-brand-600 dark:text-brand-400" />
          </div>
          <p className="text-2xl sm:text-3xl font-extrabold text-navy-900 dark:text-white tabular-nums">
            {totalVotes}
          </p>
          <p className="text-xs text-muted dark:text-slate-400 mt-1">Database-verified count</p>
        </Card>

        <Card padding="p-5">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-semibold text-muted dark:text-slate-400">
              Voter Turnout
            </span>
            <ChartBarIcon className="h-4 w-4 text-teal-600 dark:text-teal-400" />
          </div>
          <p className="text-2xl sm:text-3xl font-extrabold text-teal-600 dark:text-teal-400 tabular-nums">
            {turnout}%
          </p>
          <div className="mt-2 h-1.5 w-full bg-[#E8EEF5] dark:bg-slate-800 rounded-full overflow-hidden">
            <div
              className="h-full bg-teal-600 rounded-full transition-all duration-500"
              style={{ width: `${Math.min(100, turnout)}%` }}
            />
          </div>
        </Card>

        <Card padding="p-5">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-semibold text-muted dark:text-slate-400">
              Registered Voters
            </span>
            <UserGroupIcon className="h-4 w-4 text-navy-700 dark:text-slate-300" />
          </div>
          <p className="text-2xl sm:text-3xl font-extrabold text-navy-900 dark:text-white tabular-nums">
            {totalVoters}
          </p>
          <p className="text-xs text-muted dark:text-slate-400 mt-1">Eligible electorate</p>
        </Card>

        <Card padding="p-5">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-semibold text-muted dark:text-slate-400">
              Remaining Voters
            </span>
            <ClockIcon className="h-4 w-4 text-gold-500" />
          </div>
          <p className="text-2xl sm:text-3xl font-extrabold text-navy-900 dark:text-white tabular-nums">
            {remainingVoters}
          </p>
          <p className="text-xs text-muted dark:text-slate-400 mt-1">Have not cast a ballot</p>
        </Card>
      </div>

      {/* Hidden results state */}
      {resultsHidden ? (
        <EmptyState
          icon={EyeSlashIcon}
          title="Results are currently withheld"
          description="Per election administrator settings, party vote counts are hidden until results are published. Participation turnout above remains visible."
          action={
            <Link to="/voter/login">
              <Button variant="primary">Voter Portal</Button>
            </Link>
          }
        />
      ) : (
        <>
          {/* Leading Party / Tie Banner */}
          {leadingParties.length > 0 && (
            <div className="rounded-2xl bg-navy-900 text-white p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 border border-navy-800">
              <div className="flex items-start gap-4">
                <div className="h-12 w-12 rounded-xl bg-gold-400/20 border border-gold-400/40 flex items-center justify-center shrink-0">
                  {isTie ? (
                    <ScaleIcon className="h-6 w-6 text-gold-400" />
                  ) : (
                    <TrophyIcon className="h-6 w-6 text-gold-400" />
                  )}
                </div>
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-gold-300">
                    {isTie
                      ? `Tie for First Place (${leadingParties.length} Parties)`
                      : election?.status === 'OPEN'
                        ? 'Currently Leading (Preliminary)'
                        : 'Top Vote Recipient (Final)'}
                  </p>
                  <h2 className="text-xl sm:text-2xl font-extrabold mt-0.5">
                    {leadingParties.map((p) => p.party_name).join(' · ')}
                  </h2>
                  <p className="text-sm text-slate-300 mt-1 tabular-nums">
                    {leadingParties[0].votes} vote{leadingParties[0].votes === 1 ? '' : 's'} (
                    {leadingParties[0].percentage}%)
                    {!isTie && leadingParties[0].leader ? ` · Led by ${leadingParties[0].leader}` : ''}
                  </p>
                </div>
              </div>
              {election?.status === 'OPEN' && (
                <Badge
                  variant="warning"
                  className="!bg-white/10 !border-white/20 !text-gold-200 self-start sm:self-center"
                >
                  Subject to change
                </Badge>
              )}
            </div>
          )}

          {/* Tabs */}
          <div className="border-b border-[#E8EEF5] dark:border-slate-800 overflow-x-auto">
            <nav className="flex gap-6 min-w-max" aria-label="Results view tabs">
              {[
                { id: 'overview', label: 'Overview & Charts' },
                { id: 'details', label: 'Detailed Tally Table' },
              ].map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`py-3 text-sm font-semibold border-b-2 transition-colors whitespace-nowrap ${
                    activeTab === tab.id
                      ? 'border-brand-600 text-brand-600 dark:text-brand-400'
                      : 'border-transparent text-muted dark:text-slate-400 hover:text-ink dark:hover:text-white'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </nav>
          </div>

          {results.length === 0 ? (
            <EmptyState
              icon={ChartBarIcon}
              title="No parties registered yet"
              description="Results will appear here once political parties are configured and voting begins."
            />
          ) : activeTab === 'overview' ? (
            <div className="space-y-6">
              {totalVotes === 0 && (
                <Alert variant="info" title="No ballots cast yet">
                  All registered parties are listed below at 0 votes. Charts will populate automatically as soon as voters submit ballots.
                </Alert>
              )}

              {/* Charts Row */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Doughnut Chart */}
                <Card>
                  <h3 className="text-base font-bold text-navy-900 dark:text-white mb-1">
                    Vote Share Distribution
                  </h3>
                  <p className="text-xs text-muted dark:text-slate-400 mb-5">
                    Proportional share of all cast ballots
                  </p>
                  {pieData.length === 0 ? (
                    <div className="h-[300px] flex items-center justify-center text-sm text-muted dark:text-slate-400">
                      Waiting for first ballot…
                    </div>
                  ) : (
                    <div className="h-[300px]">
                      <ResponsiveContainer width="100%" height="100%">
                        <PieChart>
                          <Pie
                            data={pieData}
                            cx="50%"
                            cy="50%"
                            innerRadius={62}
                            outerRadius={105}
                            paddingAngle={2}
                            dataKey="votes"
                            nameKey="party_name"
                          >
                            {pieData.map((entry, idx) => (
                              <Cell
                                key={entry.party_id}
                                fill={entry.color_code || FALLBACK_COLORS[idx % FALLBACK_COLORS.length]}
                              />
                            ))}
                          </Pie>
                          <Tooltip content={<CustomTooltip />} />
                        </PieChart>
                      </ResponsiveContainer>
                    </div>
                  )}

                  {/* Accessible Legend */}
                  <div className="mt-4 pt-4 border-t border-[#E8EEF5] dark:border-slate-800 grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {results.map((party, idx) => (
                      <div
                        key={party.party_id}
                        className="flex items-center justify-between gap-2 text-xs"
                      >
                        <span className="flex items-center gap-2 min-w-0">
                          <span
                            className="h-2.5 w-2.5 rounded-full shrink-0"
                            style={{
                              backgroundColor:
                                party.color_code || FALLBACK_COLORS[idx % FALLBACK_COLORS.length],
                            }}
                          />
                          <span className="truncate font-medium text-ink dark:text-slate-200">
                            {party.party_name}
                          </span>
                        </span>
                        <span className="font-semibold text-muted dark:text-slate-400 tabular-nums shrink-0">
                          {party.percentage}%
                        </span>
                      </div>
                    ))}
                  </div>
                </Card>

                {/* Votes Bar Chart */}
                <Card>
                  <h3 className="text-base font-bold text-navy-900 dark:text-white mb-1">
                    Total Votes by Party
                  </h3>
                  <p className="text-xs text-muted dark:text-slate-400 mb-5">
                    Raw ballot counts across all registered parties
                  </p>
                  <div className="h-[340px]">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart
                        data={results}
                        margin={{ top: 10, right: 16, left: 0, bottom: 20 }}
                      >
                        <CartesianGrid strokeDasharray="3 3" stroke={gridColor} vertical={false} />
                        <XAxis
                          dataKey="party_name"
                          tick={{ fill: axisColor, fontSize: 11 }}
                          axisLine={{ stroke: gridColor }}
                          tickLine={false}
                          interval={0}
                          angle={-15}
                          textAnchor="end"
                          height={56}
                        />
                        <YAxis
                          allowDecimals={false}
                          tick={{ fill: axisColor, fontSize: 11 }}
                          axisLine={false}
                          tickLine={false}
                        />
                        <Tooltip content={<CustomTooltip />} />
                        <Bar dataKey="votes" radius={[6, 6, 0, 0]} maxBarSize={56}>
                          {results.map((entry, idx) => (
                            <Cell
                              key={entry.party_id}
                              fill={entry.color_code || FALLBACK_COLORS[idx % FALLBACK_COLORS.length]}
                            />
                          ))}
                        </Bar>
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </Card>
              </div>

              {/* Party Standing Cards */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {results.map((party, idx) => {
                  const color = party.color_code || FALLBACK_COLORS[idx % FALLBACK_COLORS.length];
                  return (
                    <Card key={party.party_id} padding="p-5">
                      <div className="flex items-start justify-between gap-3 mb-3">
                        <div className="flex items-center gap-3 min-w-0">
                          <span
                            className="h-9 w-9 rounded-lg flex items-center justify-center text-white text-xs font-bold shrink-0"
                            style={{ backgroundColor: color }}
                          >
                            {party.symbol && party.symbol.length <= 4
                              ? party.symbol
                              : party.party_name.slice(0, 2).toUpperCase()}
                          </span>
                          <div className="min-w-0">
                            <h4 className="font-bold text-navy-900 dark:text-white truncate">
                              {party.party_name}
                            </h4>
                            <p className="text-xs text-muted dark:text-slate-400 truncate">
                              Leader: {party.leader}
                            </p>
                          </div>
                        </div>
                        <div className="text-right shrink-0">
                          <p className="text-lg font-extrabold text-navy-900 dark:text-white tabular-nums">
                            {party.votes}
                          </p>
                          <p className="text-xs font-semibold text-teal-600 dark:text-teal-400 tabular-nums">
                            {party.percentage}%
                          </p>
                        </div>
                      </div>
                      <div className="h-2 w-full bg-[#E8EEF5] dark:bg-slate-800 rounded-full overflow-hidden">
                        <div
                          className="h-full rounded-full transition-all duration-500"
                          style={{ width: `${party.percentage}%`, backgroundColor: color }}
                        />
                      </div>
                    </Card>
                  );
                })}
              </div>
            </div>
          ) : (
            /* Detailed Tally Table */
            <Card padding="p-0" className="overflow-hidden">
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-[#E8EEF5] dark:divide-slate-800">
                  <thead className="bg-[#F5F7FB] dark:bg-slate-800/70">
                    <tr>
                      <th className="px-5 py-3.5 text-left text-xs font-semibold uppercase tracking-wider text-muted dark:text-slate-400">
                        Rank
                      </th>
                      <th className="px-5 py-3.5 text-left text-xs font-semibold uppercase tracking-wider text-muted dark:text-slate-400">
                        Party
                      </th>
                      <th className="px-5 py-3.5 text-left text-xs font-semibold uppercase tracking-wider text-muted dark:text-slate-400">
                        Leader
                      </th>
                      <th className="px-5 py-3.5 text-left text-xs font-semibold uppercase tracking-wider text-muted dark:text-slate-400">
                        Symbol
                      </th>
                      <th className="px-5 py-3.5 text-right text-xs font-semibold uppercase tracking-wider text-muted dark:text-slate-400">
                        Votes
                      </th>
                      <th className="px-5 py-3.5 text-right text-xs font-semibold uppercase tracking-wider text-muted dark:text-slate-400">
                        Share
                      </th>
                      <th className="px-5 py-3.5 text-left text-xs font-semibold uppercase tracking-wider text-muted dark:text-slate-400">
                        Distribution
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E8EEF5] dark:divide-slate-800 bg-white dark:bg-slate-900">
                    {results.map((party, idx) => {
                      const color = party.color_code || FALLBACK_COLORS[idx % FALLBACK_COLORS.length];
                      return (
                        <tr
                          key={party.party_id}
                          className="hover:bg-[#F5F7FB]/70 dark:hover:bg-slate-800/50 transition-colors"
                        >
                          <td className="px-5 py-4 text-sm font-semibold text-muted dark:text-slate-400 tabular-nums">
                            #{idx + 1}
                          </td>
                          <td className="px-5 py-4 whitespace-nowrap">
                            <span className="inline-flex items-center gap-2.5 font-semibold text-sm text-navy-900 dark:text-white">
                              <span
                                className="h-3 w-3 rounded-full shrink-0"
                                style={{ backgroundColor: color }}
                              />
                              {party.party_name}
                            </span>
                          </td>
                          <td className="px-5 py-4 whitespace-nowrap text-sm text-muted dark:text-slate-300">
                            {party.leader}
                          </td>
                          <td className="px-5 py-4 whitespace-nowrap text-sm text-muted dark:text-slate-400">
                            {party.symbol || '—'}
                          </td>
                          <td className="px-5 py-4 whitespace-nowrap text-sm font-bold text-right text-navy-900 dark:text-white tabular-nums">
                            {party.votes}
                          </td>
                          <td className="px-5 py-4 whitespace-nowrap text-right">
                            <Badge variant={party.votes > 0 ? 'teal' : 'neutral'}>
                              {party.percentage}%
                            </Badge>
                          </td>
                          <td className="px-5 py-4 whitespace-nowrap">
                            <div className="w-28 bg-[#E8EEF5] dark:bg-slate-800 rounded-full h-2 overflow-hidden">
                              <div
                                className="h-full rounded-full"
                                style={{ width: `${party.percentage}%`, backgroundColor: color }}
                              />
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                  <tfoot className="bg-[#F5F7FB] dark:bg-slate-800/70 font-semibold">
                    <tr>
                      <td colSpan={4} className="px-5 py-3.5 text-sm text-navy-900 dark:text-white">
                        Total Recorded Ballots
                      </td>
                      <td className="px-5 py-3.5 text-sm text-right text-navy-900 dark:text-white tabular-nums">
                        {totalVotes}
                      </td>
                      <td className="px-5 py-3.5 text-sm text-right text-navy-900 dark:text-white tabular-nums">
                        {totalVotes > 0 ? `${percentageSum}%` : '0%'}
                      </td>
                      <td />
                    </tr>
                  </tfoot>
                </table>
              </div>
            </Card>
          )}

          {/* Note */}
          <p className="text-xs text-muted dark:text-slate-500 text-center pt-2">
            {election?.status === 'OPEN'
              ? 'Note: These are preliminary results updated as ballots are recorded. Final counts are established when administrators close the election.'
              : 'Note: Voting is closed. Percentages may differ slightly from 100% due to two-decimal rounding.'}
          </p>
        </>
      )}
    </div>
  );
};

export default ResultsPage;
