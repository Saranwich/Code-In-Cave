package main

import "testing"

func TestConcat(t *testing.T) {
	tests := []struct {
		s1   string
		s2   string
		want string
	}{
		{"Hello, ", "Go!", "Hello, Go!"},
		{"Go", "pher", "Gopher"},
		{"", "solo", "solo"},
	}

	for _, tc := range tests {
		got := concat(tc.s1, tc.s2)
		if got != tc.want {
			t.Errorf("concat(%q, %q): got %q, want %q", tc.s1, tc.s2, got, tc.want)
		}
	}
}
