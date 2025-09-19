import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, Users, Shield, Wallet, TrendingUp } from 'lucide-react';
import { adminAPI } from '../services/adminAPI';
import dayjs from 'dayjs';

interface UserDetails {
  _id: string;
  fullName: string;
  email: string;
  phoneNumber?: string;
  emailVerified: boolean;
  phoneVerified: boolean;
  walletAddress?: string;
  isActive: boolean;
  createdAt: string;
  lastLogin?: string;
  kycId?: {
    _id: string;
    status: string;
    submittedAt?: string;
    reviewedAt?: string;
  };
  transactionStats: {
    totalTransactions: number;
    totalAmount: number;
    successfulTransactions: number;
  };
}

export const UserDetailsPage: React.FC = () => {
  const { userId } = useParams<{ userId: string }>();
  const navigate = useNavigate();
  
  const [userDetails, setUserDetails] = useState<UserDetails | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string>('');

  useEffect(() => {
    if (userId) {
      fetchUserDetails();
    }
  }, [userId]);

  const fetchUserDetails = async () => {
    try {
      setLoading(true);
      setError('');
      const response = await adminAPI.getUserById(userId!);
      
      if (response.success) {
        setUserDetails(response.user);
      } else {
        setError(response.error || 'Failed to load user details');
      }
    } catch (error: any) {
      setError(error.message || 'Failed to load user details');
    } finally {
      setLoading(false);
    }
  };

  const getKYCStatusBadge = (kycId: any) => {
    if (!kycId) {
      return <span className="status-badge status-notstarted">Not Started</span>;
    }
    return <span className={`status-badge status-${kycId.status}`}>{kycId.status.charAt(0).toUpperCase() + kycId.status.slice(1)}</span>;
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center py-20">
        <div className="text-center">
          <Users className="animate-pulse h-8 w-8 text-primary-500 mx-auto mb-4" />
          <p className="text-gray-600">Loading user details...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-red-50 border border-red-200 rounded-lg p-6">
        <h3 className="text-lg font-medium text-red-800">Error Loading User Details</h3>
        <p className="text-red-600 mt-1">{error}</p>
      </div>
    );
  }

  if (!userDetails) return null;

  return (
    <div className="space-y-6">
      <div className="flex items-center space-x-4">
        <button 
          onClick={() => navigate('/users')}
          className="btn-secondary flex items-center"
        >
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back to Users
        </button>
        <h1 className="text-3xl font-bold text-gray-900">User Details</h1>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Basic Information */}
        <div className="lg:col-span-2">
          <div className="card">
            <div className="card-header">
              <h3 className="text-lg font-semibold text-gray-900">Basic Information</h3>
            </div>
            <div className="card-body">
              <div className="text-center mb-6">
                <div className="w-20 h-20 bg-primary-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Users className="h-10 w-10 text-primary-600" />
                </div>
                <h4 className="text-xl font-bold text-gray-900">{userDetails.fullName}</h4>
                <p className="text-gray-600">{userDetails.email}</p>
                <div className="mt-2">
                  <span className={`status-badge ${userDetails.isActive ? 'status-approved' : 'status-rejected'}`}>
                    {userDetails.isActive ? 'Active' : 'Inactive'}
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-3">
                  <div className="flex justify-between">
                    <span className="text-sm text-gray-600">Email:</span>
                    <div className="flex items-center space-x-2">
                      <span className="text-sm font-medium">{userDetails.email}</span>
                      {userDetails.emailVerified && (
                        <span className="text-green-500 text-xs">✓ Verified</span>
                      )}
                    </div>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm text-gray-600">Phone:</span>
                    <div className="flex items-center space-x-2">
                      <span className="text-sm font-medium">{userDetails.phoneNumber || 'Not provided'}</span>
                      {userDetails.phoneVerified && userDetails.phoneNumber && (
                        <span className="text-green-500 text-xs">✓ Verified</span>
                      )}
                    </div>
                  </div>
                </div>
                <div className="space-y-3">
                  <div className="flex justify-between">
                    <span className="text-sm text-gray-600">Joined:</span>
                    <span className="text-sm font-medium">{dayjs(userDetails.createdAt).format('MMM DD, YYYY')}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm text-gray-600">Last Login:</span>
                    <span className="text-sm font-medium">
                      {userDetails.lastLogin ? dayjs(userDetails.lastLogin).format('MMM DD, YYYY') : 'Never'}
                    </span>
                  </div>
                </div>
              </div>

              {userDetails.walletAddress && (
                <div className="mt-6 pt-4 border-t border-gray-200">
                  <span className="text-sm text-gray-600">Wallet Address:</span>
                  <p className="text-xs font-mono bg-gray-100 px-3 py-2 rounded-lg mt-1 break-all">
                    {userDetails.walletAddress}
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Statistics */}
        <div className="space-y-6">
          {/* KYC Status Card */}
          <div className="card">
            <div className="card-body text-center">
              <div className="p-3 bg-yellow-100 rounded-lg inline-block mb-3">
                <Shield className="h-6 w-6 text-yellow-600" />
              </div>
              <h4 className="text-sm font-medium text-gray-600 mb-2">KYC Status</h4>
              <div className="mb-4">{getKYCStatusBadge(userDetails.kycId)}</div>
              {userDetails.kycId && (
                <button 
                  onClick={() => navigate(`/kyc/${userDetails.kycId!._id}`)}
                  className="btn-primary w-full flex items-center justify-center"
                >
                  <Shield className="h-4 w-4 mr-2" />
                  View KYC Details
                </button>
              )}
            </div>
          </div>

          {/* Transaction Stats */}
          <div className="card">
            <div className="card-header">
              <h3 className="text-lg font-semibold text-gray-900">Transaction Summary</h3>
            </div>
            <div className="card-body space-y-4">
              <div className="text-center">
                <div className="p-3 bg-blue-100 rounded-lg inline-block mb-2">
                  <TrendingUp className="h-6 w-6 text-blue-600" />
                </div>
                <p className="text-2xl font-bold text-gray-900">{userDetails.transactionStats.totalTransactions}</p>
                <p className="text-sm text-gray-600">Total Transactions</p>
              </div>
              
              <div className="text-center">
                <p className="text-lg font-semibold text-green-600">{userDetails.transactionStats.successfulTransactions}</p>
                <p className="text-sm text-gray-600">Successful</p>
              </div>
              
              <div className="text-center">
                <div className="p-3 bg-green-100 rounded-lg inline-block mb-2">
                  <Wallet className="h-6 w-6 text-green-600" />
                </div>
                <p className="text-lg font-semibold text-primary-600">${userDetails.transactionStats.totalAmount.toFixed(2)}</p>
                <p className="text-sm text-gray-600">Total Volume</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
