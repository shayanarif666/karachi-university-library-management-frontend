import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  FiBook, FiUsers, FiFileText, FiAlertCircle, FiClock,
  FiDollarSign, FiArrowRight,
} from 'react-icons/fi';
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend,
} from 'recharts';
import { adminService } from '../../services/adminService';
import StatCard from '../../components/common/StatCard';
import { PageLoader } from '../../components/common/Loader';
import Badge from '../../components/common/Badge';
import { formatDate, formatCurrency, BOOK_PLACEHOLDER, imgFallback } from '../../utils/helpers';
import { useTheme } from '../../context/ThemeContext';
import { format } from 'date-fns';

const PIE_COLORS = ['#9B1C1C', '#C53030', '#e05252', '#f59e0b', '#10b981', '#0ea5e9'];

export default function AdminDashboard() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const { theme } = useTheme();
  const isDark = theme === 'dark';

  useEffect(() => {
    adminService.getDashboard()
      .then((res) => setData(res.data.data))
      .catch(() => { })
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <PageLoader />;
  if (!data) return null;

  const { stats, recentIssues, issuesByDay, topCategories } = data;

  const chartData = issuesByDay.map((d) => ({
    date: format(new Date(d._id), 'MMM dd'),
    issues: d.count,
  }));

  return (
    <div className="animate-fade-in">
      <div className="mb-8">
        <h1 className="page-title">Dashboard</h1>
        <p className="text-gray-500 dark:text-slate-400 text-sm mt-1">Library overview and analytics.</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 mb-8">
        <StatCard label="Total Books" value={stats.totalBooks} icon={FiBook} color="primary" />
        <StatCard label="Active Users" value={stats.totalUsers} icon={FiUsers} color="blue" />
        <StatCard label="Issued Books" value={stats.totalIssued} icon={FiFileText} color="purple" />
        <StatCard label="Overdue" value={stats.overdueCount} icon={FiAlertCircle} color={stats.overdueCount > 0 ? 'red' : 'emerald'} />
        <StatCard label="Pending" value={stats.pendingRequests} icon={FiClock} color="amber" />
        <StatCard label="Fines (Unpaid)" value={formatCurrency(stats.totalFinesUnpaid)} icon={FiDollarSign} color={stats.totalFinesUnpaid > 0 ? 'red' : 'emerald'} />
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
        {/* Issue trend */}
        <div className="card p-5 lg:col-span-2">
          <h2 className="section-title mb-4">Issue Trend (Last 30 Days)</h2>
          {chartData.length === 0 ? (
            <div className="h-48 flex items-center justify-center text-gray-400 text-sm">No data yet</div>
          ) : (
            <ResponsiveContainer width="100%" height={220}>
              <AreaChart data={chartData}>
                <defs>
                  <linearGradient id="issueGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%"  stopColor="#9B1C1C" stopOpacity={isDark ? 0.45 : 0.25} />
                    <stop offset="95%" stopColor="#9B1C1C" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid
                  strokeDasharray="3 3"
                  stroke={isDark ? 'rgba(210,50,50,0.12)' : '#e5e7eb'}
                />
                <XAxis
                  dataKey="date"
                  tick={{ fontSize: 11, fill: isDark ? 'rgba(255,170,170,0.50)' : '#9ca3af' }}
                  axisLine={{ stroke: isDark ? 'rgba(210,50,50,0.15)' : '#e5e7eb' }}
                  tickLine={false}
                />
                <YAxis
                  allowDecimals={false}
                  tick={{ fontSize: 11, fill: isDark ? 'rgba(255,170,170,0.50)' : '#9ca3af' }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  contentStyle={{
                    borderRadius: 10,
                    fontSize: 12,
                    backgroundColor: isDark ? '#2a0606' : '#fff',
                    border: isDark ? '1px solid rgba(210,50,50,0.25)' : '1px solid #e5e7eb',
                    color: isDark ? '#ffd7d7' : '#111827',
                    boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="issues"
                  stroke="#9B1C1C"
                  fill="url(#issueGrad)"
                  strokeWidth={2.5}
                  dot={false}
                  activeDot={{ r: 4, fill: '#9B1C1C', stroke: isDark ? '#2a0606' : '#fff', strokeWidth: 2 }}
                  name="Issues"
                />
              </AreaChart>
            </ResponsiveContainer>
          )}
        </div>

        {/* Category breakdown */}
        <div className="card p-5">
          <h2 className="section-title mb-4">Top Categories</h2>
          {topCategories.length === 0 ? (
            <div className="h-48 flex items-center justify-center text-gray-400 text-sm">No data yet</div>
          ) : (
            <ResponsiveContainer width="100%" height={220}>
              <PieChart>
                <Pie
                  data={topCategories}
                  dataKey="count"
                  nameKey="_id"
                  cx="50%"
                  cy="46%"
                  outerRadius={72}
                  innerRadius={28}
                  paddingAngle={2}
                  labelLine={false}
                >
                  {topCategories.map((_, i) => (
                    <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} stroke="transparent" />
                  ))}
                </Pie>
                <Tooltip
                  formatter={(v, n) => [v, n]}
                  contentStyle={{
                    borderRadius: 10,
                    fontSize: 12,
                    backgroundColor: isDark ? '#2a0606' : '#fff',
                    border: isDark ? '1px solid rgba(210,50,50,0.25)' : '1px solid #e5e7eb',
                    color: isDark ? '#ffd7d7' : '#111827',
                    boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
                  }}
                />
                <Legend
                  iconSize={9}
                  iconType="circle"
                  wrapperStyle={{ fontSize: 11, color: isDark ? 'rgba(255,170,170,0.60)' : '#6b7280' }}
                  formatter={(val) => val.length > 13 ? val.slice(0, 13) + '…' : val}
                />
              </PieChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>

      {/* Recent Issues */}
      <div className="card p-5">
        <div className="flex items-center justify-between mb-4">
          <h2 className="section-title">Recent Issue Requests</h2>
          <Link to="/admin/issues" className="text-xs text-primary-600 dark:text-primary-400 flex items-center gap-1 hover:gap-2 transition-all">
            Manage all <FiArrowRight size={12} />
          </Link>
        </div>

        {recentIssues.length === 0 ? (
          <p className="text-sm text-gray-400 text-center py-8">No recent activity</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-100 dark:border-slate-700 text-left text-xs text-gray-400 dark:text-slate-400 uppercase tracking-wider">
                  <th className="pb-3 font-semibold">Book</th>
                  <th className="pb-3 font-semibold">User</th>
                  <th className="pb-3 font-semibold">Status</th>
                  <th className="pb-3 font-semibold">Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50 dark:divide-slate-700/50">
                {recentIssues.map((issue) => (
                  <tr key={issue._id} className="group hover:bg-gray-50 dark:hover:bg-slate-700/30">
                    <td className="py-3 pr-4">
                      <div className="flex items-center gap-3">
                        <img
                          src={issue.book?.coverImage || BOOK_PLACEHOLDER}
                          alt={issue.book?.title}
                          className="w-8 h-11 rounded object-cover flex-shrink-0"
                          onError={imgFallback}
                        />
                        <div className="min-w-0">
                          <p className="font-medium text-gray-900 dark:text-white truncate max-w-[160px]">{issue.book?.title}</p>
                          <p className="text-xs text-gray-400 truncate">{issue.book?.author}</p>
                        </div>
                      </div>
                    </td>
                    <td className="py-3 pr-4">
                      <p className="font-medium text-gray-900 dark:text-white">{issue.user?.name}</p>
                      <p className="text-xs text-gray-400">{issue.user?.studentId}</p>
                    </td>
                    <td className="py-3 pr-4"><Badge status={issue.status} /></td>
                    <td className="py-3 text-gray-400 text-xs whitespace-nowrap">{formatDate(issue.requestDate)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
