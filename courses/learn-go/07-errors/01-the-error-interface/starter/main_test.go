package main

import "testing"

func TestSendSMSToCouple(t *testing.T) {
	tests := []struct {
		name        string
		customerMsg string
		spouseMsg   string
		wantCost    int
		wantErr     bool
	}{
		{
			name:        "both messages valid",
			customerMsg: "Thanks for coming in!",
			spouseMsg:   "We have your receipt.",
			wantCost:    84,
			wantErr:     false,
		},
		{
			name:        "customer message too long",
			customerMsg: "This customer message exceeds twenty-five characters easily",
			spouseMsg:   "Short note",
			wantCost:    0,
			wantErr:     true,
		},
		{
			name:        "spouse message too long",
			customerMsg: "Short note",
			spouseMsg:   "This spouse message is definitely over the character limit",
			wantCost:    0,
			wantErr:     true,
		},
		{
			name:        "exact 25-character boundary",
			customerMsg: "1234567890123456789012345",
			spouseMsg:   "ok",
			wantCost:    54,
			wantErr:     false,
		},
	}

	for _, tc := range tests {
		t.Run(tc.name, func(t *testing.T) {
			gotCost, err := sendSMSToCouple(tc.customerMsg, tc.spouseMsg)
			if tc.wantErr {
				if err == nil {
					t.Errorf("expected an error, got nil (cost=%d)", gotCost)
				}
				if gotCost != 0 {
					t.Errorf("cost on error: got %d, want 0", gotCost)
				}
				return
			}
			if err != nil {
				t.Errorf("unexpected error: %v", err)
			}
			if gotCost != tc.wantCost {
				t.Errorf("cost: got %d, want %d", gotCost, tc.wantCost)
			}
		})
	}
}
