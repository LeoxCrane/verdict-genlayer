export interface VerdictClientOptions {
  contractAddress: string;
  privateKey?: string;
  provider?: object;
  address?: string;
  chain?: object;
}
export interface TxResult { hash: string | null; status: number | null; alreadyJudged?: boolean; fetchFailed?: boolean; case?: CaseRecord }
export interface CaseRecord {
  id: number; client: string; freelancer: string; title: string; rubric: string;
  amount_wei: string; status: string; evidence_url: string; evidence_text: string;
  evidence_hash: string; fetched_page_hash?: string; submissions: number;
  verdict: string; final_verdict: string; score: number; reasons: string[];
  cited_precedent_ids: number[]; precedent_note: string;
  precedent_weight: number; precedent_eligible: boolean;
  appeal_used: boolean; appeal_deadline: number; appeal_window_seconds: number;
  delivery_window_seconds: number; deadline: number; hard_deadline: number;
  settled: boolean; created_at: number; finalized_at: number;
  evidence_history: Array<{ kind: string; url: string; text: string; hash: string; at: number }>;
  [key: string]: unknown;
}
export interface PrecedentRecord {
  case_id: number; title: string; rubric: string; final_verdict: string;
  score: number; reasons: string[]; cited_precedent_ids: number[];
  precedent_note: string; precedent_weight: number; amount_wei: string;
  client: string; freelancer: string; finalized_at: number;
}
export interface Reputation {
  address: string; accepted: number; rejected: number; paid_out: number;
  refunded: number; cancelled: number; timed_out: number;
  weighted_accepted_milli: number; weighted_rejected_milli: number;
  weighted_paid_out_milli: number; weighted_refunded_milli: number;
  weighted_cancelled_milli: number; weighted_timed_out_milli: number;
}
export interface Stats {
  cases: number; precedents: number; total_locked_wei: string;
  total_paid_out_wei: string; min_escrow_wei: string;
  min_precedent_escrow_wei: string; max_submissions: number; max_fetch_failures: number;
}
export declare class VerdictClient {
  constructor(opts: VerdictClientOptions);
  static ephemeral(contractAddress: string): VerdictClient;
  signerAddress: string;
  fundStudio(amountWei?: bigint): Promise<unknown>;
  hire(opts: { freelancer: string; title: string; rubric: string; escrowWei: bigint;
    appealWindowSeconds?: number; deliveryWindowSeconds?: number }):
    Promise<{ caseId: number; hash: string }>;
  accept(caseId: number): Promise<TxResult>;
  deliver(caseId: number, evidence?: { url?: string; text?: string }): Promise<TxResult>;
  judge(caseId: number, opts?: { retries?: number }): Promise<TxResult>;
  appeal(caseId: number, opts: { url?: string; text?: string; grounds: string }): Promise<TxResult>;
  settle(caseId: number): Promise<TxResult>;
  consentSettle(caseId: number): Promise<TxResult>;
  cancel(caseId: number): Promise<TxResult>;
  claimTimeout(caseId: number): Promise<TxResult>;
  stats(): Promise<Stats>; getCase(caseId: number): Promise<CaseRecord>;
  /** Oldest-first (offset 0 = case 1). */
  casesPage(offset?: number, limit?: number): Promise<CaseRecord[]>;
  /** Newest-first (offset 0 = latest precedent). */
  precedentsPage(offset?: number, limit?: number): Promise<PrecedentRecord[]>;
  searchPrecedents(keyword: string, offset?: number, limit?: number): Promise<PrecedentRecord[]>;
  reputation(address: string): Promise<Reputation>;
  waitForStatus(caseId: number, statuses: string[],
    opts?: { tries?: number; intervalMs?: number }): Promise<CaseRecord>;
}
export default VerdictClient;
export declare function cleanText(text: string, limit: number): string;
