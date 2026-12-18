package main

import "testing"

func TestEmailMultipleInterfaces(t *testing.T) {
	tests := []struct {
		name       string
		mail       email
		wantCost   int
		wantFormat string
	}{
		{
			name:       "subscribed email",
			mail:       email{isSubscribed: true, body: "hello"},
			wantCost:   10,
			wantFormat: "'hello' | Subscribed",
		},
		{
			name:       "unsubscribed email",
			mail:       email{isSubscribed: false, body: "hello"},
			wantCost:   25,
			wantFormat: "'hello' | Not Subscribed",
		},
		{
			name:       "empty subscribed body",
			mail:       email{isSubscribed: true, body: ""},
			wantCost:   0,
			wantFormat: "'' | Subscribed",
		},
	}

	for _, tc := range tests {
		t.Run(tc.name, func(t *testing.T) {
			var exp expense = tc.mail
			var fmttr formatter = tc.mail

			if got := exp.cost(); got != tc.wantCost {
				t.Errorf("cost(): got %d, want %d", got, tc.wantCost)
			}
			if got := fmttr.format(); got != tc.wantFormat {
				t.Errorf("format(): got %q, want %q", got, tc.wantFormat)
			}
		})
	}
}
