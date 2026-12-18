package main

import "testing"

func TestCountBytesAndRunes(t *testing.T) {
	tests := []struct {
		input     string
		wantBytes int
		wantRunes int
	}{
		{"hello", 5, 5},
		{"café", 5, 4},
		{"Go 🚀", 7, 4},
		{"สวัสดี", 18, 6},
		{"", 0, 0},
	}

	for _, tc := range tests {
		gotBytes, gotRunes := countBytesAndRunes(tc.input)
		if gotBytes != tc.wantBytes || gotRunes != tc.wantRunes {
			t.Errorf("countBytesAndRunes(%q): got (%d, %d), want (%d, %d)",
				tc.input, gotBytes, gotRunes, tc.wantBytes, tc.wantRunes)
		}
	}
}
