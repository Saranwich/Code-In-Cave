package main

import "testing"

func TestRemoveProfanityNilSafe(t *testing.T) {
	t.Run("nil pointer does not panic", func(t *testing.T) {
		removeProfanity(nil)
	})

	t.Run("replaces profanity in non-nil string", func(t *testing.T) {
		msg := "dang, forgot the nil check"
		removeProfanity(&msg)
		want := "****, forgot the nil check"
		if msg != want {
			t.Errorf("got %q, want %q", msg, want)
		}
	})

	t.Run("clean string stays unchanged", func(t *testing.T) {
		msg := "safe and sound"
		removeProfanity(&msg)
		if msg != "safe and sound" {
			t.Errorf("got %q, want %q", msg, "safe and sound")
		}
	})
}
