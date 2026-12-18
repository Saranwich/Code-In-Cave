package main

import "testing"

func TestReverseGreeting(t *testing.T) {
	tests := []struct {
		in   string
		want string
	}{
		{"hello world", "dlrow olleh"},
		{"gopher", "rehpog"},
		{"Go!", "!oG"},
		{"", ""},
	}

	for _, tc := range tests {
		if got := reverseGreeting(tc.in); got != tc.want {
			t.Errorf("reverseGreeting(%q) = %q, want %q", tc.in, got, tc.want)
		}
	}
}
