/**
 * pages.config.js - Page routing configuration
 * 
 * This file is AUTO-GENERATED. Do not add imports or modify PAGES manually.
 * Pages are auto-registered when you create files in the ./pages/ folder.
 * 
 * THE ONLY EDITABLE VALUE: mainPage
 * This controls which page is the landing page (shown when users visit the app).
 * 
 * Example file structure:
 * 
 *   import HomePage from './pages/HomePage';
 *   import Dashboard from './pages/Dashboard';
 *   import Settings from './pages/Settings';
 *   
 *   export const PAGES = {
 *       "HomePage": HomePage,
 *       "Dashboard": Dashboard,
 *       "Settings": Settings,
 *   }
 *   
 *   export const pagesConfig = {
 *       mainPage: "HomePage",
 *       Pages: PAGES,
 *   };
 * 
 * Example with Layout (wraps all pages):
 *
 *   import Home from './pages/Home';
 *   import Settings from './pages/Settings';
 *   import __Layout from './Layout.jsx';
 *
 *   export const PAGES = {
 *       "Home": Home,
 *       "Settings": Settings,
 *   }
 *
 *   export const pagesConfig = {
 *       mainPage: "Home",
 *       Pages: PAGES,
 *       Layout: __Layout,
 *   };
 *
 * To change the main page from HomePage to Dashboard, use find_replace:
 *   Old: mainPage: "HomePage",
 *   New: mainPage: "Dashboard",
 *
 * The mainPage value must match a key in the PAGES object exactly.
 */
import AIAssistant from './pages/AIAssistant';
import AIDocumentIntelligence from './pages/AIDocumentIntelligence';
import AIIntegrationHub37 from './pages/AIIntegrationHub37';
import AIIntelligenceCenter from './pages/AIIntelligenceCenter';
import AIIntelligenceDashboard from './pages/AIIntelligenceDashboard';
import AISettings from './pages/AISettings';
import AITest from './pages/AITest';
import APIDocumentation from './pages/APIDocumentation';
import APIManagementHub from './pages/APIManagementHub';
import AdminCrossAppDashboard from './pages/AdminCrossAppDashboard';
import AdminPanel from './pages/AdminPanel';
import AdvancedAnalytics from './pages/AdvancedAnalytics';
import AdvancedAnalyticsHub from './pages/AdvancedAnalyticsHub';
import AdvancedAutomationHub from './pages/AdvancedAutomationHub';
import AdvancedSearchHub from './pages/AdvancedSearchHub';
import AlertSettings from './pages/AlertSettings';
import Analytics from './pages/Analytics';
import AnalyticsReports from './pages/AnalyticsReports';
import AppointmentScheduler from './pages/AppointmentScheduler';
import AssetAnalytics from './pages/AssetAnalytics';
import AssetAudit from './pages/AssetAudit';
import AssetCustomFields from './pages/AssetCustomFields';
import AssetDetail from './pages/AssetDetail';
import AssetDisposal from './pages/AssetDisposal';
import AssetInventory from './pages/AssetInventory';
import AssetReporting from './pages/AssetReporting';
import AssetRoleManagement from './pages/AssetRoleManagement';
import Assets from './pages/Assets';
import AuditLog from './pages/AuditLog';
import Automation from './pages/Automation';
import BackupRestore from './pages/BackupRestore';
import Billing from './pages/Billing';
import BillingSuccess from './pages/BillingSuccess';
import Bookings from './pages/Bookings';
import BudgetManagement from './pages/BudgetManagement';
import BuildingDashboard from './pages/BuildingDashboard';
import Buildings from './pages/Buildings';
import BusinessIntelligenceHub from './pages/BusinessIntelligenceHub';
import CacheInsightsDashboard from './pages/CacheInsightsDashboard';
import CalendarCallback from './pages/CalendarCallback';
import CalendarView from './pages/CalendarView';
import Capture from './pages/Capture';
import CaptureInspection from './pages/CaptureInspection';
import CaptureMaterial from './pages/CaptureMaterial';
import CaptureMeter from './pages/CaptureMeter';
import CaptureOther from './pages/CaptureOther';
import CapturePhoto from './pages/CapturePhoto';
import CaptureWinter from './pages/CaptureWinter';
import CaseTracker from './pages/CaseTracker';
import ClientDetail from './pages/ClientDetail';
import ClientPortal from './pages/ClientPortal';
import Clients from './pages/Clients';
import ComplianceCenter from './pages/ComplianceCenter';
import ComplianceHub39 from './pages/ComplianceHub39';
import CostManagementHub from './pages/CostManagementHub';
import CreateInvoice from './pages/CreateInvoice';
import CustomerPortal from './pages/CustomerPortal';
import CustomersPage from './pages/CustomersPage';
import Dashboard from './pages/Dashboard';
import DeploymentPipelineHub from './pages/DeploymentPipelineHub';
import DeveloperToolsHub from './pages/DeveloperToolsHub';
import DocumentAnalyticsDashboard from './pages/DocumentAnalyticsDashboard';
import DocumentManagementHub from './pages/DocumentManagementHub';
import DocumentManager from './pages/DocumentManager';
import DocumentTemplates from './pages/DocumentTemplates';
import DocumentVersioningPro from './pages/DocumentVersioningPro';
import Documents from './pages/Documents';
import EnterpriseDataHub38 from './pages/EnterpriseDataHub38';
import EnterpriseIntegrationHub from './pages/EnterpriseIntegrationHub';
import EnterpriseRBACHub from './pages/EnterpriseRBACHub';
import EnterpriseSecurityHub from './pages/EnterpriseSecurityHub';
import ExpenseReceipts from './pages/ExpenseReceipts';
import GlobalScalingHub40 from './pages/GlobalScalingHub40';
import GroupMessages from './pages/GroupMessages';
import HausmeisterDashboard from './pages/HausmeisterDashboard';
import HausmeisterMeterReading from './pages/HausmeisterMeterReading';
import HausmeisterProDashboard from './pages/HausmeisterProDashboard';
import HausmeisterProPricing from './pages/HausmeisterProPricing';
import HausmeisterReporting from './pages/HausmeisterReporting';
import HausmeisterTaskManager from './pages/HausmeisterTaskManager';
import HausmeisterTeamManagement from './pages/HausmeisterTeamManagement';
import HausmeisterTimeTracking from './pages/HausmeisterTimeTracking';
import Home from './pages/Home';
import IncidentManagementHub from './pages/IncidentManagementHub';
import IntegrationManagementHub from './pages/IntegrationManagementHub';
import InvitePage from './pages/InvitePage';
import InvoiceArchive from './pages/InvoiceArchive';
import InvoiceDetail from './pages/InvoiceDetail';
import InvoiceTemplateEditor from './pages/InvoiceTemplateEditor';
import InvoiceTemplatePreview from './pages/InvoiceTemplatePreview';
import InvoiceTemplates from './pages/InvoiceTemplates';
import Invoices from './pages/Invoices';
import KPIDashboard from './pages/KPIDashboard';
import Messages from './pages/Messages';
import MietrechtAnalytics from './pages/MietrechtAnalytics';
import MietrechtAnalyticsAdvanced from './pages/MietrechtAnalyticsAdvanced';
import MietrechtArchive from './pages/MietrechtArchive';
import MietrechtAssistent from './pages/MietrechtAssistent';
import MietrechtConversationDetail from './pages/MietrechtConversationDetail';
import MietrechtConversations from './pages/MietrechtConversations';
import MietrechtDocuments from './pages/MietrechtDocuments';
import MietrechtFAQGenerator from './pages/MietrechtFAQGenerator';
import MietrechtFavorites from './pages/MietrechtFavorites';
import MietrechtTemplates from './pages/MietrechtTemplates';
import Mobile2Hub from './pages/Mobile2Hub';
import MobileDocumentDashboard from './pages/MobileDocumentDashboard';
import MobileDocumentHub from './pages/MobileDocumentHub';
import MobileHome from './pages/MobileHome';
import MobileInventoryCheck from './pages/MobileInventoryCheck';
import Monetization from './pages/Monetization';
import MultiTenantAdminDashboard from './pages/MultiTenantAdminDashboard';
import MyDocuments from './pages/MyDocuments';
import NewTask from './pages/NewTask';
import NotificationPreferences from './pages/NotificationPreferences';
import NotificationSettings from './pages/NotificationSettings';
import Onboarding from './pages/Onboarding';
import OnboardingFlow from './pages/OnboardingFlow';
import PWASettings from './pages/PWASettings';
import PayInvoice from './pages/PayInvoice';
import PaymentReminders from './pages/PaymentReminders';
import Payments from './pages/Payments';
import PerformanceMonitoringHub from './pages/PerformanceMonitoringHub';
import Pricing from './pages/Pricing';
import ProductionMonitoring from './pages/ProductionMonitoring';
import Profile from './pages/Profile';
import ProjectBudget from './pages/ProjectBudget';
import ProjectOverview from './pages/ProjectOverview';
import ProjectRoadmap from './pages/ProjectRoadmap';
import PropertyAnalyticsDashboard from './pages/PropertyAnalyticsDashboard';
import RealTimeCollaborationHub from './pages/RealTimeCollaborationHub';
import RealtimeDemo from './pages/RealtimeDemo';
import Register from './pages/Register';
import Reminders from './pages/Reminders';
import Reports from './pages/Reports';
import Roles from './pages/Roles';
import SearchPage from './pages/SearchPage';
import SeatManagement from './pages/SeatManagement';
import SecurityAndComplianceSuite from './pages/SecurityAndComplianceSuite';
import Settings from './pages/Settings';
import SharedConversation from './pages/SharedConversation';
import SharedDocuments from './pages/SharedDocuments';
import SupabaseIntegrityTest from './pages/SupabaseIntegrityTest';
import TaskDetail from './pages/TaskDetail';
import Tasks from './pages/Tasks';
import TeamAdmin from './pages/TeamAdmin';
import TeamCollaboration2Hub from './pages/TeamCollaboration2Hub';
import TeamDashboard from './pages/TeamDashboard';
import TeamDirectory from './pages/TeamDirectory';
import TeamManagement from './pages/TeamManagement';
import TeamMemberProfile from './pages/TeamMemberProfile';
import TeamOnboarding from './pages/TeamOnboarding';
import TeamPage from './pages/TeamPage';
import TeamPerformance from './pages/TeamPerformance';
import TeamSettings from './pages/TeamSettings';
import Teams from './pages/Teams';
import TenantKnowledgeBase from './pages/TenantKnowledgeBase';
import TenantPortal from './pages/TenantPortal';
import TestingHub from './pages/TestingHub';
import TimeBilling from './pages/TimeBilling';
import TimeTracking from './pages/TimeTracking';
import UpgradeSuccess from './pages/UpgradeSuccess';
import UserPreferences from './pages/UserPreferences';
import UserProfile from './pages/UserProfile';
import VersionHistory from './pages/VersionHistory';
import WhiteLabelSettings from './pages/WhiteLabelSettings';
import __Layout from './Layout.jsx';


export const PAGES = {
    "AIAssistant": AIAssistant,
    "AIDocumentIntelligence": AIDocumentIntelligence,
    "AIIntegrationHub37": AIIntegrationHub37,
    "AIIntelligenceCenter": AIIntelligenceCenter,
    "AIIntelligenceDashboard": AIIntelligenceDashboard,
    "AISettings": AISettings,
    "AITest": AITest,
    "APIDocumentation": APIDocumentation,
    "APIManagementHub": APIManagementHub,
    "AdminCrossAppDashboard": AdminCrossAppDashboard,
    "AdminPanel": AdminPanel,
    "AdvancedAnalytics": AdvancedAnalytics,
    "AdvancedAnalyticsHub": AdvancedAnalyticsHub,
    "AdvancedAutomationHub": AdvancedAutomationHub,
    "AdvancedSearchHub": AdvancedSearchHub,
    "AlertSettings": AlertSettings,
    "Analytics": Analytics,
    "AnalyticsReports": AnalyticsReports,
    "AppointmentScheduler": AppointmentScheduler,
    "AssetAnalytics": AssetAnalytics,
    "AssetAudit": AssetAudit,
    "AssetCustomFields": AssetCustomFields,
    "AssetDetail": AssetDetail,
    "AssetDisposal": AssetDisposal,
    "AssetInventory": AssetInventory,
    "AssetReporting": AssetReporting,
    "AssetRoleManagement": AssetRoleManagement,
    "Assets": Assets,
    "AuditLog": AuditLog,
    "Automation": Automation,
    "BackupRestore": BackupRestore,
    "Billing": Billing,
    "BillingSuccess": BillingSuccess,
    "Bookings": Bookings,
    "BudgetManagement": BudgetManagement,
    "BuildingDashboard": BuildingDashboard,
    "Buildings": Buildings,
    "BusinessIntelligenceHub": BusinessIntelligenceHub,
    "CacheInsightsDashboard": CacheInsightsDashboard,
    "CalendarCallback": CalendarCallback,
    "CalendarView": CalendarView,
    "Capture": Capture,
    "CaptureInspection": CaptureInspection,
    "CaptureMaterial": CaptureMaterial,
    "CaptureMeter": CaptureMeter,
    "CaptureOther": CaptureOther,
    "CapturePhoto": CapturePhoto,
    "CaptureWinter": CaptureWinter,
    "CaseTracker": CaseTracker,
    "ClientDetail": ClientDetail,
    "ClientPortal": ClientPortal,
    "Clients": Clients,
    "ComplianceCenter": ComplianceCenter,
    "ComplianceHub39": ComplianceHub39,
    "CostManagementHub": CostManagementHub,
    "CreateInvoice": CreateInvoice,
    "CustomerPortal": CustomerPortal,
    "CustomersPage": CustomersPage,
    "Dashboard": Dashboard,
    "DeploymentPipelineHub": DeploymentPipelineHub,
    "DeveloperToolsHub": DeveloperToolsHub,
    "DocumentAnalyticsDashboard": DocumentAnalyticsDashboard,
    "DocumentManagementHub": DocumentManagementHub,
    "DocumentManager": DocumentManager,
    "DocumentTemplates": DocumentTemplates,
    "DocumentVersioningPro": DocumentVersioningPro,
    "Documents": Documents,
    "EnterpriseDataHub38": EnterpriseDataHub38,
    "EnterpriseIntegrationHub": EnterpriseIntegrationHub,
    "EnterpriseRBACHub": EnterpriseRBACHub,
    "EnterpriseSecurityHub": EnterpriseSecurityHub,
    "ExpenseReceipts": ExpenseReceipts,
    "GlobalScalingHub40": GlobalScalingHub40,
    "GroupMessages": GroupMessages,
    "HausmeisterDashboard": HausmeisterDashboard,
    "HausmeisterMeterReading": HausmeisterMeterReading,
    "HausmeisterProDashboard": HausmeisterProDashboard,
    "HausmeisterProPricing": HausmeisterProPricing,
    "HausmeisterReporting": HausmeisterReporting,
    "HausmeisterTaskManager": HausmeisterTaskManager,
    "HausmeisterTeamManagement": HausmeisterTeamManagement,
    "HausmeisterTimeTracking": HausmeisterTimeTracking,
    "Home": Home,
    "IncidentManagementHub": IncidentManagementHub,
    "IntegrationManagementHub": IntegrationManagementHub,
    "InvitePage": InvitePage,
    "InvoiceArchive": InvoiceArchive,
    "InvoiceDetail": InvoiceDetail,
    "InvoiceTemplateEditor": InvoiceTemplateEditor,
    "InvoiceTemplatePreview": InvoiceTemplatePreview,
    "InvoiceTemplates": InvoiceTemplates,
    "Invoices": Invoices,
    "KPIDashboard": KPIDashboard,
    "Messages": Messages,
    "MietrechtAnalytics": MietrechtAnalytics,
    "MietrechtAnalyticsAdvanced": MietrechtAnalyticsAdvanced,
    "MietrechtArchive": MietrechtArchive,
    "MietrechtAssistent": MietrechtAssistent,
    "MietrechtConversationDetail": MietrechtConversationDetail,
    "MietrechtConversations": MietrechtConversations,
    "MietrechtDocuments": MietrechtDocuments,
    "MietrechtFAQGenerator": MietrechtFAQGenerator,
    "MietrechtFavorites": MietrechtFavorites,
    "MietrechtTemplates": MietrechtTemplates,
    "Mobile2Hub": Mobile2Hub,
    "MobileDocumentDashboard": MobileDocumentDashboard,
    "MobileDocumentHub": MobileDocumentHub,
    "MobileHome": MobileHome,
    "MobileInventoryCheck": MobileInventoryCheck,
    "Monetization": Monetization,
    "MultiTenantAdminDashboard": MultiTenantAdminDashboard,
    "MyDocuments": MyDocuments,
    "NewTask": NewTask,
    "NotificationPreferences": NotificationPreferences,
    "NotificationSettings": NotificationSettings,
    "Onboarding": Onboarding,
    "OnboardingFlow": OnboardingFlow,
    "PWASettings": PWASettings,
    "PayInvoice": PayInvoice,
    "PaymentReminders": PaymentReminders,
    "Payments": Payments,
    "PerformanceMonitoringHub": PerformanceMonitoringHub,
    "Pricing": Pricing,
    "ProductionMonitoring": ProductionMonitoring,
    "Profile": Profile,
    "ProjectBudget": ProjectBudget,
    "ProjectOverview": ProjectOverview,
    "ProjectRoadmap": ProjectRoadmap,
    "PropertyAnalyticsDashboard": PropertyAnalyticsDashboard,
    "RealTimeCollaborationHub": RealTimeCollaborationHub,
    "RealtimeDemo": RealtimeDemo,
    "Register": Register,
    "Reminders": Reminders,
    "Reports": Reports,
    "Roles": Roles,
    "SearchPage": SearchPage,
    "SeatManagement": SeatManagement,
    "SecurityAndComplianceSuite": SecurityAndComplianceSuite,
    "Settings": Settings,
    "SharedConversation": SharedConversation,
    "SharedDocuments": SharedDocuments,
    "SupabaseIntegrityTest": SupabaseIntegrityTest,
    "TaskDetail": TaskDetail,
    "Tasks": Tasks,
    "TeamAdmin": TeamAdmin,
    "TeamCollaboration2Hub": TeamCollaboration2Hub,
    "TeamDashboard": TeamDashboard,
    "TeamDirectory": TeamDirectory,
    "TeamManagement": TeamManagement,
    "TeamMemberProfile": TeamMemberProfile,
    "TeamOnboarding": TeamOnboarding,
    "TeamPage": TeamPage,
    "TeamPerformance": TeamPerformance,
    "TeamSettings": TeamSettings,
    "Teams": Teams,
    "TenantKnowledgeBase": TenantKnowledgeBase,
    "TenantPortal": TenantPortal,
    "TestingHub": TestingHub,
    "TimeBilling": TimeBilling,
    "TimeTracking": TimeTracking,
    "UpgradeSuccess": UpgradeSuccess,
    "UserPreferences": UserPreferences,
    "UserProfile": UserProfile,
    "VersionHistory": VersionHistory,
    "WhiteLabelSettings": WhiteLabelSettings,
}

export const pagesConfig = {
    mainPage: "Home",
    Pages: PAGES,
    Layout: __Layout,
};