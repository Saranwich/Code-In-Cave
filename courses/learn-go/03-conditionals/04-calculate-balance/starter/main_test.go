package main

import (
	"math"
	"testing"
)

func TestPurchase(t *testing.T) {
	tests := []struct {
		balance     float64
		cost        float64
		wantBalance float64
		wantStatus  string
	}{
		{100.0, 25.5, 74.5, "approved"},
		{50.0, 50.0, 0.0, "approved"},
		{20.0, 35.0, 20.0, "insufficient funds"},
		{100.0, 0.0, 100.0, "invalid cost"},
		{100.0, -10.0, 100.0, "invalid cost"},
	}

	for _, tc := range tests {
		gotBal, gotStatus := purchase(tc.balance, tc.cost)
		if math.Abs(gotBal-tc.wantBalance) > 1e-9 || gotStatus != tc.wantStatus {
			t.Errorf("purchase(%v, %v): got (%v, %q), want (%v, %q)",
				tc.balance, tc.cost, gotBal, gotStatus, tc.wantBalance, tc.wantStatus)
		}
	}
}
