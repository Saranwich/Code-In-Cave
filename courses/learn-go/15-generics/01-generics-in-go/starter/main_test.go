package main

import "testing"

func TestGetLastInts(t *testing.T) {
	if got := getLast([]int{10, 20, 30}); got != 30 {
		t.Fatalf("getLast([]int{10, 20, 30}) = %d, want 30", got)
	}
	if got := getLast([]int{}); got != 0 {
		t.Fatalf("getLast([]int{}) = %d, want 0", got)
	}
}

func TestGetLastStrings(t *testing.T) {
	if got := getLast([]string{"go", "rust", "zig"}); got != "zig" {
		t.Fatalf("getLast(strings) = %q, want \"zig\"", got)
	}
	if got := getLast([]string{}); got != "" {
		t.Fatalf("getLast([]string{}) = %q, want \"\"", got)
	}
}

func TestGetLastStructs(t *testing.T) {
	type user struct {
		name string
	}
	users := []user{{name: "Ada"}, {name: "Linus"}}
	if got := getLast(users); got != (user{name: "Linus"}) {
		t.Fatalf("getLast(users) = %+v, want {name:Linus}", got)
	}
	if got := getLast([]user{}); got != (user{}) {
		t.Fatalf("getLast([]user{}) = %+v, want zero struct", got)
	}
}
