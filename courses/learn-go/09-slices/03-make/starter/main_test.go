package main

import (
	"math"
	"testing"
)

func TestGetMessageCosts(t *testing.T) {
	tests := []struct {
		name     string
		messages []string
		want     []float64
	}{
		{
			name:     "multiple messages",
			messages: []string{"hello", "go slices", "!"},
			want:     []float64{0.05, 0.09, 0.01},
		},
		{
			name:     "empty message included",
			messages: []string{"", "test"},
			want:     []float64{0.0, 0.04},
		},
		{
			name:     "empty input slice",
			messages: []string{},
			want:     []float64{},
		},
	}

	for _, tc := range tests {
		t.Run(tc.name, func(t *testing.T) {
			got := getMessageCosts(tc.messages)
			if got == nil {
				t.Fatalf("got nil slice, want non-nil preallocated slice")
			}
			if len(got) != len(tc.want) {
				t.Fatalf("len(got) = %d, want %d", len(got), len(tc.want))
			}
			for i := range tc.want {
				if math.Abs(got[i]-tc.want[i]) > 1e-9 {
					t.Errorf("cost[%d] = %v, want %v", i, got[i], tc.want[i])
				}
			}
		})
	}
}
