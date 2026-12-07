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
  minimumCharge: number
  commercialHourlyRate: number
  commercialMinimumHours: number
  postConstructionRate: number    // per sq ft
}

export const PRICING: PricingConfig = {
  // ── Residential cleaning tiers ──
  // Pricing based on market research (Dec 2026):
  //   Standard 1-2 BR: $120-$149 | 3 BR: $150-$189 | 4+ BR: $190-$249
  //   Deep: +$50-$80 over standard range
  //   Move-out: $200-$350
  //   Recurring discounts: biweekly 10% | weekly 15%
  tiers: {
    standard: {
      label: 'Standard House Cleaning',
      baseRate: 135,
      pricePerSqFt: 0,
      description: 'General tidying, dusting, vacuuming, mopping, and surface cleaning. Rates from $120 for 1-2 bedroom homes.',
    },
    deep: {
      label: 'Deep Cleaning',
      baseRate: 200,
      pricePerSqFt: 0,
      description: 'Thorough cleaning of every surface, inside cabinets, baseboards, and fixtures. $50-$80 premium over standard cleaning.',
    },
    moveInOut: {
      label: 'Move-In / Move-Out',
      baseRate: 275,
      pricePerSqFt: 0,
      description: 'Comprehensive cleaning for moving residents — empty homes a specialty. Rates from $200-$350.',
    },
    recurring: {
      label: 'Recurring Housekeeping',
      baseRate: 135,
      pricePerSqFt: 0,
      description: 'Regular maintenance cleaning on your schedule — weekly, biweekly, or monthly. Save 10-15% with recurring plans.',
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
  bathroomRate: 15,
  minimumCharge: 120,

  // ── Commercial ──
  commercialHourlyRate: 45,
  commercialMinimumHours: 3,

  // ── Post-construction ──
  postConstructionRate: 0.35,
}

// ── Get bedroom-based base rate for standard cleaning ──
function getStandardBase(bedrooms: number): number {
  // Market-researched ranges:
  //   1-2 BR: $120-$149 (midpoint ~$135)
  //   3 BR:   $150-$189 (midpoint ~$170)
  //   4+ BR:  $190-$249 (midpoint ~$220)
  if (bedrooms <= 1) return 120
  if (bedrooms === 2) return 145
  if (bedrooms === 3) return 170
  if (bedrooms === 4) return 200
  return 235  // 5+ bedrooms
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
  const { bedrooms, bathrooms, cleaningType, frequency, condition, addOnIds } = params

  const tier = PRICING.tiers[cleaningType]
  if (!tier) return { subtotal: 0, discount: 0, addOnsTotal: 0, total: 0 }

  // Determine base price based on bedroom count and cleaning type
  let basePrice: number

  switch (cleaningType) {
    case 'standard': {
      basePrice = getStandardBase(bedrooms)
      break
    }
    case 'deep': {
      // Deep cleaning = standard base + $65 surcharge (mid of $50-$80 range)
      basePrice = getStandardBase(bedrooms) + 65
      break
    }
    case 'moveInOut': {
      // Move-out: $200-$350 range, scaled by bedrooms
      if (bedrooms <= 1) basePrice = 200
      else if (bedrooms === 2) basePrice = 250
      else if (bedrooms === 3) basePrice = 300
      else basePrice = 350
      break
    }
    case 'recurring': {
      basePrice = getStandardBase(bedrooms)
      break
    }
    case 'propertyManagement': {
      basePrice = getStandardBase(bedrooms) + 30
      break
    }
    default: {
      // Fall through for sqft-based tiers (postConstruction, commercial)
      const sqft = params.sqft || 0
      basePrice = tier.baseRate + sqft * tier.pricePerSqFt
      break
    }
  }

  // Add bathroom contribution
  const bathroomCost = bathrooms * PRICING.bathroomRate
  const subtotal = Math.max(PRICING.minimumCharge, basePrice + bathroomCost)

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
