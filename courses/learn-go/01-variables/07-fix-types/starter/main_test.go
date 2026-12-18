package main

import (
	"math"
	"testing"
)

func TestTotalCost(t *testing.T) {
	tests := []struct {
		messages       int
		costPerMessage float64
		want           float64
	}{
		{10, 0.05, 0.5},
		{100, 0.025, 2.5},
		{7, 0.15, 1.05},
		{0, 0.5, 0.0},
	}

	for _, tc := range tests {
		got := totalCost(tc.messages, tc.costPerMessage)
		if math.Abs(got-tc.want) > 1e-9 {
			t.Errorf("totalCost(%d, %v): got %v, want %v", tc.messages, tc.costPerMessage, got, tc.want)
		}
	}
}
