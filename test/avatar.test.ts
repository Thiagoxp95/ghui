import { describe, expect, test } from "bun:test"
import { avatarColor, avatarInitial } from "../src/ui/avatar.ts"

describe("avatarInitial", () => {
	test("uppercases the first character of the login", () => {
		expect(avatarInitial("thiagoxp95")).toBe("T")
	})

	test("strips a leading @", () => {
		expect(avatarInitial("@kit")).toBe("K")
	})

	test("falls back to ? for an empty login", () => {
		expect(avatarInitial("")).toBe("?")
		expect(avatarInitial("@")).toBe("?")
	})
})

describe("avatarColor", () => {
	test("is stable for a given login", () => {
		expect(avatarColor("thiago")).toBe(avatarColor("thiago"))
	})

	test("differs between distinct logins", () => {
		expect(avatarColor("thiago")).not.toBe(avatarColor("kit"))
	})

	test("returns an hsl() string", () => {
		expect(avatarColor("thiago")).toMatch(/^hsl\(\d+ \d+% \d+%\)$/)
	})
})
