package main

import (
	"math"
	"testing"
)

func TestGetExpenseReportTypeSwitch(t *testing.T) {
	tests := []struct {
		name     string
		exp      expense
		wantDest string
		wantCost float64
	}{
		{
			name:     "subscribed email",
			exp:      email{isSubscribed: true, body: "weekly digest", toAddress: "ops@example.com"},
			wantDest: "ops@example.com",
			wantCost: 0.13,
		},
		{
			name:     "unsubscribed sms",
			exp:      sms{isSubscribed: false, body: "reminder", toPhoneNumber: "+15559001"},
			wantDest: "+15559001",
			wantCost: 0.80,
		},
		{
			name:     "invalid expense",
			exp:      invalid{},
			wantDest: "",
			wantCost: 0.0,
		},
		{
			name:     "nil interface",
			exp:      nil,
			wantDest: "",
			wantCost: 0.0,
		},
	}

	for _, tc := range tests {
		t.Run(tc.name, func(t *testing.T) {
			gotDest, gotCost := getExpenseReport(tc.exp)
			if gotDest != tc.wantDest {
				t.Errorf("destination: got %q, want %q", gotDest, tc.wantDest)
			}
			if math.Abs(gotCost-tc.wantCost) > 1e-9 {
				t.Errorf("cost: got %.4f, want %.4f", gotCost, tc.wantCost)
			}
		})
	}
}
