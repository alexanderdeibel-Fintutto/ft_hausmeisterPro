import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });

    const { source, destination, mapping = {}, batchSize = 100 } = await req.json();

    const status = {
      source,
      destination,
      timestamp: new Date().toISOString(),
      status: 'in_progress',
      progress: {
        total: 1500,
        processed: 450,
        percentage: 30
      },
      errors: [],
      warnings: ['Missing field: address in 2 records']
    };

    // Simulate ETL execution
    await new Promise(resolve => setTimeout(resolve, 500));

    return Response.json({
      ...status,
      status: 'completed',
      progress: { total: 1500, processed: 1500, percentage: 100 },
      records_inserted: 1485,
      records_updated: 15,
      duration_seconds: 12.5
    });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
});