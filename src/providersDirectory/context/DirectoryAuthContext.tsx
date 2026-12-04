import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { directoryApi } from '../api/directoryApi';
import type { DirectorySession, InvitationShareInfo } from '../types';

interface DirectoryAuthContextValue {
  session: DirectorySession | null;
  adminClaimRequired: boolean;
  loading: boolean;
  invitationShare: InvitationShareInfo | null;
  setInvitationShare: (info: InvitationShareInfo | null) => void;
  refreshSession: () => Promise<void>;
  claimAdmin: (data: { username: string; email: string; password: string }) => Promise<void>;
  loginAdmin: (data: { username: string; password: string }) => Promise<void>;
  loginPanel: (data: { identifier?: string; password: string; excludeProviderId?: string }) => Promise<DirectorySession>;
  loginProvider: (data: { identifier: string; password: string }) => Promise<void>;
  registerProvider: (data: {
    token: string;
    username: string;
    email: string;
    password: string;
    confirmPassword: string;
    acceptTerms: boolean;
    acceptPrivacy: boolean;
  }) => Promise<InvitationShareInfo>;
  logout: () => Promise<void>;
}

const DirectoryAuthContext = createContext<DirectoryAuthContextValue | null>(null);

export function DirectoryAuthProvider({ children }: { children: React.ReactNode }) {
  const [session, setSession] = useState<DirectorySession | null>(null);
  const [adminClaimRequired, setAdminClaimRequired] = useState(false);
  const [loading, setLoading] = useState(true);
  const [invitationShare, setInvitationShare] = useState<InvitationShareInfo | null>(null);

  const refreshSession = useCallback(async () => {
    setLoading(true);
    try {
      const res = await directoryApi.me();
      setSession(res.session);
      setAdminClaimRequired(res.adminClaimRequired);
    } catch {
      setSession(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void refreshSession();
  }, [refreshSession]);

  const claimAdmin = async (data: { username: string; email: string; password: string }) => {
    const res = await directoryApi.claimAdmin(data);
    setSession(res.session);
    setAdminClaimRequired(false);
  };

  const loginAdmin = async (data: { username: string; password: string }) => {
    const res = await directoryApi.adminLogin(data);
    setSession(res.session);
    setAdminClaimRequired(false);
  };

  const loginPanel = async (data: { identifier?: string; password: string; excludeProviderId?: string }) => {
    const res = await directoryApi.panelLogin(data);
    setSession(res.session);
    return res.session;
  };

  const loginProvider = async (data: { identifier: string; password: string }) => {
    const res = await directoryApi.providerLogin(data);
    setSession(res.session);
  };

  const registerProvider = async (data: {
    token: string;
    username: string;
    email: string;
    password: string;
    confirmPassword: string;
    acceptTerms: boolean;
    acceptPrivacy: boolean;
  }) => {
    const res = await directoryApi.registerProvider(data);
    setSession(res.session);
    setInvitationShare(res.invitationShare);
    return res.invitationShare;
  };

  const logout = async () => {
    await directoryApi.logout();
    setSession(null);
    setInvitationShare(null);
  };

  return (
    <DirectoryAuthContext.Provider
      value={{
        session,
        adminClaimRequired,
        loading,
        invitationShare,
        setInvitationShare,
        refreshSession,
        claimAdmin,
        loginAdmin,
        loginPanel,
        loginProvider,
        registerProvider,
        logout,
      }}
    >
      {children}
    </DirectoryAuthContext.Provider>
  );
}

export function useDirectoryAuth() {
  const ctx = useContext(DirectoryAuthContext);
  if (!ctx) throw new Error('useDirectoryAuth debe usarse dentro de DirectoryAuthProvider.');
  return ctx;
}
