package main

import (
	"reflect"
	"testing"
)

func TestFilterByType(t *testing.T) {
	inbox := []message{
		{kind: "text", body: "Hey there"},
		{kind: "media", body: "photo.png"},
		{kind: "link", body: "https://go.dev"},
		{kind: "text", body: "See you at 5"},
		{kind: "media", body: "clip.mp4"},
	}

	tests := []struct {
		name     string
		messages []message
		kind     string
		want     []message
	}{
		{
			name:     "filter text messages",
			messages: inbox,
			kind:     "text",
			want: []message{
				{kind: "text", body: "Hey there"},
				{kind: "text", body: "See you at 5"},
			},
		},
		{
			name:     "filter media messages",
			messages: inbox,
			kind:     "media",
			want: []message{
				{kind: "media", body: "photo.png"},
				{kind: "media", body: "clip.mp4"},
			},
		},
		{
			name:     "filter link messages",
			messages: inbox,
			kind:     "link",
			want: []message{
				{kind: "link", body: "https://go.dev"},
			},
		},
		{
			name:     "no matches returns empty slice",
			messages: inbox,
			kind:     "audio",
			want:     []message{},
		},
	}

	for _, tc := range tests {
		t.Run(tc.name, func(t *testing.T) {
			got := filterByType(tc.messages, tc.kind)
			if len(tc.want) == 0 {
				if len(got) != 0 {
					t.Fatalf("got %v, want empty slice", got)
				}
				return
			}
			if !reflect.DeepEqual(got, tc.want) {
				t.Errorf("got %v, want %v", got, tc.want)
			}
		})
	}
}
