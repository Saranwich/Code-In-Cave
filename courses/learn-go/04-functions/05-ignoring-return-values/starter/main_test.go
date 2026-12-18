package main

import "testing"

func TestGetFirstName(t *testing.T) {
	got := getFirstName()
	want := "Ada"
	if got != want {
		t.Errorf("getFirstName(): got %q, want %q", got, want)
	}
}
