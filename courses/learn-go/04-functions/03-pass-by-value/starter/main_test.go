package main

import "testing"

func TestTotalSends(t *testing.T) {
	tests := []struct {
		sendsSoFar int
		sendsToAdd int
		want       int
	}{
		{430, 25, 455},
		{0, 10, 10},
		{120, 0, 120},
	}

	for _, tc := range tests {
		got := totalSends(tc.sendsSoFar, tc.sendsToAdd)
		if got != tc.want {
			t.Errorf("totalSends(%d, %d): got %d, want %d", tc.sendsSoFar, tc.sendsToAdd, got, tc.want)
		}
	}
}
