package main

import (
	"math"
	"testing"
)

func TestGetDayCosts(t *testing.T) {
	ledger := []cost{
		{day: 1, value: 1.50},
		{day: 2, value: 4.00},
		{day: 1, value: 2.25},
		{day: 5, value: 0.75},
		{day: 1, value: 3.10},
	}

	tests := []struct {
		name  string
		costs []cost
		day   int
		want  []float64
	}{
		{
			name:  "multiple entries on day 1",
			costs: ledger,
			day:   1,
			want:  []float64{1.50, 2.25, 3.10},
		},
		{
			name:  "single entry on day 2",
			costs: ledger,
			day:   2,
			want:  []float64{4.00},
		},
		{
			name:  "no entries on day 4",
			costs: ledger,
			day:   4,
			want:  []float64{},
		},
		{
			name:  "empty ledger",
			costs: nil,
			day:   1,
			want:  []float64{},
		},
	}

	for _, tc := range tests {
		t.Run(tc.name, func(t *testing.T) {
			got := getDayCosts(tc.costs, tc.day)
			if len(got) != len(tc.want) {
				t.Fatalf("len(got) = %d (%v), want %d (%v)", len(got), got, len(tc.want), tc.want)
			}
			for i := range tc.want {
				if math.Abs(got[i]-tc.want[i]) > 1e-9 {
					t.Errorf("got[%d] = %v, want %v", i, got[i], tc.want[i])
				}
			}
		})
	}
}
