package main

import (
	"reflect"
	"testing"
)

func TestProcessRecord(t *testing.T) {
	tests := []struct {
		name       string
		valid      bool
		wantResult string
		wantEvents []string
	}{
		{
			name:       "valid record",
			valid:      true,
			wantResult: "ok",
			wantEvents: []string{"opened", "processed", "closed"},
		},
		{
			name:       "invalid record still closes",
			valid:      false,
			wantResult: "error",
			wantEvents: []string{"opened", "closed"},
		},
	}

	for _, tc := range tests {
		t.Run(tc.name, func(t *testing.T) {
			var events []string
			log := func(entry string) {
				events = append(events, entry)
			}

			got := processRecord(tc.valid, log)
			if got != tc.wantResult {
				t.Errorf("processRecord(%v): got %q, want %q", tc.valid, got, tc.wantResult)
			}
			if !reflect.DeepEqual(events, tc.wantEvents) {
				t.Errorf("processRecord(%v) events: got %v, want %v", tc.valid, events, tc.wantEvents)
			}
		})
	}
}
