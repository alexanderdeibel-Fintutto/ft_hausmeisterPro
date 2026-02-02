import React, { useState, useEffect } from 'react';
import MetaTags from './components/seo/MetaTags';
import SchemaOrg from './components/seo/SchemaOrg';
import AIBudgetWarning from './components/AIBudgetWarning';
import NavBar from './components/NavBar';
import RoleAdaptiveNav from './components/navigation/RoleAdaptiveNav';
import QuickActionBar from './components/smartActions/QuickActionBar';
import ErrorBoundary from './components/ErrorBoundary';
import OfflineIndicator from './components/OfflineIndicator';
import EnhancedOfflineIndicator from './components/EnhancedOfflineIndicator';
import KeyboardShortcuts from './components/KeyboardShortcuts';
      import NotificationTriggers from './components/NotificationTriggers';
      import PushNotificationPrompt from './components/mobile/PushNotificationPrompt';
      import PWAManager from './components/pwa/PWAManager';
      import VoiceCommands from './components/accessibility/VoiceCommands';
      import QuickActionsSidebar from './components/navigation/QuickActionsSidebar';
      import CommandPalette from './components/navigation/CommandPalette';
import AccessibilityControls from './components/accessibility/AccessibilityControls';
import EnhancedOfflineSync from './components/pwa/EnhancedOfflineSync';
import EnhancedPWAPrompt from './components/pwa/EnhancedPWAPrompt';
import TeamChat from './components/chat/TeamChat';
import ServiceWorkerRegistration from './components/pwa/ServiceWorkerRegistration';
import OfflineDataManager from './components/pwa/OfflineDataManager';
import PushNotificationManager from './components/pwa/PushNotificationManager';
import InstallPrompt from './components/pwa/InstallPrompt';
import BottomNav from './components/hausmeister/BottomNav';
import OfflineSyncIndicator from './components/mobile/OfflineSyncIndicator';
import { Toaster } from '@/components/ui/sonner';
import NotificationCenter from './components/NotificationCenter';
import FeedbackWidget from './components/FeedbackWidget';
import OfflineMode from './components/OfflineMode';
import PWAInstaller from './components/PWAInstaller';
import DarkModeToggle from './components/DarkModeToggle';
import { OrgProvider } from './components/contexts/OrgContext';
import { CrossSellProvider } from './components/crosssell/CrossSellProvider';
import { SubscriptionProvider } from './components/integrations/stripe';
import { KIFloatingButton } from './components/integrations/ki';

export default function Layout({ children, currentPageName }) {
    const [user, setUser] = useState(null);
    const [userRole, setUserRole] = useState('staff');
    
    React.useEffect(() => {
        import('./components/useAuth').then(({ default: useAuth }) => {
            // This is a workaround to get user in layout
        });
    }, []);

    const publicPages = ['Register', 'Login', 'Onboarding', 'HausmeisterDashboard', 'Buildings', 'TaskDetails', 'ClientPortal', 'UpgradeSuccess', 'MietrechtAnalytics'];
    const isPublicPage = publicPages.includes(currentPageName);
    
    // Hausmeister pages use different layout
    const hausmeisterPages = ['HausmeisterDashboard', 'Tasks', 'Capture', 'CaptureMeter', 'CaptureWinter', 'CaptureMaterial', 'CaptureInspection', 'CapturePhoto', 'CaptureOther', 'TimeTracking', 'Profile', 'NewTask', 'TaskDetail'];
    const isHausmeisterPage = hausmeisterPages.includes(currentPageName);

    // Hausmeister Layout (Mobile-First, adaptive Nav)
            if (isHausmeisterPage) {
                return (
                    <ErrorBoundary>
                                        <ServiceWorkerRegistration />
                                                            <MetaTags />
                                                            <SchemaOrg />
                                                            <CrossSellProvider appSource="hausmeisterpro">
                                            <SubscriptionProvider userEmail={user?.email} currentAppId="hausmeisterpro">
                                                <OrgProvider>
                                                    <div className="flex flex-col min-h-screen bg-gray-50">
                                                                            <RoleAdaptiveNav userRole={userRole} />
                                                                            <CommandPalette />
                                                                            <QuickActionsSidebar />
                                                                            <NotificationCenter />
                                                                            <main className="flex-1 pb-safe px-4">
                                                                <AIBudgetWarning />
                                                                <InstallPrompt />
                                                                <PushNotificationPrompt />
                                            <EnhancedOfflineSync />
                                            <VoiceCommands />
                                            <AccessibilityControls />
                                            <EnhancedPWAPrompt />
                                            <TeamChat />
                                            <KIFloatingButton context={{ page: currentPageName }} />
                                            <FeedbackWidget />
                                            {children}
                                        </main>
                                        <QuickActionBar />
                                        <Toaster />
                                    </div>
                                </OrgProvider>
                            </SubscriptionProvider>
                        </CrossSellProvider>
                    </ErrorBoundary>
                );
            }

    // Public Pages (Login, Onboarding, etc.)
    if (isPublicPage) {
        return (
            <ErrorBoundary>
                <ServiceWorkerRegistration />
                <CrossSellProvider appSource="hausmeisterpro">
                    <SubscriptionProvider userEmail={user?.email} currentAppId="hausmeisterpro">
                        <EnhancedOfflineIndicator />
                        <InstallPrompt />
                        <Toaster />
                        {children}
                    </SubscriptionProvider>
                </CrossSellProvider>
            </ErrorBoundary>
        );
    }

    // Default Layout (Existing App)
    return (
        <ErrorBoundary>
            <ServiceWorkerRegistration />
                        <CrossSellProvider appSource="hausmeisterpro">
                            <SubscriptionProvider userEmail={user?.email} currentAppId="hausmeisterpro">
                                <PWAManager />
                                <OfflineDataManager />
                                <PushNotificationManager />
                                <KeyboardShortcuts />
                                <NotificationTriggers />
                                <CommandPalette />
                                <QuickActionsSidebar />
                                <InstallPrompt />
                                <NotificationCenter />
                                <FeedbackWidget />
                                <div className="min-h-screen bg-gray-50">
                                                    <NavBar />
                                        <EnhancedOfflineIndicator />
                                        <OfflineMode />
                                        <PWAInstaller />
                                        <main className="pb-safe px-4">
                                            <AIBudgetWarning />
                                            {children}
                                        </main>
                                        <Toaster />
                                    </div>
                </SubscriptionProvider>
            </CrossSellProvider>
        </ErrorBoundary>
    );
    }