package main

import "testing"

func TestGreetUser(t *testing.T) {
	got := greetUser()
	want := "Welcome to Go!"
	if got != want {
		t.Errorf("greetUser(): got %q, want %q", got, want)
	}
}
