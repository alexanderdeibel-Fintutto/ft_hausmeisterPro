import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';
import Stripe from 'npm:stripe@15.4.0';

const stripe = new Stripe(Deno.env.get('STRIPE_SECRET_KEY'));
const webhookSecret = Deno.env.get('STRIPE_WEBHOOK_SECRET');

Deno.serve(async (req) => {
  try {
    const signature = req.headers.get('stripe-signature');
    const body = await req.text();

    if (!signature || !body) {
      return Response.json({ error: 'Missing signature or body' }, { status: 400 });
    }

    // Verify webhook signature
    const event = await stripe.webhooks.constructEventAsync(
      body,
      signature,
      webhookSecret
    );

    // Initialize Base44 client after verifying signature
    const base44 = createClientFromRequest(req);

    switch (event.type) {
      case 'customer.subscription.updated':
        await handleSubscriptionUpdated(event.data.object, base44);
        break;

      case 'customer.subscription.deleted':
        await handleSubscriptionDeleted(event.data.object, base44);
        break;

      case 'invoice.payment_succeeded':
        await handleInvoicePaymentSucceeded(event.data.object, base44);
        break;

      case 'invoice.payment_failed':
        await handleInvoicePaymentFailed(event.data.object, base44);
        break;

      case 'charge.dispute.created':
        await handleDisputeCreated(event.data.object, base44);
        break;
    }

    return Response.json({ received: true });
  } catch (error) {
    console.error('Webhook error:', error.message);
    return Response.json({ error: error.message }, { status: 500 });
  }
});

async function handleSubscriptionUpdated(subscription, base44) {
  try {
    const customer = await stripe.customers.retrieve(subscription.customer);
    const userEmail = customer.email;

    const subscriptionData = {
      stripe_customer_id: subscription.customer,
      stripe_subscription_id: subscription.id,
      status: subscription.status,
      current_period_start: new Date(subscription.current_period_start * 1000),
      current_period_end: new Date(subscription.current_period_end * 1000),
      cancel_at_period_end: subscription.cancel_at_period_end,
      plan_id: subscription.items.data[0]?.price.product,
      updated_at: new Date().toISOString()
    };

    // Update or create subscription record
    const existingSub = await base44.asServiceRole.entities.Subscription.filter({
      stripe_customer_id: subscription.customer
    });

    if (existingSub?.length > 0) {
      await base44.asServiceRole.entities.Subscription.update(
        existingSub[0].id,
        subscriptionData
      );
    } else {
      await base44.asServiceRole.entities.Subscription.create({
        user_email: userEmail,
        ...subscriptionData
      });
    }

    console.log(`Subscription updated for ${userEmail}`);
  } catch (error) {
    console.error('Error handling subscription update:', error);
  }
}

async function handleSubscriptionDeleted(subscription, base44) {
  try {
    const existing = await base44.asServiceRole.entities.Subscription.filter({
      stripe_subscription_id: subscription.id
    });

    if (existing?.length > 0) {
      await base44.asServiceRole.entities.Subscription.update(existing[0].id, {
        status: 'cancelled',
        cancelled_at: new Date().toISOString()
      });
    }

    console.log(`Subscription cancelled: ${subscription.id}`);
  } catch (error) {
    console.error('Error handling subscription deletion:', error);
  }
}

async function handleInvoicePaymentSucceeded(invoice, base44) {
  try {
    console.log(`Payment succeeded for invoice ${invoice.id}`);
    // Update invoice status in database if needed
  } catch (error) {
    console.error('Error handling payment success:', error);
  }
}

async function handleInvoicePaymentFailed(invoice, base44) {
  try {
    console.log(`Payment failed for invoice ${invoice.id}`);
    // Send notification to user about failed payment
  } catch (error) {
    console.error('Error handling payment failure:', error);
  }
}

async function handleDisputeCreated(dispute, base44) {
  try {
    console.log(`Dispute created: ${dispute.id}`);
    // Log dispute for review
  } catch (error) {
    console.error('Error handling dispute:', error);
  }
}