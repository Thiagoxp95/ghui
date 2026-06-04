import { describe, expect, test } from "bun:test"
import { extractLinearTicketId } from "../src/linear.ts"

describe("extractLinearTicketId", () => {
	test("extracts the ticket from a conventional-commit PR title", () => {
		expect(extractLinearTicketId("chore(ENG-4444): this is a test PR")).toBe("ENG-4444")
	})

	test("extracts a bare ticket id anywhere in the title", () => {
		expect(extractLinearTicketId("Fix login bug ENG-12 for real")).toBe("ENG-12")
	})

	test("returns the first ticket when several are present", () => {
		expect(extractLinearTicketId("ABC-1 relates to XYZ-2")).toBe("ABC-1")
	})

	test("handles multi-letter team keys", () => {
		expect(extractLinearTicketId("feat(PLATFORM-9981): ship it")).toBe("PLATFORM-9981")
	})

	test("returns null when there is no ticket", () => {
		expect(extractLinearTicketId("chore: bump deps")).toBeNull()
	})

	test("ignores lowercase keys — Linear keys are uppercase", () => {
		expect(extractLinearTicketId("fix eng-4444 typo")).toBeNull()
	})
})
