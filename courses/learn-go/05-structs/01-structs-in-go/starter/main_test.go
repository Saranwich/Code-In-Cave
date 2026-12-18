package main

import "testing"

func TestNewMessage(t *testing.T) {
	tests := []struct {
		name  string
		phone int
		msg   string
	}{
		{name: "welcome message", phone: 14825551098, msg: "Thanks for signing up"},
		{name: "verification code", phone: 15551234567, msg: "Your code is 4291"},
		{name: "empty message", phone: 12025550199, msg: ""},
	}

	for _, tc := range tests {
		t.Run(tc.name, func(t *testing.T) {
			got := newMessage(tc.phone, tc.msg)
			if got.phoneNumber != tc.phone {
				t.Errorf("phoneNumber: got %d, want %d", got.phoneNumber, tc.phone)
			}
			if got.message != tc.msg {
				t.Errorf("message: got %q, want %q", got.message, tc.msg)
			}
		})
	}
}
