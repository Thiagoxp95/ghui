import { confidenceLevel, type ConfidenceScore } from "../confidence.js"
import { colors } from "./colors.js"

// Map a confidence score onto a theme colour. Resolved at call time because
// `colors` is mutated in place on theme switches.
export const confidenceColor = (confidence: ConfidenceScore): string => {
	switch (confidenceLevel(confidence)) {
		case "good":
			return colors.status.passing
		case "warn":
			return colors.status.pending
		case "bad":
			return colors.status.failing
	}
}
