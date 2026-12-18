package main

import "testing"

func TestPlanPrice(t *testing.T) {
	tests := []struct {
		plan string
		want int
	}{
		{"basic", 10},
		{"pro", 30},
		{"enterprise", 100},
		{"free", 0},
		{"", 0},
	}

	for _, tc := range tests {
		got := planPrice(tc.plan)
		if got != tc.want {
			t.Errorf("planPrice(%q): got %d, want %d", tc.plan, got, tc.want)
		}
	}
}
