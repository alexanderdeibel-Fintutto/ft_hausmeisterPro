import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();

    if (!user) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { function_name, error_type, error_message, error_stack, severity, status_code, context } = await req.json();

    // Determine severity if not provided
    let calculatedSeverity = severity || 'medium';
    if (status_code >= 500) calculatedSeverity = 'critical';
    else if (status_code >= 400 && status_code < 500) calculatedSeverity = 'high';

    // Create error log
    const errorLog = await base44.asServiceRole.entities.ErrorLog.create({
      function_name,
      error_type: error_type || 'other',
      error_message,
      error_stack: error_stack?.substring(0, 500),
      user_email: user.email,
      severity: calculatedSeverity,
      status_code,
      context: context || {},
      resolved: false
    });

    // Alert admins if critical
    if (calculatedSeverity === 'critical') {
      try {
        const admins = await base44.asServiceRole.entities.User.filter({
          role: 'admin'
        });

        for (const admin of admins || []) {
          await base44.integrations.Core.SendEmail({
            to: admin.email,
            subject: `🚨 CRITICAL ERROR in ${function_name}`,
            body: `Function: ${function_name}\nError: ${error_message}\nTime: ${new Date().toISOString()}`
          });
        }
      } catch (alertErr) {
        console.error('Failed to alert admins:', alertErr);
      }
    }

    return Response.json({ success: true, errorLogId: errorLog.id });
  } catch (error) {
    console.error('Error Tracker Error:', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
});