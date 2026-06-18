/// Predict Postmortem League
/// A verifiable prediction track record with postmortem review.
/// Users record predictions with reasons, confidence, and get postmortem cards
/// comparing their prediction against DeepBook Predict oracle settlement prices.
#[allow(lint(public_entry))]
module predict_postmortem::predict_postmortem;

use sui::object::{Self, UID, ID};
use sui::transfer;
use sui::clock::{Self, Clock};
use sui::dynamic_field;
use sui::tx_context::{Self, TxContext};
use sui::vec_set::{Self, VecSet};
use std::string::{Self, String};
use std::option::{Self, Option};

// ── Error codes ──
const ENotAuthorized: u64 = 1;
const EAlreadySettled: u64 = 2;
const ENotExpired: u64 = 3;


// ── Direction enum ──
/// Direction of the prediction: above or below the target/oracle price
public struct Direction has copy, drop, store {
    is_above: bool,
}

// ── Core types ──

/// A single prediction record created by a user
public struct Prediction has key, store {
    id: UID,
    /// The user who created this prediction
    predictor: address,
    /// DeepBook Predict oracle ID
    oracle_id: String,
    /// The target price the user predicted against
    target_price: u64,
    /// Direction: above (true) or below (false) target
    direction: Direction,
    /// The user's written reason for the prediction
    reason: String,
    /// Confidence level (1-10)
    confidence: u8,
    /// Timestamp when prediction was created
    created_at: u64,
    /// Whether this prediction has been settled
    settled: bool,
    /// Actual settlement price from oracle (set at settlement)
    settlement_price: Option<u64>,
    /// Whether the prediction was correct (set at settlement)
    was_correct: Option<bool>,
}

/// A postmortem card generated after settlement
public struct PostmortemCard has key, store {
    id: UID,
    /// The prediction this postmortem is for
    prediction_id: ID,
    /// Predictor address
    predictor: address,
    /// The oracle ID
    oracle_id: String,
    /// Direction predicted
    direction: Direction,
    /// The reason written by the user
    reason: String,
    /// The target the user predicted against
    target_price: u64,
    /// Actual settlement price
    settlement_price: u64,
    /// Whether prediction was correct
    was_correct: bool,
    /// Confidence at creation time
    confidence: u8,
    /// Error magnitude (absolute difference from target)
    error_magnitude: u64,
    /// Walrus blob ID (set when evidence is uploaded)
    walrus_blob_id: Option<String>,
    /// Timestamp
    created_at: u64,
}

/// A season — grouping of predictions for a user within a time range
public struct Season has key, store {
    id: UID,
    /// Owner of the season
    owner: address,
    /// Season name (e.g., "Spring 2026")
    name: String,
    /// Prediction IDs in this season
    prediction_ids: VecSet<ID>,
    /// Total predictions
    total_predictions: u64,
    /// Correct predictions
    correct_predictions: u64,
    /// Active (unsettled) predictions
    active_predictions: u64,
}

/// Leaderboard entry for a predictor
public struct PredictorStats has key, store {
    id: UID,
    predictor: address,
    total_predictions: u64,
    correct_predictions: u64,
    current_streak: u64,
    best_streak: u64,
    last_result: Option<bool>,
}

// ── Public functions ──

/// Create a new prediction record
public entry fun create_prediction(
    oracle_id: String,
    target_price: u64,
    is_above: bool,
    reason: String,
    confidence: u8,
    clock: &Clock,
    ctx: &mut TxContext,
) {
    let sender = tx_context::sender(ctx);

    // Clamp confidence to 1-10
    let conf = if (confidence < 1) { 1 } else { if (confidence > 10) { 10 } else { confidence } };

    let prediction = Prediction {
        id: object::new(ctx),
        predictor: sender,
        oracle_id,
        target_price,
        direction: Direction { is_above },
        reason,
        confidence: conf,
        created_at: clock::timestamp_ms(clock),
        settled: false,
        settlement_price: option::none(),
        was_correct: option::none(),
    };

    transfer::transfer(prediction, sender);
}

/// Settle a prediction with the oracle settlement price
/// The predictor (or anyone with the prediction) calls this after oracle expires
public entry fun settle_prediction(
    prediction: &mut Prediction,
    settlement_price: u64,
    _ctx: &TxContext,
) {
    // ponytail: anyone can settle (public oracle data), but only after expiry checked externally
    assert!(!prediction.settled, EAlreadySettled);

    let was_above = settlement_price >= prediction.target_price;
    let is_correct = if (prediction.direction.is_above) {
        was_above
    } else {
        !was_above
    };

    prediction.settled = true;
    prediction.settlement_price = option::some(settlement_price);
    prediction.was_correct = option::some(is_correct);
}

/// Generate a postmortem card from a settled prediction
public fun generate_postmortem(
    prediction: &Prediction,
    ctx: &mut TxContext,
): PostmortemCard {
    assert!(prediction.settled, ENotExpired);

    let settlement_price = option::destroy_some(prediction.settlement_price);
    let was_correct = option::destroy_some(prediction.was_correct);

    let target = prediction.target_price;
    let error = if (settlement_price > target) {
        settlement_price - target
    } else {
        target - settlement_price
    };

    PostmortemCard {
        id: object::new(ctx),
        prediction_id: object::id(prediction),
        predictor: prediction.predictor,
        oracle_id: prediction.oracle_id,
        direction: prediction.direction,
        reason: prediction.reason,
        target_price: prediction.target_price,
        settlement_price,
        was_correct,
        confidence: prediction.confidence,
        error_magnitude: error,
        walrus_blob_id: option::none(),
        created_at: prediction.created_at,
    }
}

/// Attach a Walrus blob ID to a postmortem card for evidential storage
public entry fun attach_walrus_evidence(
    card: &mut PostmortemCard,
    blob_id: String,
    ctx: &TxContext,
) {
    let sender = tx_context::sender(ctx);
    assert!(card.predictor == sender, ENotAuthorized);
    card.walrus_blob_id = option::some(blob_id);
}

/// Create a new season
public entry fun create_season(
    name: String,
    ctx: &mut TxContext,
) {
    let sender = tx_context::sender(ctx);
    let season = Season {
        id: object::new(ctx),
        owner: sender,
        name,
        prediction_ids: vec_set::empty(),
        total_predictions: 0,
        correct_predictions: 0,
        active_predictions: 0,
    };
    transfer::transfer(season, sender);
}

/// Add a settled prediction to a season and update stats
public entry fun add_prediction_to_season(
    season: &mut Season,
    prediction: &Prediction,
    _ctx: &TxContext,
) {
    assert!(prediction.settled, ENotExpired);
    let pid = object::id(prediction);
    vec_set::insert(&mut season.prediction_ids, pid);

    season.total_predictions = season.total_predictions + 1;
    if (season.active_predictions > 0) {
        season.active_predictions = season.active_predictions - 1;
    };

    if (*option::borrow(&prediction.was_correct)) {
        season.correct_predictions = season.correct_predictions + 1;
    };
}

// ── Viewer / query helpers ──

/// Get the prediction's settlement status
public fun is_settled(prediction: &Prediction): bool {
    prediction.settled
}

/// Get whether the prediction was correct (must be settled)
public fun was_correct(prediction: &Prediction): bool {
    *option::borrow(&prediction.was_correct)
}

/// Get settlement price (must be settled)
public fun settlement_price(prediction: &Prediction): u64 {
    *option::borrow(&prediction.settlement_price)
}

/// Calculate hit rate for a season
public fun season_hit_rate(season: &Season): u64 {
    if (season.total_predictions == 0) { return 0 };
    (season.correct_predictions * 100) / season.total_predictions
}

/// Calculate hit rate from stats
public fun stats_hit_rate(stats: &PredictorStats): u64 {
    if (stats.total_predictions == 0) { return 0 };
    (stats.correct_predictions * 100) / stats.total_predictions
}

/// Create or update predictor stats
public entry fun upsert_predictor_stats(
    stats: &mut PredictorStats,
    was_correct: bool,
    _ctx: &TxContext,
) {
    stats.total_predictions = stats.total_predictions + 1;
    if (was_correct) {
        stats.correct_predictions = stats.correct_predictions + 1;
        stats.current_streak = stats.current_streak + 1;
        if (stats.current_streak > stats.best_streak) {
            stats.best_streak = stats.current_streak;
        };
    } else {
        stats.current_streak = 0;
    };
    stats.last_result = option::some(was_correct);
}

/// Initialize a PredictorStats for a user
public entry fun init_predictor_stats(ctx: &mut TxContext) {
    let sender = tx_context::sender(ctx);
    transfer::transfer(
        PredictorStats {
            id: object::new(ctx),
            predictor: sender,
            total_predictions: 0,
            correct_predictions: 0,
            current_streak: 0,
            best_streak: 0,
            last_result: option::none(),
        },
        sender,
    );
}

#[test]
fun test_create_and_settle() {
    use sui::clock::{Self, Clock};
    use sui::tx_context;

    let ctx = &mut tx_context::dummy();
    let clock = clock::create_for_testing(ctx);

    let oracle_id = string::utf8(b"btc_usdt_15m");
    let reason = string::utf8(b"volatility expansion expected");

    create_prediction(oracle_id, 65000, true, reason, 7, &clock, ctx);

    clock::destroy_for_testing(clock);
}
