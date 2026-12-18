package main

import "testing"

func TestGetMaxMessagesToSend(t *testing.T) {
	tests := []struct {
		name           string
		costMultiplier float64
		maxCost        int
		want           int
	}{
		{name: "zero budget", costMultiplier: 2.0, maxCost: 0, want: 0},
		{name: "single penny", costMultiplier: 2.0, maxCost: 1, want: 1},
		{name: "exact geometric sum", costMultiplier: 2.0, maxCost: 7, want: 3},
		{name: "multiplier 1.5 with budget 10", costMultiplier: 1.5, maxCost: 10, want: 4},
		{name: "multiplier 1.1 with budget 5", costMultiplier: 1.1, maxCost: 5, want: 4},
	}

	for _, tc := range tests {
		t.Run(tc.name, func(t *testing.T) {
			if got := getMaxMessagesToSend(tc.costMultiplier, tc.maxCost); got != tc.want {
				t.Errorf("getMaxMessagesToSend(%v, %d): got %d, want %d",
					tc.costMultiplier, tc.maxCost, got, tc.want)
			}
		})
	}
}
