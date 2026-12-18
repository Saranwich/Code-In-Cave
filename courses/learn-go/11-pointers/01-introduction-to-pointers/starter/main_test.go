package main

import "testing"

func TestRemoveProfanity(t *testing.T) {
	tests := []struct {
		name  string
		input string
		want  string
	}{
		{
			name:  "replaces single occurrence",
			input: "oh dang, the build broke",
			want:  "oh ****, the build broke",
		},
		{
			name:  "replaces multiple occurrences",
			input: "dang it, dang!",
			want:  "**** it, ****!",
		},
		{
			name:  "clean message unchanged",
			input: "ship it cleanly",
			want:  "ship it cleanly",
		},
		{
			name:  "empty string",
			input: "",
			want:  "",
		},
	}

	for _, tc := range tests {
		t.Run(tc.name, func(t *testing.T) {
			msg := tc.input
			removeProfanity(&msg)
			if msg != tc.want {
				t.Errorf("got %q, want %q", msg, tc.want)
			}
		})
	}
}
