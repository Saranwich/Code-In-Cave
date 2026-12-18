package main

import "testing"

func TestSafeRun(t *testing.T) {
	t.Run("no panic returns nil", func(t *testing.T) {
		ran := false
		err := safeRun(func() {
			ran = true
		})
		if !ran {
			t.Fatal("expected fn to be executed")
		}
		if err != nil {
			t.Errorf("got error %v, want nil", err)
		}
	})

	t.Run("string panic becomes error", func(t *testing.T) {
		err := safeRun(func() {
			panic("unexpected nil pointer")
		})
		if err == nil {
			t.Fatal("expected non-nil error from recovered panic, got nil")
		}
		want := "recovered panic: unexpected nil pointer"
		if got := err.Error(); got != want {
			t.Errorf("err.Error(): got %q, want %q", got, want)
		}
	})

	t.Run("integer panic becomes error", func(t *testing.T) {
		err := safeRun(func() {
			panic(500)
		})
		if err == nil {
			t.Fatal("expected non-nil error from recovered panic, got nil")
		}
		want := "recovered panic: 500"
		if got := err.Error(); got != want {
			t.Errorf("err.Error(): got %q, want %q", got, want)
		}
	})
}
