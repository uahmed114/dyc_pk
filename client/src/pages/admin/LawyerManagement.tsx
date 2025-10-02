import React from 'react';
import MainNav from '@/components/navigation/main-nav';
import Footer from '@/components/footer';
import { AdminRouteGuard } from '@/components/security/AdminRouteGuard';
import LawyerActivityDashboard from '@/components/admin/LawyerActivityDashboard';
import { PageHeader } from '@/components/ui/page-header';

const LawyerManagement = () => {
  return (
    <AdminRouteGuard>
      <div className="min-h-screen flex flex-col">
        <MainNav />
        <main className="flex-grow container mx-auto py-8">
          <PageHeader
            title="Lawyer Management"
            description="Monitor lawyer activity, verification status, and platform usage"
          />
          <LawyerActivityDashboard />
        </main>
        <Footer />
      </div>
    </AdminRouteGuard>
  );
};

export default LawyerManagement;