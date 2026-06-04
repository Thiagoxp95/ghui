import { describe, expect, test } from "bun:test"
import { initialPullRequestView } from "../src/pullRequestViews.ts"

describe("initialPullRequestView", () => {
	test("defaults the global startup queue to the assigned view", () => {
		expect(initialPullRequestView()).toEqual({ _tag: "Queue", mode: "assigned", repository: null })
		expect(initialPullRequestView(null)).toEqual({ _tag: "Queue", mode: "assigned", repository: null })
	})

	test("opens a Repository view when scoped to a repository", () => {
		expect(initialPullRequestView("kitlangton/ghui")).toEqual({ _tag: "Repository", repository: "kitlangton/ghui" })
	})
})
