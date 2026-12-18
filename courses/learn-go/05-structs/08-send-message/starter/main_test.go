package main

import "testing"

func TestUserSendMessage(t *testing.T) {
	standard := User{
		Name:       "Lina",
		Membership: Membership{Type: "standard", MessageCharLimit: 20},
	}
	premium := User{
		Name:       "Owen",
		Membership: Membership{Type: "premium", MessageCharLimit: 100},
	}

	tests := []struct {
		name    string
		user    User
		msg     string
		limit   int
		wantMsg string
		wantOK  bool
	}{
		{
			name:    "within both limits",
			user:    standard,
			msg:     "hello there",
			limit:   30,
			wantMsg: "hello there",
			wantOK:  true,
		},
		{
			name:    "exceeds membership char limit",
			user:    standard,
			msg:     "this message is longer than twenty chars",
			limit:   100,
			wantMsg: "",
			wantOK:  false,
		},
		{
			name:    "exceeds call limit",
			user:    premium,
			msg:     "short channel cap exceeded",
			limit:   10,
			wantMsg: "",
			wantOK:  false,
		},
		{
			name:    "exact boundary match",
			user:    standard,
			msg:     "12345678901234567890",
			limit:   20,
			wantMsg: "12345678901234567890",
			wantOK:  true,
		},
	}

	for _, tc := range tests {
		t.Run(tc.name, func(t *testing.T) {
			gotMsg, gotOK := tc.user.SendMessage(tc.msg, tc.limit)
			if gotMsg != tc.wantMsg || gotOK != tc.wantOK {
				t.Errorf("SendMessage(%q, %d): got (%q, %t), want (%q, %t)",
					tc.msg, tc.limit, gotMsg, gotOK, tc.wantMsg, tc.wantOK)
			}
		})
	}
}
