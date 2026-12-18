package main

import "testing"

func TestValidateEmail(t *testing.T) {
	tests := []struct {
		email  string
		maxLen int
		want   string
	}{
		{"", 20, "invalid: empty"},
		{"ada@example.com", 20, "valid"},
		{"exact@ten.", 10, "valid"},
		{"very-long-address@example.com", 20, "invalid: too long"},
	}

	for _, tc := range tests {
		got := validateEmail(tc.email, tc.maxLen)
		if got != tc.want {
			t.Errorf("validateEmail(%q, %d): got %q, want %q", tc.email, tc.maxLen, got, tc.want)
		}
	}
}
