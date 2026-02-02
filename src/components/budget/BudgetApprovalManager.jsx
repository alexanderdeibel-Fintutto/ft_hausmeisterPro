import React, { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { CheckCircle, XCircle, Clock, Send, ThumbsUp, ThumbsDown } from 'lucide-react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { format } from 'date-fns';
import { de } from 'date-fns/locale';

export default function BudgetApprovalManager({ projectId, phaseId }) {
  const [showRequestForm, setShowRequestForm] = useState(false);
  const [formData, setFormData] = useState({
    amount: 0,
    approver_email: '',
    reason: ''
  });
  const [user, setUser] = useState(null);
  const queryClient = useQueryClient();

  useEffect(() => {
    base44.auth.me().then(u => setUser(u)).catch(() => {});
  }, []);

  const { data: approvals = [] } = useQuery({
    queryKey: ['budgetApprovals', projectId, phaseId],
    queryFn: () => {
      const filter = { project_id: projectId };
      if (phaseId) filter.phase_id = phaseId;
      return base44.entities.BudgetApproval.filter(filter, '-created_date');
    }
  });

  const { data: project } = useQuery({
    queryKey: ['project', projectId],
    queryFn: () => base44.entities.Project.get(projectId),
    enabled: !!projectId
  });

  const { data: phase } = useQuery({
    queryKey: ['phase', phaseId],
    queryFn: () => base44.entities.ProjectPhase.get(phaseId),
    enabled: !!phaseId
  });

  const { data: teamMembers = [] } = useQuery({
    queryKey: ['teamMembers'],
    queryFn: async () => {
      if (!project?.team_id) return [];
      const members = await base44.entities.TeamMember.filter({ team_id: project.team_id });
      return members;
    },
    enabled: !!project?.team_id
  });

  const createApprovalMutation = useMutation({
    mutationFn: async (data) => {
      const approval = await base44.entities.BudgetApproval.create(data);
      
      // Benachrichtigung an Genehmiger senden
      await base44.entities.Notification.create({
        user_email: data.approver_email,
        type: 'project_update',
        title: 'Budget-Freigabeanfrage',
        message: `${user?.full_name || user?.email} hat eine Budget-Freigabe über ${data.amount.toFixed(2)} € beantragt.`,
        related_entity_type: 'BudgetApproval',
        related_entity_id: approval.id
      });

      return approval;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['budgetApprovals'] });
      setShowRequestForm(false);
      setFormData({ amount: 0, approver_email: '', reason: '' });
      toast.success('Freigabeanfrage wurde erstellt');
    }
  });

  const updateApprovalMutation = useMutation({
    mutationFn: async ({ id, status, comment }) => {
      const approval = await base44.entities.BudgetApproval.update(id, {
        status,
        comment,
        approved_at: new Date().toISOString()
      });

      if (status === 'approved') {
        // Budget aktualisieren
        const currentBudget = phaseId ? phase?.budget : project?.total_budget;
        const newBudget = currentBudget + approval.amount;

        if (phaseId) {
          await base44.entities.ProjectPhase.update(phaseId, { budget: newBudget });
        } else {
          await base44.entities.Project.update(projectId, { total_budget: newBudget });
        }

        // Budget-Historie erstellen
        await base44.entities.BudgetHistory.create({
          project_id: projectId,
          phase_id: phaseId,
          change_type: 'approval',
          previous_amount: currentBudget,
          new_amount: newBudget,
          change_amount: approval.amount,
          changed_by_email: user?.email,
          reason: `Freigabe genehmigt: ${approval.reason}`,
          related_approval_id: id
        });
      }

      // Benachrichtigung an Antragsteller
      await base44.entities.Notification.create({
        user_email: approval.requested_by_email,
        type: 'project_update',
        title: status === 'approved' ? 'Budget-Freigabe genehmigt' : 'Budget-Freigabe abgelehnt',
        message: `Ihre Anfrage über ${approval.amount.toFixed(2)} € wurde ${status === 'approved' ? 'genehmigt' : 'abgelehnt'}.`,
        related_entity_type: 'BudgetApproval',
        related_entity_id: id
      });

      return approval;
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['budgetApprovals'] });
      queryClient.invalidateQueries({ queryKey: ['project'] });
      queryClient.invalidateQueries({ queryKey: ['phase'] });
      queryClient.invalidateQueries({ queryKey: ['budgetHistory'] });
      toast.success(variables.status === 'approved' ? 'Anfrage genehmigt' : 'Anfrage abgelehnt');
    }
  });

  const handleCreateRequest = () => {
    if (!formData.amount || !formData.approver_email || !formData.reason) {
      toast.error('Bitte füllen Sie alle Felder aus');
      return;
    }

    const currentBudget = phaseId ? phase?.budget : project?.total_budget;
    
    createApprovalMutation.mutate({
      project_id: projectId,
      phase_id: phaseId,
      requested_by_email: user?.email,
      approver_email: formData.approver_email,
      amount: parseFloat(formData.amount),
      current_budget: currentBudget,
      new_budget: currentBudget + parseFloat(formData.amount),
      reason: formData.reason
    });
  };

  const statusConfig = {
    pending: { label: 'Ausstehend', color: 'bg-yellow-100 text-yellow-700', icon: Clock },
    approved: { label: 'Genehmigt', color: 'bg-green-100 text-green-700', icon: CheckCircle },
    rejected: { label: 'Abgelehnt', color: 'bg-red-100 text-red-700', icon: XCircle }
  };

  const myPendingApprovals = approvals.filter(a => a.status === 'pending' && a.approver_email === user?.email);
  const myRequests = approvals.filter(a => a.requested_by_email === user?.email);
  const otherApprovals = approvals.filter(a => a.requested_by_email !== user?.email && a.approver_email !== user?.email);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold">Budget-Freigaben</h3>
        <Button onClick={() => setShowRequestForm(!showRequestForm)} size="sm">
          <Send className="w-4 h-4 mr-2" />
          Freigabe beantragen
        </Button>
      </div>

      {showRequestForm && (
        <Card>
          <CardHeader>
            <CardTitle>Neue Budget-Freigabeanfrage</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <label className="text-sm font-medium">Betrag (EUR)</label>
              <Input
                type="number"
                step="0.01"
                value={formData.amount}
                onChange={(e) => setFormData({ ...formData, amount: e.target.value })}
              />
            </div>
            <div>
              <label className="text-sm font-medium">Genehmiger</label>
              <Select value={formData.approver_email} onValueChange={(value) => setFormData({ ...formData, approver_email: value })}>
                <SelectTrigger>
                  <SelectValue placeholder="Genehmiger auswählen..." />
                </SelectTrigger>
                <SelectContent>
                  {teamMembers.map(member => (
                    <SelectItem key={member.id} value={member.user_email}>
                      {member.user_email}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <label className="text-sm font-medium">Begründung</label>
              <Textarea
                placeholder="Warum wird zusätzliches Budget benötigt?"
                value={formData.reason}
                onChange={(e) => setFormData({ ...formData, reason: e.target.value })}
                className="min-h-24"
              />
            </div>
            <div className="flex gap-2">
              <Button onClick={handleCreateRequest}>Anfrage erstellen</Button>
              <Button onClick={() => setShowRequestForm(false)} variant="outline">Abbrechen</Button>
            </div>
          </CardContent>
        </Card>
      )}

      {myPendingApprovals.length > 0 && (
        <Card className="border-blue-200 bg-blue-50">
          <CardHeader>
            <CardTitle className="text-blue-900">Zur Genehmigung ({myPendingApprovals.length})</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {myPendingApprovals.map(approval => {
              const StatusIcon = statusConfig[approval.status].icon;
              return (
                <div key={approval.id} className="p-4 bg-white rounded border border-blue-200">
                  <div className="flex items-start justify-between mb-3">
                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        <h4 className="font-semibold">{approval.amount.toFixed(2)} €</h4>
                        <Badge className={statusConfig[approval.status].color}>
                          <StatusIcon className="w-3 h-3 mr-1" />
                          {statusConfig[approval.status].label}
                        </Badge>
                      </div>
                      <p className="text-sm text-gray-600">Von: {approval.requested_by_email}</p>
                      <p className="text-xs text-gray-500">
                        {format(new Date(approval.created_date), 'dd.MM.yyyy HH:mm', { locale: de })}
                      </p>
                    </div>
                  </div>
                  <p className="text-sm mb-3">{approval.reason}</p>
                  <div className="flex gap-2">
                    <Button
                      size="sm"
                      onClick={() => updateApprovalMutation.mutate({ id: approval.id, status: 'approved', comment: 'Genehmigt' })}
                      className="bg-green-600 hover:bg-green-700"
                    >
                      <ThumbsUp className="w-4 h-4 mr-2" />
                      Genehmigen
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => {
                        const comment = prompt('Grund für Ablehnung (optional):');
                        updateApprovalMutation.mutate({ id: approval.id, status: 'rejected', comment: comment || 'Abgelehnt' });
                      }}
                    >
                      <ThumbsDown className="w-4 h-4 mr-2" />
                      Ablehnen
                    </Button>
                  </div>
                </div>
              );
            })}
          </CardContent>
        </Card>
      )}

      {myRequests.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Meine Anfragen</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {myRequests.map(approval => {
              const StatusIcon = statusConfig[approval.status].icon;
              return (
                <div key={approval.id} className="p-3 bg-gray-50 rounded">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <h4 className="font-semibold">{approval.amount.toFixed(2)} €</h4>
                        <Badge className={statusConfig[approval.status].color}>
                          <StatusIcon className="w-3 h-3 mr-1" />
                          {statusConfig[approval.status].label}
                        </Badge>
                      </div>
                      <p className="text-sm text-gray-600 mb-1">Genehmiger: {approval.approver_email}</p>
                      <p className="text-sm">{approval.reason}</p>
                      {approval.comment && (
                        <p className="text-sm text-gray-600 mt-2 italic">Kommentar: {approval.comment}</p>
                      )}
                    </div>
                    <p className="text-xs text-gray-500">
                      {format(new Date(approval.created_date), 'dd.MM.yyyy', { locale: de })}
                    </p>
                  </div>
                </div>
              );
            })}
          </CardContent>
        </Card>
      )}
    </div>
  );
}