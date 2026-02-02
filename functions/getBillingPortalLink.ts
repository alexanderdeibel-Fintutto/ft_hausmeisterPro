import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';
import Stripe from 'npm:stripe@15.4.0';

const stripe = new Stripe(Deno.env.get('STRIPE_SECRET_KEY'));
const appUrl = Deno.env.get('APP_URL');

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();

    if (!user) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Get subscription for user
    const subscriptions = await base44.asServiceRole.entities.Subscription.filter({
      user_email: user.email
    });

    if (!subscriptions || subscriptions.length === 0) {
      return Response.json({ error: 'No subscription found' }, { status: 404 });
    }

    const subscription = subscriptions[0];
    if (!subscription.stripe_customer_id) {
      return Response.json({ error: 'Invalid subscription' }, { status: 400 });
    }

    // Create billing portal session
    const session = await stripe.billingPortal.sessions.create({
      customer: subscription.stripe_customer_id,
      return_url: `${appUrl}/HausmeisterDashboard`
    });

    return Response.json({ url: session.url });
  } catch (error) {
    console.error('Error creating billing portal link:', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
});