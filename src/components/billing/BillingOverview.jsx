import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { DollarSign, Clock, TrendingUp, Users } from 'lucide-react';

export default function BillingOverview() {
    const [selectedPeriod, setSelectedPeriod] = useState('30');

    const { data: timeEntries = [] } = useQuery({
        queryKey: ['timeEntries'],
        queryFn: () => base44.entities.TimeEntry.list('-start_time', 1000)
    });

    const { data: users = [] } = useQuery({
        queryKey: ['users'],
        queryFn: () => base44.entities.User.list()
    });

    const { data: invoices = [] } = useQuery({
        queryKey: ['invoices'],
        queryFn: () => base44.entities.Invoice.list()
    });

    const periodDays = parseInt(selectedPeriod);
    const periodStart = new Date();
    periodStart.setDate(periodStart.getDate() - periodDays);

    const filteredEntries = timeEntries.filter(e => 
        new Date(e.start_time) >= periodStart
    );

    const totalHours = filteredEntries.reduce((sum, e) => 
        sum + (e.duration_minutes || 0) / 60, 0
    );

    const totalRevenue = filteredEntries.reduce((sum, e) => {
        const user = users.find(u => u.email === e.user_email);
        const rate = user?.hourly_rate || 0;
        return sum + ((e.duration_minutes || 0) / 60) * rate;
    }, 0);

    const paidInvoices = invoices.filter(i => i.status === 'paid');
    const paidAmount = paidInvoices.reduce((sum, i) => sum + i.total_amount, 0);

    const activeUsers = new Set(filteredEntries.map(e => e.user_email)).size;

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <h3 className="text-lg font-semibold">Übersicht</h3>
                <Select value={selectedPeriod} onValueChange={setSelectedPeriod}>
                    <SelectTrigger className="w-40">
                        <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                        <SelectItem value="7">Letzte 7 Tage</SelectItem>
                        <SelectItem value="30">Letzte 30 Tage</SelectItem>
                        <SelectItem value="90">Letzte 90 Tage</SelectItem>
                    </SelectContent>
                </Select>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                <Card>
                    <CardContent className="p-6">
                        <div className="flex items-center gap-3">
                            <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                                <Clock className="w-6 h-6 text-blue-600" />
                            </div>
                            <div>
                                <p className="text-sm text-gray-600">Erfasste Zeit</p>
                                <p className="text-2xl font-bold">{Math.round(totalHours)} h</p>
                            </div>
                        </div>
                    </CardContent>
                </Card>

                <Card>
                    <CardContent className="p-6">
                        <div className="flex items-center gap-3">
                            <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
                                <DollarSign className="w-6 h-6 text-green-600" />
                            </div>
                            <div>
                                <p className="text-sm text-gray-600">Umsatz (erfasst)</p>
                                <p className="text-2xl font-bold">{Math.round(totalRevenue)} €</p>
                            </div>
                        </div>
                    </CardContent>
                </Card>

                <Card>
                    <CardContent className="p-6">
                        <div className="flex items-center gap-3">
                            <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center">
                                <TrendingUp className="w-6 h-6 text-purple-600" />
                            </div>
                            <div>
                                <p className="text-sm text-gray-600">Bezahlt</p>
                                <p className="text-2xl font-bold">{Math.round(paidAmount)} €</p>
                            </div>
                        </div>
                    </CardContent>
                </Card>

                <Card>
                    <CardContent className="p-6">
                        <div className="flex items-center gap-3">
                            <div className="w-12 h-12 bg-orange-100 rounded-lg flex items-center justify-center">
                                <Users className="w-6 h-6 text-orange-600" />
                            </div>
                            <div>
                                <p className="text-sm text-gray-600">Aktive Nutzer</p>
                                <p className="text-2xl font-bold">{activeUsers}</p>
                            </div>
                        </div>
                    </CardContent>
                </Card>
            </div>
        </div>
    );
}