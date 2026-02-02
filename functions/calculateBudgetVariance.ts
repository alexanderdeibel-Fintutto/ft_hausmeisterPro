import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();

    if (!user || user.role !== 'admin') {
      return Response.json({ error: 'Forbidden' }, { status: 403 });
    }

    const { budgetId, orgId } = await req.json();

    // Get budget details
    const budgetRes = await fetch(
      `${Deno.env.get('SUPABASE_URL')}/rest/v1/budget_allocations?id=eq.${budgetId}`,
      {
        headers: {
          'apikey': Deno.env.get('SUPABASE_ANON_KEY'),
          'Authorization': `Bearer ${Deno.env.get('SUPABASE_ANON_KEY')}`,
          'Content-Type': 'application/json'
        }
      }
    );

    const budgets = await budgetRes.json();
    if (!budgets || budgets.length === 0) {
      return Response.json({ error: 'Budget not found' }, { status: 404 });
    }

    const budget = budgets[0];

    // Get all cost entries for this budget period
    const costsRes = await fetch(
      `${Deno.env.get('SUPABASE_URL')}/rest/v1/cost_entries?org_id=eq.${orgId}&building_id=eq.${budget.building_id}&date_incurred=gte.${budget.start_date}&date_incurred=lte.${budget.end_date}`,
      {
        headers: {
          'apikey': Deno.env.get('SUPABASE_ANON_KEY'),
          'Authorization': `Bearer ${Deno.env.get('SUPABASE_ANON_KEY')}`,
          'Content-Type': 'application/json'
        }
      }
    );

    const costs = await costsRes.json();
    const totalActual = (costs || []).reduce((sum, c) => sum + (c.total_cost || 0), 0);

    const varianceAmount = totalActual - budget.total_budget;
    const variancePercentage = (varianceAmount / budget.total_budget) * 100;
    const status = totalActual > budget.total_budget ? 'over' : 
                  totalActual > budget.total_budget * 0.9 ? 'on_track' : 'under';

    // Update or create budget variance record
    const varianceRes = await fetch(
      `${Deno.env.get('SUPABASE_URL')}/rest/v1/budget_variances?budget_id=eq.${budgetId}`,
      {
        method: 'PATCH',
        headers: {
          'apikey': Deno.env.get('SUPABASE_ANON_KEY'),
          'Authorization': `Bearer ${Deno.env.get('SUPABASE_ANON_KEY')}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          budgeted_amount: budget.total_budget,
          actual_amount: totalActual,
          variance_amount: varianceAmount,
          variance_percentage: variancePercentage,
          status: status,
          last_calculated: new Date().toISOString()
        })
      }
    );

    if (!varianceRes.ok && varianceRes.status === 404) {
      // Create new variance record
      await fetch(
        `${Deno.env.get('SUPABASE_URL')}/rest/v1/budget_variances`,
        {
          method: 'POST',
          headers: {
            'apikey': Deno.env.get('SUPABASE_ANON_KEY'),
            'Authorization': `Bearer ${Deno.env.get('SUPABASE_ANON_KEY')}`,
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            org_id: orgId,
            budget_id: budgetId,
            building_id: budget.building_id,
            budgeted_amount: budget.total_budget,
            actual_amount: totalActual,
            variance_amount: varianceAmount,
            variance_percentage: variancePercentage,
            status: status,
            period_start: budget.start_date,
            period_end: budget.end_date,
            last_calculated: new Date().toISOString()
          })
        }
      );
    }

    return Response.json({
      success: true,
      variance: {
        budgeted_amount: budget.total_budget,
        actual_amount: totalActual,
        variance_amount: varianceAmount,
        variance_percentage: variancePercentage.toFixed(2),
        status: status
      }
    });
  } catch (error) {
    console.error('Error calculating variance:', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
});