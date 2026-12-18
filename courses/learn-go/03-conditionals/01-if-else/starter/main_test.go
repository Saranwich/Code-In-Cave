package main

import "testing"

func TestCheckMessageLength(t *testing.T) {
	tests := []struct {
		msgLen int
		maxLen int
		want   string
	}{
		{0, 140, "empty"},
		{-5, 140, "empty"},
		{42, 140, "sent"},
		{140, 140, "sent"},
		{141, 140, "too long"},
	}

	for _, tc := range tests {
		got := checkMessageLength(tc.msgLen, tc.maxLen)
		if got != tc.want {
			t.Errorf("checkMessageLength(%d, %d): got %q, want %q", tc.msgLen, tc.maxLen, got, tc.want)
		}
	}
}
