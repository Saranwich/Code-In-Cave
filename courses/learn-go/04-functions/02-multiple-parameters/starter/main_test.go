package main

import "testing"

func TestMonthlyBill(t *testing.T) {
	tests := []struct {
		costPerSend  int
		numLastMonth int
		numThisMonth int
		want         int
	}{
		{2, 100, 150, 500},
		{5, 0, 20, 100},
		{3, 40, 60, 300},
	}

	for _, tc := range tests {
		got := monthlyBill(tc.costPerSend, tc.numLastMonth, tc.numThisMonth)
		if got != tc.want {
			t.Errorf("monthlyBill(%d, %d, %d): got %d, want %d",
				tc.costPerSend, tc.numLastMonth, tc.numThisMonth, got, tc.want)
		}
	}
}
