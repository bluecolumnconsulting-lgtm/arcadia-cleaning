// ═══════════════════════════════════════════════════════════════
// Arcadia Cleaning Company — Pricing Configuration
// Update rates here without touching any other code.
// ═══════════════════════════════════════════════════════════════

export interface PricingTier {
  label: string
  baseRate: number       // per sq ft or flat
  pricePerSqFt: number
  description: string
}

export interface AddOn {
  id: string
  label: string
  price: number
}

export interface PricingConfig {
  tiers: Record<string, PricingTier>
  addOns: AddOn[]
  frequencyDiscounts: Record<string, number>       // "weekly" | "biweekly" | "monthly" | "one-time"
  conditionMultipliers: Record<string, number>     // "well-maintained" | "average" | "heavy"
  bathroomRate: number
  bedroomRate: number
  minimumCharge: number
  commercialHourlyRate: number
  commercialMinimumHours: number
  postConstructionRate: number    // per sq ft
}

export const PRICING: PricingConfig = {
  // ── Residential cleaning tiers ──
  tiers: {
    standard: {
      label: 'Standard House Cleaning',
      baseRate: 89,
      pricePerSqFt: 0.08,
      description: 'General tidying, dusting, vacuuming, mopping, and surface cleaning.',
    },
    deep: {
      label: 'Deep Cleaning',
      baseRate: 159,
      pricePerSqFt: 0.15,
      description: 'Thorough cleaning of every surface, inside cabinets, baseboards, and fixtures.',
    },
    moveInOut: {
      label: 'Move-In / Move-Out',
      baseRate: 189,
      pricePerSqFt: 0.18,
      description: 'Comprehensive cleaning for moving residents — empty homes a specialty.',
    },
    recurring: {
      label: 'Recurring Housekeeping',
      baseRate: 79,
      pricePerSqFt: 0.07,
      description: 'Regular maintenance cleaning on your schedule — weekly, biweekly, or monthly.',
    },
    commercial: {
      label: 'Commercial & Office',
      baseRate: 0,
      pricePerSqFt: 0,
      description: 'Professional cleaning for offices, retail, and commercial facilities.',
    },
    postConstruction: {
      label: 'Post-Construction',
      baseRate: 0,
      pricePerSqFt: 0.35,
      description: 'Construction dust removal, debris cleanup, and final detail cleaning.',
    },
    propertyManagement: {
      label: 'Property Management & Turnovers',
      baseRate: 149,
      pricePerSqFt: 0.14,
      description: 'Rental turnover cleaning between tenants — move-out and prep combined.',
    },
  },

  // ── Add-on services ──
  addOns: [
    { id: 'fridge',       label: 'Interior Fridge Cleaning',       price: 35 },
    { id: 'oven',         label: 'Interior Oven / Range Cleaning', price: 40 },
    { id: 'windows',      label: 'Interior Window Washing',        price: 25 },
    { id: 'blinds',       label: 'Blind Dusting',                  price: 20 },
    { id: 'garage',       label: 'Garage Sweep & Organize',        price: 45 },
    { id: 'laundry',      label: 'Laundry Service (per load)',     price: 15 },
    { id: 'carpets',      label: 'Carpet Spot Treatment',          price: 30 },
    { id: 'patio',        label: 'Patio / Balcony Sweep',          price: 25 },
  ],

  // ── Frequency discounts (% off base) ──
  frequencyDiscounts: {
    'one-time':  0,
    'monthly':   5,
    'biweekly':  10,
    'weekly':    15,
  },

  // ── Condition multipliers ──
  conditionMultipliers: {
    'well-maintained': 1.0,
    'average':         1.15,
    'heavy':           1.35,
  },

  // ── Per-unit rates ──
  bathroomRate: 25,
  bedroomRate:  20,
  minimumCharge: 89,

  // ── Commercial ──
  commercialHourlyRate: 45,
  commercialMinimumHours: 3,

  // ── Post-construction ──
  postConstructionRate: 0.35,
}

// ── Helper: Calculate residential estimate ──
export function calculateResidentialEstimate(params: {
  sqft: number
  bedrooms: number
  bathrooms: number
  cleaningType: string
  frequency: string
  condition: string
  addOnIds: string[]
}): { subtotal: number; discount: number; addOnsTotal: number; total: number } {
  const { sqft, bedrooms, bathrooms, cleaningType, frequency, condition, addOnIds } = params

  const tier = PRICING.tiers[cleaningType]
  if (!tier) return { subtotal: 0, discount: 0, addOnsTotal: 0, total: 0 }

  const sqftCost = sqft * tier.pricePerSqFt
  const bedroomCost = bedrooms * PRICING.bedroomRate
  const bathroomCost = bathrooms * PRICING.bathroomRate
  const subtotal = Math.max(PRICING.minimumCharge, sqftCost + bedroomCost + bathroomCost)

  const conditionMultiplier = PRICING.conditionMultipliers[condition] ?? 1.0
  const adjusted = subtotal * conditionMultiplier

  const discountPct = PRICING.frequencyDiscounts[frequency] ?? 0
  const discount = adjusted * (discountPct / 100)

  const addOnsTotal = addOnIds.reduce((sum, id) => {
    const addOn = PRICING.addOns.find(a => a.id === id)
    return sum + (addOn?.price ?? 0)
  }, 0)

  const total = Math.round(adjusted - discount + addOnsTotal)
  return { subtotal: Math.round(adjusted), discount: Math.round(discount), addOnsTotal, total }
}