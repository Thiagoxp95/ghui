import { describe, expect, test } from "bun:test"
import type { PullRequestComment, PullRequestItem } from "../src/domain.ts"
import { bodyPreview, getDetailHeaderHeight, getDetailJunctionRows, getScrollableDetailBodyHeight, truncateConversationPath } from "../src/ui/DetailsPane.tsx"

const pullRequest = (body: string, confidence: PullRequestItem["confidence"] = null): PullRequestItem => ({
	repository: "owner/repo",
	author: "kitlangton",
	headRefOid: "abc123",
	headRefName: "feature/title",
	baseRefName: "main",
	defaultBranchName: "main",
	number: 1,
	title: "Title",
	body,
	assignees: [],
	labels: [],
	additions: 1,
	deletions: 1,
	changedFiles: 1,
	state: "open",
	reviewStatus: "none",
	checkStatus: "none",
	checkSummary: null,
	checks: [],
	confidence,
	autoMergeEnabled: false,
	detailLoaded: true,
	createdAt: new Date("2026-01-01T00:00:00Z"),
	updatedAt: new Date("2026-01-01T00:00:00Z"),
	closedAt: null,
	url: "https://github.com/owner/repo/pull/1",
})

describe("truncateConversationPath", () => {
	test("preserves package and repository segments plus the filename", () => {
		expect(truncateConversationPath("packages/opencode/src/project/bootstrap-service.ts", 45)).toBe("packages/opencode/…/bootstrap-service.ts")
	})

	test("keeps useful trailing directories when they fit", () => {
		expect(truncateConversationPath("packages/opencode/src/project/bootstrap-service.ts", 48)).toBe("packages/opencode/…/project/bootstrap-service.ts")
	})

	test("keeps narrow paths inside the target width", () => {
		const truncated = truncateConversationPath("very-long-top-level-directory/src/file.ts", 12)
		expect(truncated).toHaveLength(12)
		expect(truncated).toBe("…src/file.ts")
	})
})

describe("bodyPreview markdown tables", () => {
	const lineText = (line: ReturnType<typeof bodyPreview>[number]) => line.segments.map((segment) => segment.text).join("")

	test("renders pipe tables without raw markdown separator rows", () => {
		const rows = bodyPreview("| Consumer | Sketch accommodation |\n|---|---|\n| `Session.Service.get` | **typed errors** |", 80, 10)
		const text = rows.map(lineText)

		expect(text[0]).toContain("Consumer")
		expect(text[0]).toContain("Sketch accommodation")
		expect(text[1]).toContain("─┼─")
		expect(text).not.toContain("|---|---|")
		expect(text.join("\n")).toContain("Session.Service.get")
		expect(text.join("\n")).not.toContain("`Session.Service.get`")
		expect(text.join("\n")).not.toContain("**typed errors**")
	})

	test("only parses tables with a separator row", () => {
		const rows = bodyPreview("A | B\nnot a table", 40, 10)
		expect(rows.map(lineText)).toEqual(["A | B", "not a table"])
	})

	test("can truncate table cells instead of wrapping them", () => {
		const rows = bodyPreview("| MCP Server Type | Instances | Process |\n|---|---|---|\n| zai-mcp-server node.exe (via npx) | 10x | cmd.exe -> node.exe |", 42, 10, {
			tableMode: "truncate",
		})
		const text = rows.map(lineText)

		expect(text.slice(0, 3)).toHaveLength(3)
		expect(text[0]).toContain("MCP Server …")
		expect(text[2]).toContain("zai-mcp-ser…")
		expect(text.join("\n")).not.toContain("node.exe (via npx)\n")
	})
})

describe("bodyPreview embedded HTML", () => {
	const lineText = (line: ReturnType<typeof bodyPreview>[number]) => line.segments.map((segment) => segment.text).join("")
	const render = (body: string, width = 80, limit = 40) => bodyPreview(body, width, limit).map(lineText).join("\n")

	test("renders <h3> headings as text without raw tags", () => {
		const text = render("<h3>Confidence Score: 4/5</h3>\nSafe to merge.")
		expect(text).toContain("Confidence Score: 4/5")
		expect(text).toContain("Safe to merge.")
		expect(text).not.toContain("<h3>")
		expect(text).not.toContain("</h3>")
	})

	test("hides single-line HTML comments", () => {
		const text = render("<!-- greptile_comment -->\nReal content")
		expect(text).toContain("Real content")
		expect(text).not.toContain("greptile_comment")
		expect(text).not.toContain("<!--")
	})

	test("hides multi-line HTML comments", () => {
		const text = render("intro\n<!-- start\nhidden middle\nend -->\noutro")
		expect(text).toContain("intro")
		expect(text).toContain("outro")
		expect(text).not.toContain("hidden middle")
		expect(text).not.toContain("<!--")
		expect(text).not.toContain("-->")
	})

	test("renders <details>/<summary> as a heading without raw tags", () => {
		const text = render("<details><summary>Prompt To Fix All With AI</summary>\nFix the following.\n</details>")
		expect(text).toContain("Prompt To Fix All With AI")
		expect(text).toContain("Fix the following.")
		expect(text).not.toContain("<details>")
		expect(text).not.toContain("<summary>")
		expect(text).not.toContain("</details>")
	})

	test("preserves HTML inside fenced code blocks", () => {
		const text = render("```html\n<h3>kept verbatim</h3>\n```")
		expect(text).toContain("<h3>kept verbatim</h3>")
	})

	test("unwraps inline <b> and <code> into rendered text", () => {
		const text = render("Use <b>bold</b> and <code>ghui</code> here.")
		expect(text).toContain("bold")
		expect(text).toContain("ghui")
		expect(text).not.toContain("<b>")
		expect(text).not.toContain("<code>")
	})

	test("leaves unknown angle-bracket prose untouched", () => {
		const text = render("The condition a < b and c > d still holds.")
		expect(text).toContain("a < b and c > d")
	})
})

const comments: readonly PullRequestComment[] = [
	{
		_tag: "comment",
		id: "comment-1",
		author: "kitlangton",
		body: "hello",
		createdAt: new Date("2026-01-01T01:00:00Z"),
		url: null,
	},
]

describe("detail pane junction rows", () => {
	test("keeps comments in the metadata row without adding dividers", () => {
		const pr = pullRequest("Line A\nLine B\nLine C")
		const headerDividerRow = 3

		expect(getDetailJunctionRows({ pullRequest: pr, paneWidth: 60, comments, commentsStatus: "ready" })).toEqual([headerDividerRow])
	})

	test("does not reserve comments space while loading or empty", () => {
		const pr = pullRequest("Line A\nLine B")
		const baseJunctionRows = getDetailJunctionRows({ pullRequest: pr, paneWidth: 60 })
		const baseBodyHeight = getScrollableDetailBodyHeight(pr, 58)

		expect(getDetailJunctionRows({ pullRequest: pr, paneWidth: 60, comments: [], commentsStatus: "loading" })).toEqual(baseJunctionRows)
		expect(getDetailJunctionRows({ pullRequest: pr, paneWidth: 60, comments: [], commentsStatus: "ready" })).toEqual(baseJunctionRows)
		expect(getScrollableDetailBodyHeight(pr, 58)).toBe(baseBodyHeight)
	})

	test("comment metadata does not grow header or body height", () => {
		const pr = pullRequest("Line A\nLine B")
		const baseHeaderHeight = getDetailHeaderHeight(pr, 60, true)
		const baseBodyHeight = getScrollableDetailBodyHeight(pr, 58)

		expect(getDetailHeaderHeight(pr, 60, true, comments, "ready")).toBe(baseHeaderHeight)
		expect(getScrollableDetailBodyHeight(pr, 58)).toBe(baseBodyHeight)
	})
})

describe("confidence banner in the detail header", () => {
	test("adds one row to the header height when a score is present", () => {
		const base = getDetailHeaderHeight(pullRequest("body"), 60, true)
		const withScore = getDetailHeaderHeight(pullRequest("body", { score: 4, outOf: 5 }), 60, true)
		expect(withScore).toBe(base + 1)
	})

	test("does not change the header height when checks are hidden", () => {
		const base = getDetailHeaderHeight(pullRequest("body"), 60, false)
		const withScore = getDetailHeaderHeight(pullRequest("body", { score: 4, outOf: 5 }), 60, false)
		expect(withScore).toBe(base)
	})

	test("keeps the header divider and pushes the bottom divider down one row", () => {
		const [headerDivider, bottomDivider] = getDetailJunctionRows({ pullRequest: pullRequest("body", { score: 5, outOf: 5 }), paneWidth: 60, showChecks: true })
		const [headerDividerBase, bottomDividerBase] = getDetailJunctionRows({ pullRequest: pullRequest("body"), paneWidth: 60, showChecks: true })
		expect(headerDivider).toBe(headerDividerBase)
		expect(bottomDivider).toBe(bottomDividerBase! + 1)
	})
})
