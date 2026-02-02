import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';
import Stripe from 'npm:stripe@15.4.0';

const stripe = new Stripe(Deno.env.get('STRIPE_SECRET_KEY'));

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();

    if (!user) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Get subscription from database
    const subscriptions = await base44.asServiceRole.entities.Subscription.filter({
      user_email: user.email
    });

    if (!subscriptions || subscriptions.length === 0) {
      return Response.json({
        tier: 'free',
        status: 'active',
        current_period_end: null
      });
    }

    const subscription = subscriptions[0];

    // Determine tier from product
    let tier = 'free';
    if (subscription.plan_id) {
      const product = await stripe.products.retrieve(subscription.plan_id);
      const tierName = product.metadata?.tier || 'free';
      tier = tierName;
    }

    return Response.json({
      tier,
      status: subscription.status,
      current_period_start: subscription.current_period_start,
      current_period_end: subscription.current_period_end,
      cancel_at_period_end: subscription.cancel_at_period_end,
      stripe_customer_id: subscription.stripe_customer_id,
      stripe_subscription_id: subscription.stripe_subscription_id
    });
  } catch (error) {
    console.error('Error getting subscription status:', error);
    return Response.json({ 
      tier: 'free',
      status: 'error',
      error: error.message 
    }, { status: 500 });
  }
});