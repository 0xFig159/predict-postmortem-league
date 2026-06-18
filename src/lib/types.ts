export interface Oracle {
  id: string
  name: string
  description: string
  expiry: string
  settlementPrice: string | null
  status: "active" | "expired" | "settled"
}

export interface Prediction {
  id: string
  oracleId: string
  oracleName: string
  direction: "above" | "below"
  targetPrice: number
  reason: string
  confidence: number
  createdAt: string
  settled: boolean
  settlementPrice: number | null
  wasCorrect: boolean | null
}

export interface PostmortemCard {
  id: string
  predictionId: string
  oracleName: string
  direction: "above" | "below"
  reason: string
  targetPrice: number
  settlementPrice: number
  wasCorrect: boolean
  confidence: number
  errorMagnitude: number
  walrusBlobId: string | null
  createdAt: string
}

export interface TrackRecord {
  totalPredictions: number
  correctPredictions: number
  hitRate: number
  currentStreak: number
  bestStreak: number
  predictions: Prediction[]
}
