// Greptile posts a "Confidence Score: N/M" line in its PR review comment (often
// wrapped in <h3>…</h3>). We surface that score in the list and detail panes, so
// this module owns the single place that recognises and parses it.

export interface ConfidenceScore {
	readonly score: number
	readonly outOf: number
}

// Tolerant of optional colon, surrounding HTML, and spaces around the slash.
const CONFIDENCE_PATTERN = /confidence\s+score:?\s*(\d+)\s*\/\s*(\d+)/gi

// Returns the LAST score found in the text. Re-reviews append a fresh comment,
// so the most recent score wins when several are present. Null when absent.
export const extractConfidenceScore = (text: string): ConfidenceScore | null => {
	const regex = new RegExp(CONFIDENCE_PATTERN)
	let last: ConfidenceScore | null = null
	let match: RegExpExecArray | null
	while ((match = regex.exec(text)) !== null) {
		const score = Number(match[1])
		const outOf = Number(match[2])
		if (Number.isFinite(score) && Number.isFinite(outOf) && outOf > 0) last = { score, outOf }
	}
	return last
}

// Convenience for the GraphQL normalizer: scan a set of comment bodies (in
// chronological order) and return the most recent score.
export const extractConfidenceScoreFromBodies = (bodies: readonly string[]): ConfidenceScore | null => extractConfidenceScore(bodies.join("\n"))

// "5/5" — the compact label shown in the UI.
export const formatConfidenceScore = (confidence: ConfidenceScore): string => `${confidence.score}/${confidence.outOf}`

// Quality buckets drive colour: full marks = good, a clear majority = caution,
// anything lower = bad. Callers map the bucket onto their theme colours.
export type ConfidenceLevel = "good" | "warn" | "bad"

export const confidenceLevel = ({ score, outOf }: ConfidenceScore): ConfidenceLevel => {
	if (outOf <= 0) return "bad"
	if (score >= outOf) return "good"
	return score / outOf >= 0.6 ? "warn" : "bad"
}
