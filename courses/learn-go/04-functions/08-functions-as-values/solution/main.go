package main

func reformat(msg string, formatter func(string) string) string {
	formatted := formatter(formatter(formatter(msg)))
	return "TEXTIO: " + formatted
}
