import type { Oracle, Prediction, PostmortemCard, TrackRecord } from "./types"

// ─── Real Chain Transactions ────────────────────────────────────────────
// These are real Sui Testnet transactions for the predict_postmortem contract.
export const CHAIN_CONFIG = {
  packageId: "0x844aa58a59ad65bf35902d2ec40c42616d017a6ebfd769998891bfbfbe1d2984",
  moduleName: "predict_postmortem",
  /** Contract publish transaction digest */
  publishDigest: "AvmHkuHzj92M6VHCmfeuNQYPQcde9vRhtVVC1xVygZiy",
  /** init_predictor_stats() call — created PredictorStats object for deployer */
  initPredictorStatsDigest: "2dvmtkqqcsAxL2zjbEqDA22PMnaSqLGoGnUzDb1teAvy",
  /** init_evidence_store() call — created UserEvidenceStore for deployer */
  initEvidenceStoreDigest: "Hv3qgCaB8TWPhFnZL8X4JNWG8D7oHysRVtkLX75RKm2o",
  /** create_prediction() call — created BTC/USDT 15min prediction: above 65000, confidence 7 */
  createPredictionDigest: "J9nHf78GvRwmM1h77vqrGwVCEHGLUfz7JdoXxN87KfYP",
  /** create_season() call — created "Spring 2026" season object */
  createSeasonDigest: "65ykEPSWPMoTKb4ortKntPKz3GFDoo9atvGAbmUQZVkj",
  /** register_evidence() call — registered test Walrus evidence blob */
  registerEvidenceDigest: "B1aMWSv3T7fZA98oF7po4iYqLhsgNa2kH8KWtzcfyNba",
  /** PredictorStats object created for deployer */
  predictorStatsId: "0xd5566c7040c2d2393b324cac0e0962b2de68d3f107e9824f71afbdd36d693f6d",
}

// ponytail: static demo data for MVP — replace with Sui on-chain queries when integrating DeepBook Predict
export const sampleOracles: Oracle[] = [
  {
    id: "btc_usdt_15m",
    name: "BTC/USDT 15min",
    description: "Bitcoin price vs USDT, 15-minute expiry",
    expiry: "2026-06-17T12:00:00Z",
    settlementPrice: null,
    status: "active",
  },
  {
    id: "btc_usdt_1h",
    name: "BTC/USDT 1h",
    description: "Bitcoin price vs USDT, hourly expiry",
    expiry: "2026-06-17T14:00:00Z",
    settlementPrice: null,
    status: "active",
  },
  {
    id: "eth_usdt_15m",
    name: "ETH/USDT 15min",
    description: "Ethereum price vs USDT, 15-minute expiry",
    expiry: "2026-06-17T12:15:00Z",
    settlementPrice: null,
    status: "active",
  },
  {
    id: "btc_usdt_1d",
    name: "BTC/USDT Daily",
    description: "Bitcoin daily close prediction",
    expiry: "2026-06-15T00:00:00Z",
    settlementPrice: "68234.50",
    status: "settled",
  },
]

export const samplePredictions: Prediction[] = [
  {
    id: "pred_001",
    oracleId: "btc_usdt_1d",
    oracleName: "BTC/USDT Daily",
    direction: "above",
    targetPrice: 68000,
    reason:
      "BTC has been consolidating above 67k for 48 hours with decreasing volume, suggesting accumulation. The FOMC minutes showed dovish tilt, so I expect a breakout above 68k before daily close.",
    confidence: 7,
    createdAt: "2026-06-14T10:00:00Z",
    settled: true,
    settlementPrice: 68234.5,
    wasCorrect: true,
  },
  {
    id: "pred_002",
    oracleId: "btc_usdt_15m",
    oracleName: "BTC/USDT 15min",
    direction: "below",
    targetPrice: 68300,
    reason:
      "BTC rejected at 68400 with a long upper wick on the 5m chart. RSI is overbought at 78. Expect a pullback to 68100 area.",
    confidence: 6,
    createdAt: "2026-06-16T09:30:00Z",
    settled: false,
    settlementPrice: null,
    wasCorrect: null,
  },
  {
    id: "pred_003",
    oracleId: "btc_usdt_1d",
    oracleName: "BTC/USDT Daily",
    direction: "below",
    targetPrice: 69000,
    reason:
      "Overly optimistic. BTC has resistance at 69k from previous range high. I expect rejection there. Did not account for the momentum from the ETF inflow news.",
    confidence: 5,
    createdAt: "2026-06-13T08:00:00Z",
    settled: true,
    settlementPrice: 69420.0,
    wasCorrect: false,
  },
]

export function getPostmortemFromPrediction(
  pred: Prediction,
): PostmortemCard | null {
  if (!pred.settled || pred.settlementPrice === null || pred.wasCorrect === null)
    return null
  return {
    id: `pm_${pred.id}`,
    predictionId: pred.id,
    oracleName: pred.oracleName,
    direction: pred.direction,
    reason: pred.reason,
    targetPrice: pred.targetPrice,
    settlementPrice: pred.settlementPrice,
    wasCorrect: pred.wasCorrect,
    confidence: pred.confidence,
    errorMagnitude: Math.abs(pred.settlementPrice - pred.targetPrice),
    walrusBlobId: pred.wasCorrect ? "walrus_abc123" : null,
    createdAt: pred.createdAt,
  }
}

export function computeTrackRecord(
  predictions: Prediction[],
): TrackRecord {
  const settled = predictions.filter((p) => p.settled && p.wasCorrect !== null)
  const correct = settled.filter((p) => p.wasCorrect)
  const hitRate =
    settled.length > 0
      ? Math.round((correct.length / settled.length) * 100)
      : 0

  // compute streaks
  let currentStreak = 0
  let bestStreak = 0
  for (const p of predictions.toReversed()) {
    if (p.settled && p.wasCorrect !== null) {
      if (p.wasCorrect) {
        currentStreak++
        if (currentStreak > bestStreak) bestStreak = currentStreak
      } else {
        currentStreak = 0
      }
    }
  }

  return {
    totalPredictions: settled.length,
    correctPredictions: correct.length,
    hitRate,
    currentStreak,
    bestStreak,
    predictions,
  }
}
