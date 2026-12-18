package main

import (
	"math"
	"testing"
)

func TestBulkSend(t *testing.T) {
	tests := []struct {
		name string
		n    int
		want float64
	}{
		{name: "zero messages", n: 0, want: 0.0},
		{name: "one message", n: 1, want: 1.0},
		{name: "three messages", n: 3, want: 3.03},
		{name: "ten messages", n: 10, want: 10.45},
		{name: "twenty messages", n: 20, want: 21.90},
	}

	for _, tc := range tests {
		t.Run(tc.name, func(t *testing.T) {
			got := bulkSend(tc.n)
			if math.Abs(got-tc.want) > 1e-9 {
				t.Errorf("bulkSend(%d): got %.4f, want %.4f", tc.n, got, tc.want)
			}
		})
	}
}
