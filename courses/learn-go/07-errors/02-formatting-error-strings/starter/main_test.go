package main

import "testing"

func TestFormatSMSError(t *testing.T) {
	tests := []struct {
		name      string
		cost      float64
		recipient string
		want      string
	}{
		{
			name:      "standard phone number",
			cost:      1.4,
			recipient: "+1 (801) 555 7456",
			want:      "SMS that costs $1.40 to be sent to '+1 (801) 555 7456' can not be sent",
		},
		{
			name:      "rounded cents",
			cost:      2.105,
			recipient: "Alice",
			want:      "SMS that costs $2.10 to be sent to 'Alice' can not be sent",
		},
		{
			name:      "small cost",
			cost:      0.05,
			recipient: "+44 20 7946 0958",
			want:      "SMS that costs $0.05 to be sent to '+44 20 7946 0958' can not be sent",
		},
	}

	for _, tc := range tests {
		t.Run(tc.name, func(t *testing.T) {
			err := formatSMSError(tc.cost, tc.recipient)
			if err == nil {
				t.Fatalf("got nil error, want %q", tc.want)
			}
			if got := err.Error(); got != tc.want {
				t.Errorf("err.Error(): got %q, want %q", got, tc.want)
			}
		})
	}
}
