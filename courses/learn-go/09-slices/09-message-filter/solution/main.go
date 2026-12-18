package main

type message struct {
	kind string
	body string
}

func filterByType(messages []message, kind string) []message {
	var filtered []message
	for _, m := range messages {
		if m.kind == kind {
			filtered = append(filtered, m)
		}
	}
	return filtered
}
