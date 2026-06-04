import { describe, expect, test } from "bun:test"
import { confidenceLevel, extractConfidenceScore, extractConfidenceScoreFromBodies, formatConfidenceScore } from "../src/confidence.ts"

describe("extractConfidenceScore", () => {
	test("parses a plain 'Confidence Score: N/M' line", () => {
		expect(extractConfidenceScore("Confidence Score: 4/5\nSafe to merge.")).toEqual({ score: 4, outOf: 5 })
	})

	test("parses the score even when wrapped in HTML", () => {
		expect(extractConfidenceScore("<h3>Confidence Score: 5/5</h3>")).toEqual({ score: 5, outOf: 5 })
	})

	test("is tolerant of spacing and missing colon", () => {
		expect(extractConfidenceScore("confidence score 3 / 5")).toEqual({ score: 3, outOf: 5 })
	})

	test("returns the most recent score when several are present", () => {
		expect(extractConfidenceScore("Confidence Score: 2/5 ... later ... Confidence Score: 5/5")).toEqual({ score: 5, outOf: 5 })
	})

	test("returns null when there is no score", () => {
		expect(extractConfidenceScore("Looks good to me")).toBeNull()
	})
})

describe("extractConfidenceScoreFromBodies", () => {
	test("scans multiple comment bodies and takes the latest", () => {
		const bodies = ["first pass: Confidence Score: 3/5", "no score here", "<h3>Confidence Score: 4/5</h3>"]
		expect(extractConfidenceScoreFromBodies(bodies)).toEqual({ score: 4, outOf: 5 })
	})

	test("returns null when no body carries a score", () => {
		expect(extractConfidenceScoreFromBodies(["hi", "thanks"])).toBeNull()
	})
})

describe("formatConfidenceScore", () => {
	test("renders the compact label", () => {
		expect(formatConfidenceScore({ score: 4, outOf: 5 })).toBe("4/5")
	})
})

describe("confidenceLevel", () => {
	test("full marks are good", () => {
		expect(confidenceLevel({ score: 5, outOf: 5 })).toBe("good")
	})

	test("a clear majority warns", () => {
		expect(confidenceLevel({ score: 4, outOf: 5 })).toBe("warn")
		expect(confidenceLevel({ score: 3, outOf: 5 })).toBe("warn")
	})

	test("low scores are bad", () => {
		expect(confidenceLevel({ score: 2, outOf: 5 })).toBe("bad")
		expect(confidenceLevel({ score: 0, outOf: 5 })).toBe("bad")
	})
})
