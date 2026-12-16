import React from 'react';
import { PortalSection } from '../types';
import { PublicLayout } from '../layouts/PublicLayout';
import { WorkerLayout } from '../layouts/WorkerLayout';
import { CustomerLayout } from '../layouts/CustomerLayout';
import { AdminLayout } from '../layouts/AdminLayout';

// Public Pages
import { HomePage } from '../pages/public/HomePage';
import { ServicesPage } from '../pages/public/ServicesPage';
import { WorkersPage } from '../pages/public/WorkersPage';
import { TasksPage } from '../pages/public/TasksPage';
import { HowItWorksPage } from '../pages/public/HowItWorksPage';
import { BusinessPage } from '../pages/public/BusinessPage';
import { PublicWorkerProfilePage } from '../pages/public/PublicWorkerProfilePage';

// Worker Pages
import { WorkerDashboardPage } from '../pages/worker/WorkerDashboardPage';
import { WorkerProfileEditPage } from '../pages/worker/WorkerProfileEditPage';
import { WorkerServicesManagerPage } from '../pages/worker/WorkerServicesManagerPage';
import { WorkerTasksFeedPage } from '../pages/worker/WorkerTasksFeedPage';
import { WorkerBookingsPage } from '../pages/worker/WorkerBookingsPage';
import { WorkerCalendarPage } from '../pages/worker/WorkerCalendarPage';
import { WorkerEarningsPage } from '../pages/worker/WorkerEarningsPage';

// Customer Pages
import { CustomerDashboardPage } from '../pages/customer/CustomerDashboardPage';
import { PostTaskWizardPage } from '../pages/customer/PostTaskWizardPage';
import { CustomerTasksPage } from '../pages/customer/CustomerTasksPage';
import { CustomerBookingsPage } from '../pages/customer/CustomerBookingsPage';

// Admin Pages
import { AdminDashboardPage } from '../pages/admin/AdminDashboardPage';
import { AdminTaxonomyPage } from '../pages/admin/AdminTaxonomyPage';
import { AdminVerificationQueuePage } from '../pages/admin/AdminVerificationQueuePage';
import { AdminDisputesPage } from '../pages/admin/AdminDisputesPage';

export interface RouteResolution {
  section: PortalSection;
  renderedComponent: React.ReactNode;
}

/**
 * Resolves any browser pathname (or hash route) into its corresponding layout and page view.
 */
export function resolveRoute(
  path: string,
  onNavigate: (newPath: string, query?: string) => void,
  searchQuery?: string
): RouteResolution {
  const normalized = path.split('?')[0].replace(/\/+$/, '') || '/';

  // Dynamic public worker profile: /p/:slug
  if (normalized.startsWith('/p/')) {
    const slug = normalized.replace('/p/', '');
    return {
      section: 'PUBLIC',
      renderedComponent: (
        <PublicLayout currentPath={normalized} onNavigate={onNavigate}>
          <PublicWorkerProfilePage slug={slug} onNavigate={onNavigate} />
        </PublicLayout>
      ),
    };
  }

  // 1. Worker Portal Routes
  if (normalized.startsWith('/worker')) {
    let page: React.ReactNode = <WorkerDashboardPage onNavigate={onNavigate} />;
    if (normalized === '/worker/profile') {
      page = <WorkerProfileEditPage onNavigate={onNavigate} />;
    } else if (normalized === '/worker/services') {
      page = <WorkerServicesManagerPage onNavigate={onNavigate} />;
    } else if (normalized === '/worker/tasks') {
      page = <WorkerTasksFeedPage onNavigate={onNavigate} />;
    } else if (normalized === '/worker/bookings') {
      page = <WorkerBookingsPage onNavigate={onNavigate} />;
    } else if (normalized === '/worker/calendar') {
      page = <WorkerCalendarPage onNavigate={onNavigate} />;
    } else if (normalized === '/worker/earnings') {
      page = <WorkerEarningsPage onNavigate={onNavigate} />;
    }

    return {
      section: 'WORKER',
      renderedComponent: (
        <WorkerLayout currentPath={normalized} onNavigate={onNavigate}>
          {page}
        </WorkerLayout>
      ),
    };
  }

  // 2. Customer Portal Routes
  if (normalized.startsWith('/customer')) {
    let page: React.ReactNode = (
      <CustomerDashboardPage onNavigate={onNavigate} />
    );
    if (normalized === '/customer/post-task') {
      page = <PostTaskWizardPage onNavigate={onNavigate} />;
    } else if (normalized === '/customer/tasks') {
      page = <CustomerTasksPage onNavigate={onNavigate} />;
    } else if (normalized === '/customer/bookings') {
      page = <CustomerBookingsPage onNavigate={onNavigate} />;
    }

    return {
      section: 'CUSTOMER',
      renderedComponent: (
        <CustomerLayout currentPath={normalized} onNavigate={onNavigate}>
          {page}
        </CustomerLayout>
      ),
    };
  }

  // 3. Admin Portal Routes
  if (normalized.startsWith('/admin')) {
    let page: React.ReactNode = <AdminDashboardPage onNavigate={onNavigate} />;
    if (normalized === '/admin/taxonomy') {
      page = <AdminTaxonomyPage onNavigate={onNavigate} />;
    } else if (normalized === '/admin/verification') {
      page = <AdminVerificationQueuePage onNavigate={onNavigate} />;
    } else if (normalized === '/admin/disputes') {
      page = <AdminDisputesPage onNavigate={onNavigate} />;
    }

    return {
      section: 'ADMIN',
      renderedComponent: (
        <AdminLayout currentPath={normalized} onNavigate={onNavigate}>
          {page}
        </AdminLayout>
      ),
    };
  }

  // 4. Public Marketplace Routes
  let publicPage: React.ReactNode = <HomePage onNavigate={onNavigate} />;
  if (normalized === '/services') {
    publicPage = (
      <ServicesPage onNavigate={onNavigate} initialQuery={searchQuery} />
    );
  } else if (normalized === '/workers') {
    publicPage = <WorkersPage onNavigate={onNavigate} />;
  } else if (normalized === '/tasks') {
    publicPage = <TasksPage onNavigate={onNavigate} />;
  } else if (normalized === '/how-it-works') {
    publicPage = (
      <HowItWorksPage mode="explainer" onNavigate={onNavigate} />
    );
  } else if (normalized === '/onboarding/worker') {
    publicPage = (
      <HowItWorksPage mode="onboarding" onNavigate={onNavigate} />
    );
  } else if (normalized === '/business') {
    publicPage = <BusinessPage onNavigate={onNavigate} />;
  }

  return {
    section: 'PUBLIC',
    renderedComponent: (
      <PublicLayout currentPath={normalized} onNavigate={onNavigate}>
        {publicPage}
      </PublicLayout>
    ),
  };
}
