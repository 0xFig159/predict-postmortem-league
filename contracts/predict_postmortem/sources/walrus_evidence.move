/// Walrus Evidence module for Predict Postmortem League.
/// Anchors postmortem card evidence blobs on-chain via Walrus blob IDs.
#[allow(lint(public_entry))]
module predict_postmortem::walrus_evidence;

use sui::object::{Self, UID};
use sui::transfer;
use sui::tx_context::{Self, TxContext};
use std::string::{Self, String};
use std::option::{Self, Option};

/// A Walrus evidence record anchoring a blob to a postmortem
public struct WalrusEvidence has key, store {
    id: UID,
    /// The address that uploaded this evidence
    uploader: address,
    /// Walrus blob ID (the published blob address)
    blob_id: String,
    /// Optional postmortem identifier this evidence belongs to
    postmortem_ref: Option<String>,
    /// Timestamp of upload
    uploaded_at: u64,
    /// Content type (e.g., "postmortem_card", "season_summary")
    content_type: String,
    /// Blob size in bytes
    blob_size: u64,
}

/// Store of all Walrus evidence blobs for a user
public struct UserEvidenceStore has key, store {
    id: UID,
    owner: address,
    blob_ids: vector<String>,
    total_blobs: u64,
    total_size: u64,
}

// ── Public functions ──

/// Register a Walrus blob as evidence for a postmortem card
public entry fun register_evidence(
    blob_id: String,
    postmortem_ref: Option<String>,
    content_type: String,
    blob_size: u64,
    ctx: &mut TxContext,
) {
    let sender = tx_context::sender(ctx);
    let evidence = WalrusEvidence {
        id: object::new(ctx),
        uploader: sender,
        blob_id,
        postmortem_ref,
        uploaded_at: tx_context::epoch(ctx), // ponytail: epoch as timestamp proxy
        content_type,
        blob_size,
    };
    transfer::transfer(evidence, sender);
}

/// Initialize a user evidence store
public entry fun init_evidence_store(ctx: &mut TxContext) {
    let sender = tx_context::sender(ctx);
    transfer::transfer(
        UserEvidenceStore {
            id: object::new(ctx),
            owner: sender,
            blob_ids: vector[],
            total_blobs: 0,
            total_size: 0,
        },
        sender,
    );
}

/// Add a blob ID to the user's evidence store
public entry fun add_blob_to_store(
    store: &mut UserEvidenceStore,
    blob_id: String,
    blob_size: u64,
    _ctx: &TxContext,
) {
    store.blob_ids.push_back(blob_id);
    store.total_blobs = store.total_blobs + 1;
    store.total_size = store.total_size + blob_size;
}

/// Get total evidence size for a user
public fun total_evidence_size(store: &UserEvidenceStore): u64 {
    store.total_size
}

/// Count evidence blobs for a user
public fun evidence_count(store: &UserEvidenceStore): u64 {
    store.total_blobs
}

#[test]
fun test_register_evidence() {
    use sui::tx_context;

    let ctx = &mut tx_context::dummy();
    let blob_id = string::utf8(b"walrus_blob_abc123");
    let content_type = string::utf8(b"postmortem_card");

    register_evidence(
        blob_id,
        option::some(string::utf8(b"pm_001")),
        content_type,
        1024,
        ctx,
    );
    // Evidence created and transferred to sender
}
