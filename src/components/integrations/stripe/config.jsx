export const STRIPE_CONFIG = {
  SUPABASE_URL: "https://aaefocdqgdgexkcrjhks.supabase.co",
  SUPABASE_ANON_KEY: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImFhZWZvY2RxZ2RnZXhrY3JqaGtzIiwicm9sZSI6ImFub24iLCJpYXQiOjE3Njg3NjA0NzAsImV4cCI6MjA4NDMzNjQ3MH0.qsLTEZo7shbafWY9w4Fo7is9GDW-1Af1wup_iCy2vVQ",
  
  ENDPOINTS: {
    GET_PRICES: "/functions/v1/get-stripe-prices",
    CREATE_CHECKOUT: "/functions/v1/create-checkout",
    GET_STATUS: "/functions/v1/get-subscription-status",
  },
  
  APP_IDS: {
    VERMIETIFY: "vermietify",
    MIETERAPP: "mieterapp",
    FORMULARE: "formulare",
    RECHNER: "rechner",
    BUNDLE: "all"
  },
  
  TIER_HIERARCHY: {
    free: 0, 
    starter: 1, 
    basic: 2, 
    pro: 3, 
    premium: 4, 
    business: 5, 
    bundle: 10
  },
  
  TIER_FEATURES: {
    free: { 
      maxObjects: 1, 
      kiAccess: false, 
      bankSync: false, 
      documentGen: false 
    },
    starter: { 
      maxObjects: 2, 
      kiAccess: false, 
      bankSync: false, 
      documentGen: true 
    },
    basic: { 
      maxObjects: 3, 
      kiAccess: false, 
      bankSync: true, 
      documentGen: true 
    },
    pro: { 
      maxObjects: -1, 
      kiAccess: true, 
      bankSync: true, 
      documentGen: true 
    },
    premium: { 
      maxObjects: -1, 
      kiAccess: true, 
      bankSync: true, 
      documentGen: true 
    },
    business: { 
      maxObjects: -1, 
      kiAccess: true, 
      bankSync: true, 
      documentGen: true, 
      multiUser: true, 
      api: true 
    },
    bundle: { 
      maxObjects: -1, 
      kiAccess: true, 
      bankSync: true, 
      documentGen: true, 
      multiUser: true, 
      api: true, 
      allApps: true 
    }
  }
};