package main

import "testing"

func TestGetReminders(t *testing.T) {
	tests := []struct {
		name        string
		first       string
		second      string
		third       string
		wantMsgs    [3]string
		wantLengths [3]int
	}{
		{
			name:        "standard reminders",
			first:       "Stretch",
			second:      "Drink water",
			third:       "Ship code",
			wantMsgs:    [3]string{"Stretch", "Drink water", "Ship code"},
			wantLengths: [3]int{7, 18, 27},
		},
		{
			name:        "short words",
			first:       "Go",
			second:      "is",
			third:       "fun",
			wantMsgs:    [3]string{"Go", "is", "fun"},
			wantLengths: [3]int{2, 4, 7},
		},
		{
			name:        "empty strings included",
			first:       "",
			second:      "ping",
			third:       "",
			wantMsgs:    [3]string{"", "ping", ""},
			wantLengths: [3]int{0, 4, 4},
		},
	}

	for _, tc := range tests {
		t.Run(tc.name, func(t *testing.T) {
			gotMsgs, gotLengths := getReminders(tc.first, tc.second, tc.third)
			if gotMsgs != tc.wantMsgs {
				t.Errorf("messages = %v, want %v", gotMsgs, tc.wantMsgs)
			}
			if gotLengths != tc.wantLengths {
				t.Errorf("lengths = %v, want %v", gotLengths, tc.wantLengths)
			}
		})
	}
}
