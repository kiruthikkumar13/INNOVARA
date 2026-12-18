import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { getRoleDefinition } from '../../data/mockData';
import { StudentCreatorDashboard } from './StudentCreatorDashboard';
import { BuyerCompanyDashboard } from './BuyerCompanyDashboard';
import { InvestorDashboard } from './InvestorDashboard';
import { AdminDashboard } from './AdminDashboard';

export function DashboardHome() {
  const { user, isAuthenticated } = useAuth();
  if (!isAuthenticated || !user) {
    return <Navigate to="/login" replace />;
  }

  const group = getRoleDefinition(user.role).dashboardGroup;
  if (group === 'buyer') return <BuyerCompanyDashboard />;
  if (group === 'investor') return <InvestorDashboard />;
  if (group === 'admin') return <AdminDashboard />;
  return <StudentCreatorDashboard />;
}
