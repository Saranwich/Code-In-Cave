package main

import "testing"

func TestCanSendMessage(t *testing.T) {
	tests := []struct {
		name string
		msg  messageToSend
		want bool
	}{
		{
			name: "valid sender and recipient",
			msg: messageToSend{
				message:   "Meeting at 3pm",
				sender:    user{name: "Maya", number: 15551112222},
				recipient: user{name: "Noah", number: 15553334444},
			},
			want: true,
		},
		{
			name: "missing sender name",
			msg: messageToSend{
				message:   "Hello",
				sender:    user{name: "", number: 15551112222},
				recipient: user{name: "Noah", number: 15553334444},
			},
			want: false,
		},
		{
			name: "missing sender number",
			msg: messageToSend{
				message:   "Hello",
				sender:    user{name: "Maya", number: 0},
				recipient: user{name: "Noah", number: 15553334444},
			},
			want: false,
		},
		{
			name: "missing recipient name",
			msg: messageToSend{
				message:   "Hello",
				sender:    user{name: "Maya", number: 15551112222},
				recipient: user{name: "", number: 15553334444},
			},
			want: false,
		},
		{
			name: "missing recipient number",
			msg: messageToSend{
				message:   "Hello",
				sender:    user{name: "Maya", number: 15551112222},
				recipient: user{name: "Noah", number: 0},
			},
			want: false,
		},
	}

	for _, tc := range tests {
		t.Run(tc.name, func(t *testing.T) {
			if got := canSendMessage(tc.msg); got != tc.want {
				t.Errorf("canSendMessage(%+v): got %t, want %t", tc.msg, got, tc.want)
			}
		})
	}
}
