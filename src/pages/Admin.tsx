import { useState, useEffect } from 'react';
import { Users, Flag, CheckCircle, XCircle, AlertTriangle, ShieldCheck } from 'lucide-react';
import { getAllUsers, getAllReports, updateReportStatus, banUser, unbanUser, verifyUser, unverifyUser, getUserStats } from '../services/adminService';
import { calculateAge } from '../lib/utils';

export const Admin = () => {
  const [activeTab, setActiveTab] = useState<'stats' | 'users' | 'reports'>('stats');
  const [users, setUsers] = useState<any[]>([]);
  const [reports, setReports] = useState<any[]>([]);
  const [stats, setStats] = useState({
    totalUsers: 0,
    verifiedUsers: 0,
    bannedUsers: 0,
    totalMatches: 0,
    pendingReports: 0,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setLoading(true);
    const statsData = await getUserStats();
    setStats(statsData);

    const { data: usersData } = await getAllUsers();
    if (usersData) setUsers(usersData);

    const { data: reportsData } = await getAllReports();
    if (reportsData) setReports(reportsData);

    setLoading(false);
  };

  const handleBanUser = async (userId: string, isBanned: boolean) => {
    if (isBanned) {
      await unbanUser(userId);
    } else {
      if (!confirm('Ban this user?')) return;
      await banUser(userId);
    }
    await loadData();
  };

  const handleVerifyUser = async (userId: string, isVerified: boolean) => {
    if (isVerified) {
      await unverifyUser(userId);
    } else {
      await verifyUser(userId);
    }
    await loadData();
  };

  const handleUpdateReport = async (reportId: string, status: 'pending' | 'reviewed' | 'resolved') => {
    await updateReportStatus(reportId, status);
    await loadData();
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-rose-600"></div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Admin Dashboard</h1>
        <p className="text-gray-600 mt-1">Manage users and moderate content</p>
      </div>

      <div className="bg-white rounded-2xl shadow-xl overflow-hidden">
        <div className="border-b border-gray-200">
          <nav className="flex">
            <button
              onClick={() => setActiveTab('stats')}
              className={`flex-1 px-6 py-4 text-center font-medium ${
                activeTab === 'stats'
                  ? 'border-b-2 border-rose-500 text-rose-600'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              Statistics
            </button>
            <button
              onClick={() => setActiveTab('users')}
              className={`flex-1 px-6 py-4 text-center font-medium ${
                activeTab === 'users'
                  ? 'border-b-2 border-rose-500 text-rose-600'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              Users
            </button>
            <button
              onClick={() => setActiveTab('reports')}
              className={`flex-1 px-6 py-4 text-center font-medium ${
                activeTab === 'reports'
                  ? 'border-b-2 border-rose-500 text-rose-600'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              Reports
            </button>
          </nav>
        </div>

        <div className="p-8">
          {activeTab === 'stats' && (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              <div className="bg-gradient-to-br from-blue-50 to-blue-100 p-6 rounded-xl">
                <div className="flex items-center justify-between mb-2">
                  <h3 className="text-lg font-semibold text-gray-900">Total Users</h3>
                  <Users className="w-8 h-8 text-blue-600" />
                </div>
                <p className="text-3xl font-bold text-gray-900">{stats.totalUsers}</p>
              </div>

              <div className="bg-gradient-to-br from-green-50 to-green-100 p-6 rounded-xl">
                <div className="flex items-center justify-between mb-2">
                  <h3 className="text-lg font-semibold text-gray-900">Verified Users</h3>
                  <CheckCircle className="w-8 h-8 text-green-600" />
                </div>
                <p className="text-3xl font-bold text-gray-900">{stats.verifiedUsers}</p>
              </div>

              <div className="bg-gradient-to-br from-red-50 to-red-100 p-6 rounded-xl">
                <div className="flex items-center justify-between mb-2">
                  <h3 className="text-lg font-semibold text-gray-900">Banned Users</h3>
                  <XCircle className="w-8 h-8 text-red-600" />
                </div>
                <p className="text-3xl font-bold text-gray-900">{stats.bannedUsers}</p>
              </div>

              <div className="bg-gradient-to-br from-purple-50 to-purple-100 p-6 rounded-xl">
                <div className="flex items-center justify-between mb-2">
                  <h3 className="text-lg font-semibold text-gray-900">Total Matches</h3>
                  <Users className="w-8 h-8 text-purple-600" />
                </div>
                <p className="text-3xl font-bold text-gray-900">{stats.totalMatches}</p>
              </div>

              <div className="bg-gradient-to-br from-orange-50 to-orange-100 p-6 rounded-xl">
                <div className="flex items-center justify-between mb-2">
                  <h3 className="text-lg font-semibold text-gray-900">Pending Reports</h3>
                  <AlertTriangle className="w-8 h-8 text-orange-600" />
                </div>
                <p className="text-3xl font-bold text-gray-900">{stats.pendingReports}</p>
              </div>
            </div>
          )}

          {activeTab === 'users' && (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-gray-200">
                    <th className="text-left py-3 px-4">User</th>
                    <th className="text-left py-3 px-4">Age</th>
                    <th className="text-left py-3 px-4">Location</th>
                    <th className="text-left py-3 px-4">Status</th>
                    <th className="text-left py-3 px-4">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {users.map((user) => (
                    <tr key={user.id} className="border-b border-gray-100 hover:bg-gray-50">
                      <td className="py-3 px-4">
                        <div>
                          <div className="font-semibold text-gray-900">{user.full_name}</div>
                          <div className="text-sm text-gray-600">{user.relationship_goal}</div>
                        </div>
                      </td>
                      <td className="py-3 px-4 text-gray-700">
                        {calculateAge(user.date_of_birth)}
                      </td>
                      <td className="py-3 px-4 text-gray-700">
                        {user.city}, {user.country}
                      </td>
                      <td className="py-3 px-4">
                        <div className="flex gap-2">
                          {user.verified && (
                            <span className="bg-blue-100 text-blue-700 px-2 py-1 rounded text-xs font-medium">
                              Verified
                            </span>
                          )}
                          {user.is_banned && (
                            <span className="bg-red-100 text-red-700 px-2 py-1 rounded text-xs font-medium">
                              Banned
                            </span>
                          )}
                          {user.is_admin && (
                            <span className="bg-purple-100 text-purple-700 px-2 py-1 rounded text-xs font-medium">
                              Admin
                            </span>
                          )}
                        </div>
                      </td>
                      <td className="py-3 px-4">
                        <div className="flex gap-2">
                          <button
                            onClick={() => handleVerifyUser(user.id, user.verified)}
                            className={`px-3 py-1 rounded text-sm font-medium ${
                              user.verified
                                ? 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                                : 'bg-blue-100 text-blue-700 hover:bg-blue-200'
                            }`}
                          >
                            {user.verified ? 'Unverify' : 'Verify'}
                          </button>
                          <button
                            onClick={() => handleBanUser(user.id, user.is_banned)}
                            className={`px-3 py-1 rounded text-sm font-medium ${
                              user.is_banned
                                ? 'bg-green-100 text-green-700 hover:bg-green-200'
                                : 'bg-red-100 text-red-700 hover:bg-red-200'
                            }`}
                          >
                            {user.is_banned ? 'Unban' : 'Ban'}
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {activeTab === 'reports' && (
            <div className="space-y-4">
              {reports.length === 0 ? (
                <div className="text-center py-12">
                  <Flag className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                  <p className="text-gray-600">No reports</p>
                </div>
              ) : (
                reports.map((report) => (
                  <div
                    key={report.id}
                    className="bg-gray-50 rounded-lg p-6 border border-gray-200"
                  >
                    <div className="flex items-start justify-between mb-4">
                      <div className="flex-1">
                        <div className="flex items-center gap-3 mb-2">
                          <span className="font-semibold text-gray-900">
                            Reporter: {report.reporter?.full_name || 'Unknown'}
                          </span>
                          <span className="text-gray-400">→</span>
                          <span className="font-semibold text-red-600">
                            Reported: {report.reported?.full_name || 'Unknown'}
                          </span>
                        </div>
                        <p className="text-gray-700 mb-2">
                          <span className="font-medium">Reason:</span> {report.reason}
                        </p>
                        <p className="text-sm text-gray-500">
                          {new Date(report.created_at).toLocaleString()}
                        </p>
                      </div>
                      <span
                        className={`px-3 py-1 rounded-full text-sm font-medium ${
                          report.status === 'pending'
                            ? 'bg-orange-100 text-orange-700'
                            : report.status === 'reviewed'
                            ? 'bg-blue-100 text-blue-700'
                            : 'bg-green-100 text-green-700'
                        }`}
                      >
                        {report.status}
                      </span>
                    </div>
                    <div className="flex gap-2">
                      <button
                        onClick={() => handleUpdateReport(report.id, 'reviewed')}
                        className="px-4 py-2 bg-blue-100 text-blue-700 rounded-lg hover:bg-blue-200 text-sm font-medium"
                      >
                        Mark Reviewed
                      </button>
                      <button
                        onClick={() => handleUpdateReport(report.id, 'resolved')}
                        className="px-4 py-2 bg-green-100 text-green-700 rounded-lg hover:bg-green-200 text-sm font-medium"
                      >
                        Mark Resolved
                      </button>
                      {report.reported && (
                        <button
                          onClick={() => handleBanUser(report.reported_user_id, report.reported.is_banned)}
                          className="px-4 py-2 bg-red-100 text-red-700 rounded-lg hover:bg-red-200 text-sm font-medium"
                        >
                          {report.reported.is_banned ? 'Unban User' : 'Ban User'}
                        </button>
                      )}
                    </div>
                  </div>
                ))
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
