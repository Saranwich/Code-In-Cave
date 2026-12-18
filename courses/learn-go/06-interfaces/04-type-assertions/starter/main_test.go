package main

import (
	"math"
	"testing"
)

func TestGetExpenseReportAssertions(t *testing.T) {
	tests := []struct {
		name     string
		exp      expense
		wantDest string
		wantCost float64
	}{
		{
			name:     "subscribed email",
			exp:      email{isSubscribed: true, body: "hello world", toAddress: "dev@example.com"},
			wantDest: "dev@example.com",
			wantCost: 0.11,
		},
		{
			name:     "unsubscribed email",
			exp:      email{isSubscribed: false, body: "welcome!", toAddress: "new@example.com"},
			wantDest: "new@example.com",
			wantCost: 0.40,
		},
		{
			name:     "subscribed sms",
			exp:      sms{isSubscribed: true, body: "code 9182", toPhoneNumber: "+15550100"},
			wantDest: "+15550100",
			wantCost: 0.27,
		},
		{
			name:     "unsubscribed sms",
			exp:      sms{isSubscribed: false, body: "alert", toPhoneNumber: "+15550199"},
			wantDest: "+15550199",
			wantCost: 0.50,
		},
		{
			name:     "invalid expense",
			exp:      invalid{},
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
