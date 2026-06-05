// Terminals can't render real avatar images, so an assignee "avatar" is the
// person's initial in a stable per-login colour. Hashing the login keeps each
// person's hue consistent across rows.
const hashHue = (login: string): number => {
	let hash = 0
	for (const char of login) hash = (hash * 31 + char.charCodeAt(0)) >>> 0
	return hash % 360
}

export const avatarColor = (login: string): string => `hsl(${hashHue(login)} 60% 60%)`

export const avatarInitial = (login: string): string => {
	const cleaned = login.replace(/^@+/, "").trim()
	return cleaned.length > 0 ? cleaned[0]!.toUpperCase() : "?"
}
