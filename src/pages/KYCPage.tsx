import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Shield, Eye, CheckCircle, XCircle, RefreshCw, Users } from 'lucide-react';
import { adminAPI } from '../services/adminAPI';
import { useAuth } from '../contexts/AuthContext';
import dayjs from 'dayjs';

interface KYCSubmission {
  _id: string;
  userId: {
    _id: string;
    fullName: string;
    email: string;
    phoneNumber?: string;
    createdAt: string;
  };
  status: 'notstarted' | 'pending' | 'approved' | 'rejected';
  personalInfo: {
    firstName: string;
    lastName: string;
    dateOfBirth: string;
    address: string;
    city: string;
    postalCode: string;
    country: string;
  };
  documentInfo: {
    type: string;
    frontImagePath: string;
    backImagePath?: string;
  };
  submittedAt: string;
  reviewedAt?: string;
  verificationNotes?: string;
}

export const KYCPage: React.FC = () => {
  const [submissions, setSubmissions] = useState<KYCSubmission[]>([]);
  const [loading, setLoading] = useState(false);
  const [statusFilter, setStatusFilter] = useState('pending');
  const [selectedSubmission, setSelectedSubmission] = useState<KYCSubmission | null>(null);
  const [showReviewModal, setShowReviewModal] = useState(false);
  const [reviewNotes, setReviewNotes] = useState('');
  const [reviewStatus, setReviewStatus] = useState<'approved' | 'rejected'>('approved');
  
  const navigate = useNavigate();
  const { hasPermission } = useAuth();

  useEffect(() => {
    fetchKYCSubmissions();
  }, [statusFilter]);

  const fetchKYCSubmissions = async () => {
    try {
      setLoading(true);
      const response = await adminAPI.getKYCSubmissions({
        status: statusFilter,
        limit: 50
      });

      if (response.success) {
        setSubmissions(response.kycSubmissions);
      }
    } catch (error: any) {
      console.error('Failed to fetch KYC submissions:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleReviewSubmit = async () => {
    if (!selectedSubmission) return;

    try {
      await adminAPI.updateKYCStatus(selectedSubmission._id, reviewStatus, reviewNotes);
      setShowReviewModal(false);
      setSelectedSubmission(null);
      setReviewNotes('');
      fetchKYCSubmissions();
    } catch (error: any) {
      console.error('Failed to update KYC status:', error);
    }
  };

  const getStatusBadge = (status: string) => {
    return <span className={`status-badge status-${status}`}>{status.charAt(0).toUpperCase() + status.slice(1)}</span>;
  };

  const getDocumentTypeName = (type: string) => {
    const types = {
      passport: 'Passport',
      driving_license: 'Driving License',
      national_id: 'National ID'
    };
    return types[type as keyof typeof types] || type;
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold text-gray-900">KYC Management</h1>
        <button onClick={fetchKYCSubmissions} className="btn-secondary flex items-center">
          <RefreshCw className="h-4 w-4 mr-2" />
          Refresh
        </button>
      </div>

      {/* Filter */}
      <div className="card">
        <div className="card-body">
          <div className="flex items-center space-x-4">
            <label className="text-sm font-medium text-gray-700">Filter by Status:</label>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="form-input w-48"
            >
              <option value="">All Statuses</option>
              <option value="pending">Pending Review</option>
              <option value="approved">Approved</option>
              <option value="rejected">Rejected</option>
            </select>
          </div>
        </div>
      </div>

      {/* KYC Submissions Table */}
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
                    <th>Document Type</th>
                    <th>Status</th>
                    <th>Submitted</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {submissions.map((submission) => (
                    <tr key={submission._id}>
                      <td>
                        <div className="flex items-center">
                          <div className="w-10 h-10 bg-primary-100 rounded-full flex items-center justify-center">
                            <Users className="h-5 w-5 text-primary-600" />
                          </div>
                          <div className="ml-3">
                            <p className="font-medium text-gray-900">{submission.userId.fullName}</p>
                            <p className="text-sm text-gray-500">{submission.userId.email}</p>
                          </div>
                        </div>
                      </td>
                      <td className="text-sm text-gray-900">
                        {getDocumentTypeName(submission.documentInfo?.type || '')}
                      </td>
                      <td>
                        {getStatusBadge(submission.status)}
                      </td>
                      <td className="text-sm text-gray-900">
                        {submission.submittedAt ? dayjs(submission.submittedAt).format('MMM DD, YYYY') : '-'}
                      </td>
                      <td>
                        <div className="flex items-center space-x-2">
                          <button
                            onClick={() => navigate(`/kyc/${submission._id}`)}
                            className="text-primary-600 hover:text-primary-700 p-1"
                            title="View Details"
                          >
                            <Eye className="h-4 w-4" />
                          </button>
                          {submission.status === 'pending' && hasPermission('kyc', 'approve') && (
                            <>
                              <button
                                onClick={() => {
                                  setSelectedSubmission(submission);
                                  setReviewStatus('approved');
                                  setShowReviewModal(true);
                                }}
                                className="text-green-600 hover:text-green-700 p-1"
                                title="Approve"
                              >
                                <CheckCircle className="h-4 w-4" />
                              </button>
                              <button
                                onClick={() => {
                                  setSelectedSubmission(submission);
                                  setReviewStatus('rejected');
                                  setShowReviewModal(true);
                                }}
                                className="text-red-600 hover:text-red-700 p-1"
                                title="Reject"
                              >
                                <XCircle className="h-4 w-4" />
                              </button>
                            </>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              
              {submissions.length === 0 && !loading && (
                <div className="text-center py-20">
                  <Shield className="h-12 w-12 text-gray-300 mx-auto mb-4" />
                  <p className="text-gray-500">No KYC submissions found</p>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Review Modal */}
      {showReviewModal && selectedSubmission && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-md mx-4">
            <h3 className="text-lg font-semibold mb-4">
              Review KYC Submission
            </h3>
            
            <div className="mb-4">
              <p className="text-sm text-gray-600">User:</p>
              <p className="font-medium">{selectedSubmission.userId.fullName}</p>
              <p className="text-sm text-gray-500">{selectedSubmission.userId.email}</p>
            </div>

            <div className="mb-4">
              <label className="form-label">Decision</label>
              <select
                value={reviewStatus}
                onChange={(e) => setReviewStatus(e.target.value as 'approved' | 'rejected')}
                className="form-input"
              >
                <option value="approved">Approve</option>
                <option value="rejected">Reject</option>
              </select>
            </div>

            <div className="mb-6">
              <label className="form-label">Review Notes</label>
              <textarea
                value={reviewNotes}
                onChange={(e) => setReviewNotes(e.target.value)}
                className="form-input"
                rows={3}
                placeholder="Enter review notes..."
                required
              />
            </div>

            <div className="flex space-x-3">
              <button
                onClick={handleReviewSubmit}
                disabled={!reviewNotes.trim()}
                className="btn-primary flex-1 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Submit Review
              </button>
              <button
                onClick={() => {
                  setShowReviewModal(false);
                  setSelectedSubmission(null);
                  setReviewNotes('');
                }}
                className="btn-secondary"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
