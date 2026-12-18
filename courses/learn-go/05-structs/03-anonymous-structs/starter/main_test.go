package main

import "testing"

func TestSummarizeText(t *testing.T) {
	tests := []struct {
		name       string
		label      string
		body       string
		wantLabel  string
		wantLength int
	}{
		{name: "short greeting", label: "greeting", body: "hello", wantLabel: "greeting", wantLength: 5},
		{name: "empty body", label: "empty", body: "", wantLabel: "empty", wantLength: 0},
		{name: "system alert", label: "alert", body: "disk almost full", wantLabel: "alert", wantLength: 16},
	}

	for _, tc := range tests {
		t.Run(tc.name, func(t *testing.T) {
			got := summarizeText(tc.label, tc.body)
			if got.label != tc.wantLabel {
				t.Errorf("label: got %q, want %q", got.label, tc.wantLabel)
			}
			if got.length != tc.wantLength {
				t.Errorf("length: got %d, want %d", got.length, tc.wantLength)
			}
		})
	}
}
