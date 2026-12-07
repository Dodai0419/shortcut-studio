const MODEL_ID = "lassl-roberta-ko-small";
export const CORRECTION_POLICY_VERSION = "korean-correction-v2";

/** Language likelihood can withhold a learned suggestion. User decisions and text never depend on it. */
export function applyContextRanking(proposal, score) {
  if (!Number.isFinite(score?.margin) || !["pending", "applied"].includes(proposal.status)) return "unscored";
  const {margin} = score;
  if (proposal.status === "pending" && proposal.evidence?.source === "corpus-collocation" && margin < -.75) {
    proposal.evidence.languageModel = {id:MODEL_ID,margin:Number(margin.toFixed(3)),decision:"withheld"};
    return "withheld";
  }
  if (margin > .25) {
    proposal.evidence.languageModel = {id:MODEL_ID,margin:Number(margin.toFixed(3)),decision:"supports"};
    proposal.reason += " 한국어 문맥 모델도 이 표현을 더 자연스럽게 평가했어요.";
  }
  return "review";
}
