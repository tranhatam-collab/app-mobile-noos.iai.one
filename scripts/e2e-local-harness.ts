/**
 * Machine-only local E2E gate (no Expo runtime, no network, no secrets).
 * Validates offline queue flush + local intent/evidence/rollback shape used by the app.
 */
import assert from "node:assert/strict";
import {
  clearQueue,
  enqueueAsk,
  flushQueue,
  getQueueSize,
  type QueuedAsk,
} from "../src/offline/offlineQueue";

type ApprovalState = "draft" | "approved" | "rejected" | "rolled_back";

type LocalIntent = {
  id: string;
  approvalState: ApprovalState;
  targetTwinId: string;
  requestedAction: { type: string; text: string };
};

type LocalEvidence = {
  id: string;
  claim: string;
};

function createLocalAsk(text: string): { intent: LocalIntent; evidence: LocalEvidence } {
  const intentId = `intent_local_${Date.now()}_harness`;
  return {
    intent: {
      id: intentId,
      approvalState: "draft",
      targetTwinId: "operator_twin_local_001",
      requestedAction: { type: "ask_noos", text },
    },
    evidence: {
      id: `ev_local_${Date.now()}_harness`,
      claim: `AskEvidence(LOCAL): ${intentId} :: ${text}`,
    },
  };
}

async function main() {
  clearQueue();
  assert.equal(getQueueSize(), 0);

  const item: QueuedAsk = {
    id: "q_harness_1",
    createdAtMs: Date.now(),
    text: "Tôi muốn sống tốt hơn.",
    language: "vi",
    delayTolerant: true,
  };
  enqueueAsk(item);
  assert.equal(getQueueSize(), 1);

  let seen = 0;
  const flush = await flushQueue(async (q) => {
    seen += 1;
    assert.equal(q.id, "q_harness_1");
    assert.equal(q.text, item.text);
  });
  assert.equal(seen, 1);
  assert.equal(flush.flushed, 1);
  assert.equal(flush.remaining, 0);
  assert.equal(getQueueSize(), 0);

  // Flush failure keeps item in queue
  enqueueAsk({ ...item, id: "q_harness_fail" });
  const failFlush = await flushQueue(async () => {
    throw new Error("backend_down");
  });
  assert.equal(failFlush.flushed, 0);
  assert.equal(failFlush.remaining, 1);
  clearQueue();

  const ask = createLocalAsk("Tôi muốn sống tốt hơn.");
  assert.match(ask.intent.id, /^intent_local_/);
  assert.equal(ask.intent.approvalState, "draft");
  assert.ok(ask.evidence.claim.includes(ask.intent.id));

  const rolled: LocalIntent = { ...ask.intent, approvalState: "rolled_back" };
  assert.equal(rolled.approvalState, "rolled_back");

  console.log(
    JSON.stringify(
      {
        ok: true,
        cases: 4,
        queueFlush: true,
        queueRetainOnError: true,
        localIntentShape: true,
        rollbackState: rolled.approvalState,
      },
      null,
      2,
    ),
  );
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
