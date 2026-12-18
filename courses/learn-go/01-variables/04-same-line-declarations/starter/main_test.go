package main

import (
	"math"
	"testing"
)

func TestOpenRateSummary(t *testing.T) {
	rate, msg := openRateSummary()

	if math.Abs(rate-0.23) > 1e-9 {
		t.Errorf("averageOpenRate: got %v, want 0.23", rate)
	}
	wantMsg := "is the average open rate of your messages"
	if msg != wantMsg {
		t.Errorf("displayMessage: got %q, want %q", msg, wantMsg)
	}
}
