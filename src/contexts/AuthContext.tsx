import React, { createContext, useContext, useState, useEffect } from 'react';
import { adminAPI } from '../services/adminAPI';

interface Admin {
  id: string;
  username: string;
  email: string;
  fullName: string;
  role: 'super_admin' | 'admin' | 'moderator';
  permissions: {
    users: { view: boolean; edit: boolean; delete: boolean };
    kyc: { view: boolean; approve: boolean; reject: boolean };
    transactions: { view: boolean; edit: boolean };
    reports: { view: boolean; export: boolean };
  };
}

interface AuthContextType {
  admin: Admin | null;
  loading: boolean;
  login: (username: string, password: string) => Promise<void>;
  logout: () => void;
  hasPermission: (resource: string, action: string) => boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [admin, setAdmin] = useState<Admin | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    checkAuthToken();
  }, []);

  const checkAuthToken = async () => {
    try {
      const token = localStorage.getItem('adminToken');
      if (token) {
        const response = await adminAPI.getProfile();
        if (response.success) {
          setAdmin(response.admin);
        } else {
          localStorage.removeItem('adminToken');
        }
      }
    } catch (error) {
      console.error('Auth check failed:', error);
      localStorage.removeItem('adminToken');
    } finally {
      setLoading(false);
    }
  };

  const login = async (username: string, password: string) => {
    try {
      const response = await adminAPI.login(username, password);
      
      if (response.success) {
        localStorage.setItem('adminToken', response.token);
        setAdmin(response.admin);
      } else {
        throw new Error(response.error || 'Login failed');
      }
    } catch (error: any) {
      throw error;
    }
  };

  const logout = () => {
    localStorage.removeItem('adminToken');
    setAdmin(null);
  };

  const hasPermission = (resource: string, action: string): boolean => {
    if (!admin) return false;
    if (admin.role === 'super_admin') return true;
    
    const resourcePermissions = admin.permissions[resource as keyof typeof admin.permissions];
    if (!resourcePermissions) return false;
    
    return (resourcePermissions as any)[action] || false;
  };

  const value: AuthContextType = {
    admin,
    loading,
    login,
    logout,
    hasPermission
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
