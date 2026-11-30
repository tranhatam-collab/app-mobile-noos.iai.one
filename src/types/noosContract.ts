/**
 * NOOS runtime contracts used by the mobile client.
 * Aligns with Ask → Intent → Consent → Evidence wiring in `src/api/noosClient.ts`.
 */

export type ApprovalState =
  | "draft"
  | "pending_human"
  | "approved"
  | "rejected"
  | "rolled_back"
  | string;

export type ActorRef = {
  type: "operator" | "service" | "device" | string;
  id?: string;
};

export type RequestedAction = {
  type: string;
  text?: string;
  language?: string;
  meaningIdHint?: string;
  [key: string]: unknown;
};

export type DeliveryWindow = {
  earliest: string;
  latest: string;
};

export type CommandIntent = {
  id: string;
  actor: ActorRef;
  targetTwinId: string;
  workflowRef: string;
  requestedAction: RequestedAction;
  approvalState: ApprovalState;
  rollbackRef: string;
};

export type DelayTolerantIntent = CommandIntent & {
  bundleId: string;
  expectedDeliveryWindow: DeliveryWindow;
  priorityOnReconnect: "low" | "normal" | "high" | string;
  rollbackOnTimeout: boolean;
  custodyChain: string[];
};

export type Intent = CommandIntent | DelayTolerantIntent;

export type EvidenceRecord = {
  id: string;
  claim: string;
  custodyChain: string[];
  confidence: number;
  verificationStatus: string;
};

export type ConsentChain = {
  scope: string;
  humanRequired: boolean;
  rightToDisconnect: boolean;
  bciVetoRequired: boolean;
};

export type PolicyEnvelope = {
  id: string;
  policyId?: string;
  status?: string;
  [key: string]: unknown;
};

export type SubmitAskResult = {
  intent: Intent;
  evidenceRecord: EvidenceRecord;
  consentChain: ConsentChain;
};
