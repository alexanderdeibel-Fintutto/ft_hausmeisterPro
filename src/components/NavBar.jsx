import React from 'react';
import { Link } from 'react-router-dom';
import { createPageUrl } from '../utils';
import { Button } from '@/components/ui/button';
import { LogOut, Settings, User, CreditCard, Calendar, Users, Shield, BarChart3, FileText, Zap, Smartphone, DollarSign, Clock, TrendingUp, Sparkles, Receipt, FileBarChart, Package, MessageCircle } from 'lucide-react';
import useAuth from './useAuth';
import OrgSwitcher from './OrgSwitcher';
import DarkModeToggle from './DarkModeToggle';
import GlobalSearch from './team/GlobalSearch';
import NotificationCenter from './NotificationCenter';
import { Badge } from '@/components/ui/badge';
import { UpgradeButton, SubscriptionBadge } from './integrations/stripe';

export default function NavBar() {
    const { user, logout } = useAuth();

    return (
        <nav className="bg-white border-b border-gray-200 sticky top-0 z-50">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex justify-between items-center h-16">
                    <Link to={createPageUrl('Dashboard')} className="flex items-center gap-2">
                        <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
                            <span className="text-white font-bold text-lg">T</span>
                        </div>
                        <span className="font-bold text-xl text-gray-900">Template Core</span>
                    </Link>

                    {user && (
                        <div className="flex items-center gap-4">
                            <SubscriptionBadge showIcon={true} />
                            <UpgradeButton appId="hausmeisterpro" size="sm">
                                Upgrade
                            </UpgradeButton>
                            <GlobalSearch />
                            <NotificationCenter />
                            <OrgSwitcher />
                            
                            <Link to={createPageUrl('Profile')}>
                                <Button variant="ghost" size="icon">
                                    <User className="w-5 h-5" />
                                </Button>
                            </Link>

                            <Link to={createPageUrl('HausmeisterProPricing')}>
                                <Button variant="ghost" size="icon" title="Pläne & Preise">
                                    <Zap className="w-5 h-5 text-orange-500" />
                                </Button>
                            </Link>

                            <Link to={createPageUrl('Billing')}>
                                <Button variant="ghost" size="icon">
                                    <CreditCard className="w-5 h-5" />
                                </Button>
                            </Link>

                            <Link to={createPageUrl('CalendarView')}>
                                <Button variant="ghost" size="icon">
                                    <Calendar className="w-5 h-5" />
                                </Button>
                            </Link>

                            <Link to={createPageUrl('TeamDashboard')}>
                                <Button variant="ghost" size="icon">
                                    <Users className="w-5 h-5" />
                                </Button>
                            </Link>

                            <Link to={createPageUrl('TeamAdmin')}>
                                <Button variant="ghost" size="icon">
                                    <Shield className="w-5 h-5" />
                                </Button>
                            </Link>

                            <Link to={createPageUrl('KPIDashboard')}>
                                <Button variant="ghost" size="icon">
                                    <BarChart3 className="w-5 h-5" />
                                </Button>
                            </Link>

                            <Link to={createPageUrl('Reports')}>
                                <Button variant="ghost" size="icon">
                                    <FileBarChart className="w-5 h-5" />
                                </Button>
                            </Link>

                            <Link to={createPageUrl('Documents')}>
                                <Button variant="ghost" size="icon">
                                    <FileText className="w-5 h-5" />
                                </Button>
                            </Link>

                            <Link to={createPageUrl('Automation')}>
                                <Button variant="ghost" size="icon">
                                    <Zap className="w-5 h-5" />
                                </Button>
                            </Link>

                            <Link to={createPageUrl('Assets')}>
                                <Button variant="ghost" size="icon" title="Asset Management">
                                    <Package className="w-5 h-5" />
                                </Button>
                            </Link>

                            <Link to={createPageUrl('TimeTracking')}>
                                <Button variant="ghost" size="icon">
                                    <Clock className="w-5 h-5" />
                                </Button>
                            </Link>

                            <Link to={createPageUrl('TimeBilling')}>
                                <Button variant="ghost" size="icon">
                                    <DollarSign className="w-5 h-5" />
                                </Button>
                            </Link>

                            <Link to={createPageUrl('ExpenseReceipts')}>
                                <Button variant="ghost" size="icon" title="Kostenbelege">
                                    <Receipt className="w-5 h-5" />
                                </Button>
                            </Link>

                            <Link to={createPageUrl('ProjectBudget')}>
                                <Button variant="ghost" size="icon">
                                    <TrendingUp className="w-5 h-5" />
                                </Button>
                            </Link>

                            <Link to={createPageUrl('AIAssistant')}>
                                <Button variant="ghost" size="icon" title="KI Assistent">
                                    <Sparkles className="w-5 h-5 text-purple-600" />
                                </Button>
                            </Link>

                            <Link to={createPageUrl('MietrechtConversations')}>
                                <Button variant="ghost" size="icon" title="Mietrecht">
                                    <MessageCircle className="w-5 h-5 text-blue-600" />
                                </Button>
                            </Link>

                            <Link to={createPageUrl('MietrechtTemplates')}>
                                <Button variant="ghost" size="icon" title="Templates">
                                    <FileText className="w-5 h-5 text-green-600" />
                                </Button>
                            </Link>

                            <Link to={createPageUrl('MietrechtFAQGenerator')}>
                                <Button variant="ghost" size="icon" title="FAQ">
                                    <FileBarChart className="w-5 h-5 text-orange-600" />
                                </Button>
                            </Link>

                            <Link to={createPageUrl('PWASettings')}>
                                <Button variant="ghost" size="icon">
                                    <Smartphone className="w-5 h-5" />
                                </Button>
                            </Link>

                            <Link to={createPageUrl('NotificationSettings')}>
                                <Button variant="ghost" size="icon" title="Benachrichtigungseinstellungen">
                                    <Settings className="w-5 h-5" />
                                </Button>
                            </Link>

                            <Link to={createPageUrl('Settings')}>
                                <Button variant="ghost" size="icon">
                                    <Settings className="w-5 h-5" />
                                </Button>
                            </Link>

                            <DarkModeToggle />

                            <Button variant="ghost" size="icon" onClick={logout}>
                                <LogOut className="w-5 h-5" />
                            </Button>
                        </div>
                    )}
                </div>
            </div>
        </nav>
    );
}