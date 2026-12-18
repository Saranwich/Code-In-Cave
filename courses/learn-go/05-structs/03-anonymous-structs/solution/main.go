package main

func summarizeText(label, body string) struct {
	label  string
	length int
} {
	return struct {
		label  string
		length int
	}{
		label:  label,
		length: len(body),
	}
}
