import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Users, Search, Eye, UserCheck, UserX, RefreshCw } from 'lucide-react';
import { adminAPI } from '../services/adminAPI';
import { useAuth } from '../contexts/AuthContext';
import dayjs from 'dayjs';

interface User {
  _id: string;
  fullName: string;
  email: string;
  phoneNumber?: string;
  emailVerified: boolean;
  isActive: boolean;
  walletAddress?: string;
  kycId?: {
    status: string;
    submittedAt?: string;
  };
  createdAt: string;
  lastLogin?: string;
}

export const UsersPage: React.FC = () => {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [kycFilter, setKycFilter] = useState('');
  
  const navigate = useNavigate();
  const { hasPermission } = useAuth();

  useEffect(() => {
    fetchUsers();
  }, [searchTerm, kycFilter]);

  const fetchUsers = async () => {
    try {
      setLoading(true);
      const response = await adminAPI.getUsers({
        search: searchTerm,
        kycStatus: kycFilter,
        limit: 50
      });

      if (response.success) {
        setUsers(response.users);
      }
    } catch (error: any) {
      console.error('Failed to fetch users:', error);
    } finally {
      setLoading(false);
    }
  };

  const getKYCStatusBadge = (kycId: any) => {
    if (!kycId) {
      return <span className="status-badge status-notstarted">Not Started</span>;
    }

    const status = kycId.status;
    return (
      <span className={`status-badge status-${status}`}>
        {status.charAt(0).toUpperCase() + status.slice(1)}
      </span>
    );
  };

  const handleUserStatusToggle = async (userId: string, currentStatus: boolean) => {
    try {
      await adminAPI.updateUserStatus(userId, !currentStatus, 'Status changed from admin dashboard');
      fetchUsers(); // Refresh the list
    } catch (error: any) {
      console.error('Failed to update user status:', error);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold text-gray-900">User Management</h1>
        <button onClick={fetchUsers} className="btn-secondary flex items-center">
          <RefreshCw className="h-4 w-4 mr-2" />
          Refresh
        </button>
      </div>

      {/* Filters */}
      <div className="card">
        <div className="card-body">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
              <input
                type="text"
                placeholder="Search users..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="form-input pl-10"
              />
            </div>
            <select
              value={kycFilter}
              onChange={(e) => setKycFilter(e.target.value)}
              className="form-input"
            >
              <option value="">All KYC Statuses</option>
              <option value="notstarted">Not Started</option>
              <option value="pending">Pending</option>
              <option value="approved">Approved</option>
              <option value="rejected">Rejected</option>
            </select>
          </div>
        </div>
      </div>

      {/* Users Table */}
      <div className="card">
        <div className="card-body p-0">
          {loading ? (
            <div className="flex justify-center items-center py-20">
              <RefreshCw className="animate-spin h-6 w-6 text-primary-500" />
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="table">
                <thead>
                  <tr>
                    <th>User</th>
                    <th>Phone</th>
                    <th>KYC Status</th>
                    <th>Account Status</th>
                    <th>Joined</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {users.map((user) => (
                    <tr key={user._id}>
                      <td>
                        <div className="flex items-center">
                          <div className="w-10 h-10 bg-primary-100 rounded-full flex items-center justify-center">
                            <Users className="h-5 w-5 text-primary-600" />
                          </div>
                          <div className="ml-3">
                            <p className="font-medium text-gray-900">{user.fullName}</p>
                            <p className="text-sm text-gray-500">{user.email}</p>
                          </div>
                        </div>
                      </td>
                      <td className="text-sm text-gray-900">
                        {user.phoneNumber || '-'}
                      </td>
                      <td>
                        {getKYCStatusBadge(user.kycId)}
                      </td>
                      <td>
                        <div className="flex items-center space-x-2">
                          <span className={`status-badge ${user.isActive ? 'status-approved' : 'status-rejected'}`}>
                            {user.isActive ? 'Active' : 'Inactive'}
                          </span>
                          {user.emailVerified && (
                            <span className="text-green-500 text-xs">✓ Verified</span>
                          )}
                        </div>
                      </td>
                      <td className="text-sm text-gray-900">
                        {dayjs(user.createdAt).format('MMM DD, YYYY')}
                      </td>
                      <td>
                        <div className="flex items-center space-x-2">
                          <button
                            onClick={() => navigate(`/users/${user._id}`)}
                            className="text-primary-600 hover:text-primary-700 p-1"
                            title="View Details"
                          >
                            <Eye className="h-4 w-4" />
                          </button>
                          {hasPermission('users', 'edit') && (
                            <button
                              onClick={() => handleUserStatusToggle(user._id, user.isActive)}
                              className={`p-1 ${user.isActive ? 'text-red-600 hover:text-red-700' : 'text-green-600 hover:text-green-700'}`}
                              title={user.isActive ? 'Deactivate' : 'Activate'}
                            >
                              {user.isActive ? <UserX className="h-4 w-4" /> : <UserCheck className="h-4 w-4" />}
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              
              {users.length === 0 && !loading && (
                <div className="text-center py-20">
                  <Users className="h-12 w-12 text-gray-300 mx-auto mb-4" />
                  <p className="text-gray-500">No users found</p>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
