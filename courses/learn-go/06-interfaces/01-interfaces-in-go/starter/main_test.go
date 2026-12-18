package main

import (
	"testing"
	"time"
)

func TestSendMessage(t *testing.T) {
	bday := time.Date(2025, 6, 15, 0, 0, 0, 0, time.UTC)

	tests := []struct {
		name     string
		msg      message
		wantText string
		wantCost int
	}{
		{
			name:     "birthday message",
			msg:      birthdayMessage{birthdayTime: bday, recipientName: "Kai"},
			wantText: "Hi Kai, it is your birthday on 2025-06-15T00:00:00Z",
			wantCost: 51 * 3,
		},
		{
			name:     "sending report",
			msg:      sendingReport{reportName: "Daily Summary", numberOfSends: 42},
			wantText: `Your "Daily Summary" report is ready. You've sent 42 messages.`,
			wantCost: 62 * 3,
		},
	}

	for _, tc := range tests {
		t.Run(tc.name, func(t *testing.T) {
			gotText, gotCost := sendMessage(tc.msg)
			if gotText != tc.wantText {
				t.Errorf("text: got %q, want %q", gotText, tc.wantText)
			}
			if gotCost != tc.wantCost {
				t.Errorf("cost: got %d, want %d", gotCost, tc.wantCost)
			}
		})
	}
}
