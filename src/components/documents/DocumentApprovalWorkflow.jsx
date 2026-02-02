import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { CheckCircle, Clock, AlertCircle, Send } from 'lucide-react';
import { toast } from 'sonner';

export default function DocumentApprovalWorkflow({ document }) {
  const [approvals, setApprovals] = useState([
    { id: 1, name: 'Manager', status: 'approved', date: '2026-01-20' },
    { id: 2, name: 'Finance', status: 'pending', date: null },
    { id: 3, name: 'Legal', status: 'pending', date: null }
  ]);

  const getStatusIcon = (status) => {
    if (status === 'approved') return <CheckCircle className="w-4 h-4 text-green-600" />;
    if (status === 'rejected') return <AlertCircle className="w-4 h-4 text-red-600" />;
    return <Clock className="w-4 h-4 text-yellow-600" />;
  };

  const getStatusColor = (status) => {
    if (status === 'approved') return 'bg-green-100 text-green-800';
    if (status === 'rejected') return 'bg-red-100 text-red-800';
    return 'bg-yellow-100 text-yellow-800';
  };

  const handleApprove = () => {
    toast.success('Dokument genehmigt');
  };

  const handleReject = () => {
    toast.error('Dokument abgelehnt');
  };

  const approvalProgress = (approvals.filter(a => a.status === 'approved').length / approvals.length) * 100;

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-sm flex items-center gap-2">
          ✓ Approval-Workflow
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Progress Bar */}
        <div className="w-full bg-gray-200 rounded-full h-2">
          <div
            className="bg-green-500 h-2 rounded-full transition-all"
            style={{ width: `${approvalProgress}%` }}
          />
        </div>

        {/* Approval Steps */}
        <div className="space-y-2">
          {approvals.map(approval => (
            <div key={approval.id} className="p-3 border border-gray-200 rounded">
              <div className="flex items-center justify-between mb-1">
                <div className="flex items-center gap-2">
                  {getStatusIcon(approval.status)}
                  <p className="text-xs font-medium text-gray-900">{approval.name}</p>
                </div>
                <Badge className={`text-xs ${getStatusColor(approval.status)}`}>
                  {approval.status === 'approved' ? 'Genehmigt' :
                   approval.status === 'rejected' ? 'Abgelehnt' : 'Ausstehend'}
                </Badge>
              </div>
              {approval.date && (
                <p className="text-xs text-gray-500">{approval.date}</p>
              )}
            </div>
          ))}
        </div>

        {/* Actions */}
        {approvals.some(a => a.status === 'pending') && (
          <div className="grid grid-cols-2 gap-2 p-3 bg-blue-50 rounded border border-blue-200">
            <Button
              onClick={handleApprove}
              size="sm"
              className="bg-green-600 hover:bg-green-700 gap-1 text-xs"
            >
              <CheckCircle className="w-3 h-3" />
              Genehmigen
            </Button>
            <Button
              onClick={handleReject}
              size="sm"
              variant="outline"
              className="text-red-600 gap-1 text-xs"
            >
              <AlertCircle className="w-3 h-3" />
              Ablehnen
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  );
}