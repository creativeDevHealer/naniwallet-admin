import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, Users, Shield, CheckCircle, XCircle, Download } from 'lucide-react';
import { adminAPI } from '../services/adminAPI';
import { useAuth } from '../contexts/AuthContext';
import { ImageModal } from '../components/ImageModal';
import dayjs from 'dayjs';

interface KYCDetails {
  _id: string;
  userId: {
    _id: string;
    fullName: string;
    email: string;
    phoneNumber?: string;
    walletAddress?: string;
    createdAt: string;
  };
  status: string;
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

export const KYCDetailsPage: React.FC = () => {
  const { kycId } = useParams<{ kycId: string }>();
  const navigate = useNavigate();
  const { hasPermission } = useAuth();
  
  const [kycDetails, setKycDetails] = useState<KYCDetails | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string>('');
  const [reviewNotes, setReviewNotes] = useState('');
  const [reviewStatus, setReviewStatus] = useState<'approved' | 'rejected'>('approved');
  
  // Image modal state
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalImageUrl, setModalImageUrl] = useState('');
  const [modalImageTitle, setModalImageTitle] = useState('');
  const [modalDownloadHandler, setModalDownloadHandler] = useState<(() => void) | undefined>();

  // Helper function to get image URL with fallback
  const getImageUrl = (imagePath: string) => {
    const cleanPath = imagePath.replace(/\\/g, '/');
    return `http://34.223.50.227:3000/${cleanPath}`;
  };

  // Helper function to get API image URL
  const getApiImageUrl = (imagePath: string) => {
    const path = imagePath.replace(/\\/g, '/');
    const pathParts = path.split('/');
    if (pathParts.length >= 2) {
      const folder = pathParts[pathParts.length - 2];
      const filename = pathParts[pathParts.length - 1];
      return `http://34.223.50.227:3000/api/image/${folder}/${filename}`;
    }
    return '';
  };

  // Function to open image in modal
  const openImageModal = (imagePath: string, title: string) => {
    const imageUrl = getImageUrl(imagePath);
    setModalImageUrl(imageUrl);
    setModalImageTitle(title);
    
    // Set download handler
    const downloadHandler = () => {
      const path = imagePath.replace(/\\/g, '/');
      const pathParts = path.split('/');
      if (pathParts.length >= 2) {
        const folder = pathParts[pathParts.length - 2];
        const filename = pathParts[pathParts.length - 1];
        
        fetch(`http://34.223.50.227:3000/api/image/${folder}/${filename}`)
          .then(response => response.blob())
          .then(blob => {
            const url = window.URL.createObjectURL(blob);
            const link = document.createElement('a');
            link.href = url;
            link.download = `${title.toLowerCase().replace(' ', '-')}-${filename}`;
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
            window.URL.revokeObjectURL(url);
          })
          .catch(error => {
            console.error('Download failed:', error);
            window.open(`http://34.223.50.227:3000/api/image/${folder}/${filename}`, '_blank');
          });
      }
    };
    
    setModalDownloadHandler(() => downloadHandler);
    setIsModalOpen(true);
  };

  // Function to close modal
  const closeImageModal = () => {
    setIsModalOpen(false);
    setModalImageUrl('');
    setModalImageTitle('');
    setModalDownloadHandler(undefined);
  };

  useEffect(() => {
    if (kycId) {
      fetchKYCDetails();
    }
  }, [kycId]);

  const fetchKYCDetails = async () => {
    try {
      setLoading(true);
      setError('');
      const response = await adminAPI.getKYCById(kycId!);
      
      if (response.success) {
        setKycDetails(response.kyc);
      } else {
        setError(response.error || 'Failed to load KYC details');
      }
    } catch (error: any) {
      setError(error.message || 'Failed to load KYC details');
    } finally {
      setLoading(false);
    }
  };

  const handleStatusUpdate = async () => {
    if (!kycDetails || !reviewNotes.trim()) return;

    try {
      const response = await adminAPI.updateKYCStatus(kycDetails._id, reviewStatus, reviewNotes);
      if (response.success) {
        fetchKYCDetails(); // Refresh data
        setReviewNotes('');
      }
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
      national_id: 'National ID Card'
    };
    return types[type as keyof typeof types] || type;
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center py-20">
        <div className="text-center">
          <Shield className="animate-pulse h-8 w-8 text-primary-500 mx-auto mb-4" />
          <p className="text-gray-600">Loading KYC details...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-red-50 border border-red-200 rounded-lg p-6">
        <h3 className="text-lg font-medium text-red-800">Error Loading KYC Details</h3>
        <p className="text-red-600 mt-1">{error}</p>
      </div>
    );
  }

  if (!kycDetails) return null;

  return (
    <div className="space-y-6">
      <div className="flex items-center space-x-4">
        <button 
          onClick={() => navigate('/kyc')}
          className="btn-secondary flex items-center"
        >
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back to KYC Management
        </button>
        <h1 className="text-3xl font-bold text-gray-900">KYC Verification Details</h1>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* User Information */}
        <div className="card">
          <div className="card-header">
            <h3 className="text-lg font-semibold text-gray-900">User Information</h3>
          </div>
          <div className="card-body">
            <div className="text-center mb-6">
              <div className="w-16 h-16 bg-primary-100 rounded-full flex items-center justify-center mx-auto mb-3">
                <Users className="h-8 w-8 text-primary-600" />
              </div>
              <h4 className="text-lg font-semibold text-gray-900">{kycDetails.userId.fullName}</h4>
              <p className="text-gray-600">{kycDetails.userId.email}</p>
            </div>
            
            <div className="space-y-3">
              <div className="flex justify-between">
                <span className="text-sm text-gray-600">Phone:</span>
                <span className="text-sm font-medium">{kycDetails.userId.phoneNumber || 'Not provided'}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm text-gray-600">Wallet:</span>
                <span className="text-xs font-mono bg-gray-100 px-2 py-1 rounded">
                  {kycDetails.userId.walletAddress || 'Not set'}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm text-gray-600">Joined:</span>
                <span className="text-sm font-medium">{dayjs(kycDetails.userId.createdAt).format('MMM DD, YYYY')}</span>
              </div>
            </div>
          </div>
        </div>

        {/* KYC Status */}
        <div className="card">
          <div className="card-header">
            <h3 className="text-lg font-semibold text-gray-900">KYC Status</h3>
          </div>
          <div className="card-body">
            <div className="space-y-4">
              <div>
                <span className="text-sm text-gray-600">Current Status:</span>
                <div className="mt-1">{getStatusBadge(kycDetails.status)}</div>
              </div>
              
              <div className="space-y-3">
                <div className="flex justify-between">
                  <span className="text-sm text-gray-600">Submitted:</span>
                  <span className="text-sm font-medium">
                    {kycDetails.submittedAt ? dayjs(kycDetails.submittedAt).format('MMM DD, YYYY HH:mm') : 'Not submitted'}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm text-gray-600">Reviewed:</span>
                  <span className="text-sm font-medium">
                    {kycDetails.reviewedAt ? dayjs(kycDetails.reviewedAt).format('MMM DD, YYYY HH:mm') : 'Not reviewed'}
                  </span>
                </div>
              </div>

              {kycDetails.verificationNotes && (
                <div>
                  <span className="text-sm text-gray-600">Review Notes:</span>
                  <div className="mt-1 p-3 bg-gray-50 rounded-lg text-sm">
                    {kycDetails.verificationNotes}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Personal Information */}
      <div className="card">
        <div className="card-header">
          <h3 className="text-lg font-semibold text-gray-900">Personal Information</h3>
        </div>
        <div className="card-body">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-3">
              <div className="flex justify-between">
                <span className="text-sm text-gray-600">First Name:</span>
                <span className="text-sm font-medium">{kycDetails.personalInfo?.firstName || 'Not provided'}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm text-gray-600">Last Name:</span>
                <span className="text-sm font-medium">{kycDetails.personalInfo?.lastName || 'Not provided'}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm text-gray-600">Date of Birth:</span>
                <span className="text-sm font-medium">
                  {kycDetails.personalInfo?.dateOfBirth ? dayjs(kycDetails.personalInfo.dateOfBirth).format('MMM DD, YYYY') : 'Not provided'}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm text-gray-600">Country:</span>
                <span className="text-sm font-medium">{kycDetails.personalInfo?.country || 'Not provided'}</span>
              </div>
            </div>
            <div className="space-y-3">
              <div className="flex justify-between">
                <span className="text-sm text-gray-600">City:</span>
                <span className="text-sm font-medium">{kycDetails.personalInfo?.city || 'Not provided'}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm text-gray-600">Postal Code:</span>
                <span className="text-sm font-medium">{kycDetails.personalInfo?.postalCode || 'Not provided'}</span>
              </div>
              <div className="col-span-2">
                <span className="text-sm text-gray-600">Address:</span>
                <p className="text-sm font-medium mt-1">{kycDetails.personalInfo?.address || 'Not provided'}</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Document Information */}
      <div className="card">
        <div className="card-header">
          <h3 className="text-lg font-semibold text-gray-900">Identity Documents</h3>
        </div>
        <div className="card-body">
          <div className="mb-4">
            <span className="text-sm text-gray-600">Document Type:</span>
            <span className="ml-2 px-2 py-1 bg-blue-100 text-blue-700 rounded text-sm">
              {getDocumentTypeName(kycDetails.documentInfo?.type || '')}
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Front Image */}
            <div className="text-center">
              <h4 className="text-sm font-medium text-gray-700 mb-3">Front Side</h4>
              {kycDetails.documentInfo?.frontImagePath ? (
                <div>
                  <div 
                    className="relative group cursor-pointer"
                    onClick={() => openImageModal(kycDetails.documentInfo.frontImagePath, 'Document Front Side')}
                  >
                    <img
                      src={getImageUrl(kycDetails.documentInfo.frontImagePath)}
                      alt="Document Front"
                      className="w-full max-w-sm mx-auto rounded-lg border border-gray-200 shadow-sm hover:shadow-lg transition-all duration-200 hover:border-blue-300"
                      onError={(e) => {
                        console.error('Failed to load front image via static route, trying API route:', e.currentTarget.src);
                        e.currentTarget.src = getApiImageUrl(kycDetails.documentInfo.frontImagePath);
                      }}
                      onLoad={() => {
                        console.log('Front image loaded successfully');
                      }}
                    />
                    
                    {/* Hover overlay */}
                    <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-30 transition-all duration-200 rounded-lg flex items-center justify-center">
                      <div className="opacity-0 group-hover:opacity-100 transition-opacity duration-200">
                        <div className="bg-white bg-opacity-90 rounded-full p-3">
                          <svg className="w-6 h-6 text-gray-700" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0zM10 7v3m0 0v3m0-3h3m-3 0H7" />
                          </svg>
                        </div>
                      </div>
                    </div>
                  </div>
                  <button
                    onClick={() => {
                      const path = kycDetails.documentInfo.frontImagePath?.replace(/\\/g, '/');
                      const pathParts = path?.split('/');
                      if (pathParts && pathParts.length >= 2) {
                        const folder = pathParts[pathParts.length - 2];
                        const filename = pathParts[pathParts.length - 1];
                        
                        // Use fetch to download via API endpoint
                        fetch(`http://34.223.50.227:3000/api/image/${folder}/${filename}`)
                          .then(response => response.blob())
                          .then(blob => {
                            const url = window.URL.createObjectURL(blob);
                            const link = document.createElement('a');
                            link.href = url;
                            link.download = `document-front-${filename}`;
                            document.body.appendChild(link);
                            link.click();
                            document.body.removeChild(link);
                            window.URL.revokeObjectURL(url);
                          })
                          .catch(error => {
                            console.error('Download failed:', error);
                            // Fallback: open in new tab
                            window.open(`http://34.223.50.227:3000/api/image/${folder}/${filename}`, '_blank');
                          });
                      }
                    }}
                    className="mt-2 btn-secondary flex items-center mx-auto"
                  >
                    <Download className="h-4 w-4 mr-2" />
                    Download
                  </button>
                </div>
              ) : (
                <div className="w-full h-48 bg-gray-100 rounded-lg flex items-center justify-center">
                  <p className="text-gray-500">No front image uploaded</p>
                </div>
              )}
            </div>

            {/* Back Image */}
            <div className="text-center">
              <h4 className="text-sm font-medium text-gray-700 mb-3">Back Side</h4>
              {kycDetails.documentInfo?.backImagePath ? (
                <div>
                  <div 
                    className="relative group cursor-pointer"
                    onClick={() => openImageModal(kycDetails.documentInfo.backImagePath!, 'Document Back Side')}
                  >
                    <img
                      src={getImageUrl(kycDetails.documentInfo.backImagePath)}
                      alt="Document Back"
                      className="w-full max-w-sm mx-auto rounded-lg border border-gray-200 shadow-sm hover:shadow-lg transition-all duration-200 hover:border-blue-300"
                      onError={(e) => {
                        console.error('Failed to load back image via static route, trying API route:', e.currentTarget.src);
                        e.currentTarget.src = getApiImageUrl(kycDetails.documentInfo.backImagePath!);
                      }}
                      onLoad={() => {
                        console.log('Back image loaded successfully');
                      }}
                    />
                    
                    {/* Hover overlay */}
                    <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-30 transition-all duration-200 rounded-lg flex items-center justify-center">
                      <div className="opacity-0 group-hover:opacity-100 transition-opacity duration-200">
                        <div className="bg-white bg-opacity-90 rounded-full p-3">
                          <svg className="w-6 h-6 text-gray-700" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0zM10 7v3m0 0v3m0-3h3m-3 0H7" />
                          </svg>
                        </div>
                      </div>
                    </div>
                  </div>
                  <button
                    onClick={() => {
                      const path = kycDetails.documentInfo.backImagePath?.replace(/\\/g, '/');
                      const pathParts = path?.split('/');
                      if (pathParts && pathParts.length >= 2) {
                        const folder = pathParts[pathParts.length - 2];
                        const filename = pathParts[pathParts.length - 1];
                        
                        // Use fetch to download via API endpoint
                        fetch(`http://34.223.50.227:3000/api/image/${folder}/${filename}`)
                          .then(response => response.blob())
                          .then(blob => {
                            const url = window.URL.createObjectURL(blob);
                            const link = document.createElement('a');
                            link.href = url;
                            link.download = `document-back-${filename}`;
                            document.body.appendChild(link);
                            link.click();
                            document.body.removeChild(link);
                            window.URL.revokeObjectURL(url);
                          })
                          .catch(error => {
                            console.error('Download failed:', error);
                            // Fallback: open in new tab
                            window.open(`http://34.223.50.227:3000/api/image/${folder}/${filename}`, '_blank');
                          });
                      }
                    }}
                    className="mt-2 btn-secondary flex items-center mx-auto"
                  >
                    <Download className="h-4 w-4 mr-2" />
                    Download
                  </button>
                </div>
              ) : (
                <div className="w-full h-48 bg-gray-100 rounded-lg flex items-center justify-center">
                  <p className="text-gray-500">
                    {kycDetails.documentInfo?.type === 'passport' 
                      ? 'Not required for passport'
                      : 'No back image uploaded'
                    }
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Review Actions */}
      {kycDetails.status === 'pending' && hasPermission('kyc', 'approve') && (
        <div className="card">
          <div className="card-header">
            <h3 className="text-lg font-semibold text-gray-900">Review Actions</h3>
          </div>
          <div className="card-body">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
              <div>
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
              <div className="md:col-span-2">
                <label className="form-label">Review Notes</label>
                <textarea
                  value={reviewNotes}
                  onChange={(e) => setReviewNotes(e.target.value)}
                  className="form-input"
                  rows={3}
                  placeholder="Enter detailed review notes..."
                  required
                />
              </div>
            </div>

            <div className="flex space-x-3">
              <button
                onClick={handleStatusUpdate}
                disabled={!reviewNotes.trim()}
                className="btn-primary disabled:opacity-50 disabled:cursor-not-allowed flex items-center"
              >
                <CheckCircle className="h-4 w-4 mr-2" />
                Submit Review
              </button>
              <button
                onClick={() => setReviewNotes('')}
                className="btn-secondary"
              >
                Reset
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Image Modal */}
      <ImageModal
        isOpen={isModalOpen}
        onClose={closeImageModal}
        imageUrl={modalImageUrl}
        imageTitle={modalImageTitle}
        onDownload={modalDownloadHandler}
      />
    </div>
  );
};
