import React from 'react';
import MainNav from '@/components/navigation/main-nav';
import Footer from '@/components/footer';
import { AdminRouteGuard } from '@/components/security/AdminRouteGuard';
import { FeatureStatusDashboard } from '@/components/admin/FeatureStatusDashboard';

const LawyerAdminFeatureStatus = () => {
  return (
    <AdminRouteGuard>
      <div className="min-h-screen flex flex-col">
        <MainNav />
        <main className="flex-grow container mx-auto py-8">
          <FeatureStatusDashboard />
        </main>
        <Footer />
      </div>
    </AdminRouteGuard>
  );
};

export default LawyerAdminFeatureStatus;