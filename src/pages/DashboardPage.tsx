import React, { useState, useEffect } from 'react';
import { Users, Shield, TrendingUp, DollarSign, RefreshCw } from 'lucide-react';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend } from 'recharts';
import { adminAPI } from '../services/adminAPI';

interface DashboardStats {
  users: {
    total: number;
    active: number;
    emailVerified: number;
    withWallet: number;
  };
  kyc: {
    notstarted: number;
    pending: number;
    approved: number;
    rejected: number;
  };
  transactions: {
    total: number;
    confirmed: number;
    pending: number;
    failed: number;
    totalVolume: number;
  };
}

export const DashboardPage: React.FC = () => {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string>('');

  useEffect(() => {
    fetchDashboardStats();
  }, []);

  const fetchDashboardStats = async () => {
    try {
      setLoading(true);
      setError(''); // Clear previous errors
      console.log('🔄 Fetching dashboard stats...');
      const response = await adminAPI.getDashboardStats();
      console.log('📊 Dashboard stats response:', response);
      
      if (response.success) {
        setStats(response.stats);
        console.log('✅ Dashboard stats loaded successfully:', response.stats);
      } else {
        const errorMsg = response.error || 'Failed to load dashboard stats';
        console.error('❌ Dashboard stats error:', errorMsg);
        setError(errorMsg);
      }
    } catch (error: any) {
      const errorMsg = error.message || 'Failed to load dashboard stats';
      console.error('❌ Dashboard stats fetch error:', error);
      setError(errorMsg);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center py-20">
        <div className="text-center">
          <RefreshCw className="animate-spin h-8 w-8 text-primary-500 mx-auto mb-4" />
          <p className="text-gray-600">Loading dashboard...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-red-50 border border-red-200 rounded-lg p-6">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-lg font-medium text-red-800">Error Loading Dashboard</h3>
            <p className="text-red-600 mt-1">{error}</p>
          </div>
          <button onClick={fetchDashboardStats} className="btn-primary">
            Retry
          </button>
        </div>
      </div>
    );
  }

  if (!stats) return null;

  // Prepare chart data - ensure we have valid numbers
  const kycRawData = [
    { name: 'Not Started', value: stats.kyc.notstarted || 0, color: '#d1d5db' },
    { name: 'Pending', value: stats.kyc.pending || 0, color: '#f59e0b' },
    { name: 'Approved', value: stats.kyc.approved || 0, color: '#10b981' },
    { name: 'Rejected', value: stats.kyc.rejected || 0, color: '#ef4444' }
  ];

  console.log('📊 KYC Raw Data:', kycRawData);

  // Include all data in chart, even zero values (they'll be visually minimal)
  const kycChartData = kycRawData; // Show all statuses
  
  // Check if we have any meaningful data
  const totalKYCCount = kycRawData.reduce((sum, item) => sum + item.value, 0);
  const hasKYCData = totalKYCCount > 0;

  console.log('📊 KYC Chart Data:', { kycChartData, hasKYCData, totalKYCCount });

  const userVerificationRate = stats.users.total > 0 
    ? Math.round((stats.users.emailVerified / stats.users.total) * 100) 
    : 0;

  const kycCompletionRate = stats.users.total > 0 
    ? Math.round((stats.kyc.approved / stats.users.total) * 100) 
    : 0;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold text-gray-900">Dashboard Overview</h1>
        <button onClick={fetchDashboardStats} className="btn-secondary flex items-center">
          <RefreshCw className="h-4 w-4 mr-2" />
          Refresh
        </button>
      </div>

      {/* Key Metrics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="card">
          <div className="card-body">
            <div className="flex items-center">
              <div className="p-3 bg-primary-100 rounded-lg">
                <Users className="h-6 w-6 text-primary-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Total Users</p>
                <p className="text-2xl font-bold text-gray-900">{stats.users.total}</p>
                <p className="text-xs text-gray-500">{stats.users.active} active users</p>
              </div>
            </div>
          </div>
        </div>

        <div className="card">
          <div className="card-body">
            <div className="flex items-center">
              <div className="p-3 bg-yellow-100 rounded-lg">
                <Shield className="h-6 w-6 text-yellow-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Pending KYC</p>
                <p className="text-2xl font-bold text-gray-900">{stats.kyc.pending}</p>
                <p className="text-xs text-gray-500">{stats.kyc.approved} approved</p>
              </div>
            </div>
          </div>
        </div>

        <div className="card">
          <div className="card-body">
            <div className="flex items-center">
              <div className="p-3 bg-blue-100 rounded-lg">
                <TrendingUp className="h-6 w-6 text-blue-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Transactions</p>
                <p className="text-2xl font-bold text-gray-900">{stats.transactions.total}</p>
                <p className="text-xs text-gray-500">{stats.transactions.confirmed} confirmed</p>
              </div>
            </div>
          </div>
        </div>

        <div className="card">
          <div className="card-body">
            <div className="flex items-center">
              <div className="p-3 bg-green-100 rounded-lg">
                <DollarSign className="h-6 w-6 text-green-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Total Volume</p>
                <p className="text-2xl font-bold text-gray-900">${stats.transactions.totalVolume.toFixed(2)}</p>
                <p className="text-xs text-gray-500">Transaction volume</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Progress Indicators */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="card">
          <div className="card-header">
            <h3 className="text-lg font-semibold text-gray-900">User Verification Rate</h3>
          </div>
          <div className="card-body">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm text-gray-600">Email Verification</span>
              <span className="text-sm font-medium">{userVerificationRate}%</span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-2">
              <div 
                className="bg-primary-500 h-2 rounded-full transition-all duration-300"
                style={{ width: `${userVerificationRate}%` }}
              />
            </div>
            <p className="text-xs text-gray-500 mt-2">
              {stats.users.emailVerified} of {stats.users.total} users have verified their email
            </p>
          </div>
        </div>

        <div className="card">
          <div className="card-header">
            <h3 className="text-lg font-semibold text-gray-900">KYC Completion Rate</h3>
          </div>
          <div className="card-body">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm text-gray-600">KYC Completion</span>
              <span className="text-sm font-medium">{kycCompletionRate}%</span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-2">
              <div 
                className="bg-green-500 h-2 rounded-full transition-all duration-300"
                style={{ width: `${kycCompletionRate}%` }}
              />
            </div>
            <p className="text-xs text-gray-500 mt-2">
              {stats.kyc.approved} of {stats.users.total} users have completed KYC
            </p>
          </div>
        </div>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="card">
          <div className="card-header">
            <h3 className="text-lg font-semibold text-gray-900">KYC Status Distribution</h3>
          </div>
          <div className="card-body">
            {hasKYCData ? (
              <div className="w-full">
                <ResponsiveContainer width="100%" height={350}>
                  <PieChart margin={{ top: 20, right: 20, bottom: 60, left: 20 }}>
                    <Pie
                      data={kycChartData}
                      cx="50%"
                      cy="45%"
                      labelLine={false}
                      label={({ name, value, percent }) => {
                        // Show labels for percentages > 3%
                        const percentValue = (percent || 0) * 100;
                        if (percentValue < 3) return '';
                        return `${percentValue.toFixed(0)}%`;
                      }}
                      outerRadius={90}
                      innerRadius={30}
                      paddingAngle={2}
                      dataKey="value"
                      stroke="#ffffff"
                      strokeWidth={2}
                    >
                      {kycChartData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip 
                      formatter={(value: number, name: string) => [
                        `${value} users`, 
                        name
                      ]}
                      labelFormatter={() => 'KYC Status'}
                      contentStyle={{
                        backgroundColor: '#ffffff',
                        border: '1px solid #e5e7eb',
                        borderRadius: '8px',
                        boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)',
                        fontSize: '14px'
                      }}
                    />
                    <Legend 
                      verticalAlign="bottom" 
                      height={40}
                      wrapperStyle={{ paddingTop: '20px' }}
                      formatter={(value, entry: any) => (
                        <span style={{ color: entry.color, fontSize: '12px' }}>
                          {value} ({kycChartData.find(item => item.name === value)?.value || 0})
                        </span>
                      )}
                    />
                  </PieChart>
                </ResponsiveContainer>
                
                
              </div>
            ) : (
              <div className="flex items-center justify-center h-96 text-gray-500">
                <div className="text-center">
                  <Shield className="h-16 w-16 mx-auto mb-4 text-gray-300" />
                  <p className="text-lg font-medium">No Users Yet</p>
                  <p className="text-sm mt-2">Chart will appear when users register and start KYC</p>
                </div>
              </div>
            )}
          </div>
        </div>

        <div className="card">
          <div className="card-header">
            <h3 className="text-lg font-semibold text-gray-900">KYC Status Breakdown</h3>
          </div>
          <div className="card-body">
            <div className="space-y-4">
              {kycRawData.map((item, index) => {
                const percentage = totalKYCCount > 0 ? ((item.value / totalKYCCount) * 100).toFixed(1) : '0.0';
                return (
                  <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                    <div className="flex items-center">
                      <div 
                        className="w-4 h-4 rounded-full mr-3 border border-gray-200"
                        style={{ backgroundColor: item.color }}
                      ></div>
                      <span className="text-sm font-medium text-gray-700">{item.name}</span>
                    </div>
                    <div className="text-right">
                      <span className="text-sm font-bold text-gray-900">{item.value}</span>
                      <span className="text-xs text-gray-500 ml-2">({percentage}%)</span>
                    </div>
                  </div>
                );
              })}
              
              {totalKYCCount === 0 && (
                <div className="text-center py-8 text-gray-500">
                  <Shield className="h-8 w-8 mx-auto mb-2 text-gray-300" />
                  <p className="text-sm">No KYC data available</p>
                </div>
              )}
              
              {/* Visual progress bar for each status */}
              {totalKYCCount > 0 && (
                <div className="mt-6">
                  <h4 className="text-sm font-medium text-gray-700 mb-3">Visual Distribution</h4>
                  <div className="flex h-3 bg-gray-200 rounded-full overflow-hidden">
                    {kycRawData.map((item, index) => {
                      const width = totalKYCCount > 0 ? (item.value / totalKYCCount) * 100 : 0;
                      return width > 0 ? (
                        <div
                          key={index}
                          className="h-full transition-all duration-500"
                          style={{
                            backgroundColor: item.color,
                            width: `${width}%`
                          }}
                          title={`${item.name}: ${item.value} users (${width.toFixed(1)}%)`}
                        />
                      ) : null;
                    })}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};