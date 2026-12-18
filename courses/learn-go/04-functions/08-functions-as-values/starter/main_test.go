package main

import "testing"

func TestReformat(t *testing.T) {
	addPeriod := func(s string) string { return s + "." }
	wrapParens := func(s string) string { return "(" + s + ")" }

	tests := []struct {
		name      string
		msg       string
		formatter func(string) string
		want      string
	}{
		{"add periods", "hello", addPeriod, "TEXTIO: hello..."},
		{"wrap parens", "alert", wrapParens, "TEXTIO: (((alert)))"},
		{"empty msg", "", addPeriod, "TEXTIO: ..."},
	}

	for _, tc := range tests {
		t.Run(tc.name, func(t *testing.T) {
			got := reformat(tc.msg, tc.formatter)
			if got != tc.want {
				t.Errorf("reformat(%q, fn): got %q, want %q", tc.msg, got, tc.want)
			}
		})
	}
}
