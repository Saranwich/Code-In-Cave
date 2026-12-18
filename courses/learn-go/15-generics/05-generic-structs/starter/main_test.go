package main

import "testing"

func TestStackInts(t *testing.T) {
	var s Stack[int]

	if v, ok := s.Pop(); ok || v != 0 {
		t.Fatalf("empty Pop() = (%d, %v), want (0, false)", v, ok)
	}

	s.Push(10)
	s.Push(20)
	s.Push(30)

	for _, want := range []int{30, 20, 10} {
		got, ok := s.Pop()
		if !ok || got != want {
			t.Fatalf("Pop() = (%d, %v), want (%d, true)", got, ok, want)
		}
	}

	if v, ok := s.Pop(); ok || v != 0 {
		t.Fatalf("drained Pop() = (%d, %v), want (0, false)", v, ok)
	}
}

func TestStackStrings(t *testing.T) {
	var s Stack[string]
	s.Push("first")
	s.Push("second")

	got, ok := s.Pop()
	if !ok || got != "second" {
		t.Fatalf("Pop() = (%q, %v), want (\"second\", true)", got, ok)
	}
	got, ok = s.Pop()
	if !ok || got != "first" {
		t.Fatalf("Pop() = (%q, %v), want (\"first\", true)", got, ok)
	}
	got, ok = s.Pop()
	if ok || got != "" {
		t.Fatalf("Pop() = (%q, %v), want (\"\", false)", got, ok)
	}
}
