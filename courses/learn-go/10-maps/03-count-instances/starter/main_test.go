package main

import (
	"reflect"
	"testing"
)

func TestUpdateCounts(t *testing.T) {
	tests := []struct {
		name      string
		messaged  []string
		valid     map[string]int
		wantValid map[string]int
	}{
		{
			name:     "counts only existing keys",
			messaged: []string{"ana", "ben", "ana", "stranger", "ana"},
			valid: map[string]int{
				"ana": 0,
				"ben": 0,
				"cal": 0,
			},
			wantValid: map[string]int{
				"ana": 3,
				"ben": 1,
				"cal": 0,
			},
		},
		{
			name:     "adds to pre-existing counts",
			messaged: []string{"ben", "unknown", "ben"},
			valid: map[string]int{
				"ben": 4,
			},
			wantValid: map[string]int{
				"ben": 6,
			},
		},
		{
			name:     "empty message list leaves map unchanged",
			messaged: []string{},
			valid: map[string]int{
				"ana": 2,
			},
			wantValid: map[string]int{
				"ana": 2,
			},
		},
	}

	for _, tc := range tests {
		t.Run(tc.name, func(t *testing.T) {
			updateCounts(tc.messaged, tc.valid)
			if !reflect.DeepEqual(tc.valid, tc.wantValid) {
				t.Errorf("got %v, want %v", tc.valid, tc.wantValid)
			}
		})
	}
}
