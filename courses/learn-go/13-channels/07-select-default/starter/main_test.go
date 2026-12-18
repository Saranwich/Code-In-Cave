package main

import (
	"testing"
	"time"
)

func callTryRead(t *testing.T, ch <-chan string) (string, bool) {
	t.Helper()
	type result struct {
		msg string
		ok  bool
	}
	done := make(chan result, 1)
	go func() {
		m, ok := tryRead(ch)
		done <- result{m, ok}
	}()
	select {
	case res := <-done:
		return res.msg, res.ok
	case <-time.After(200 * time.Millisecond):
		t.Fatal("tryRead blocked instead of taking the default case")
		return "", false
	}
}

func TestTryReadReadyValues(t *testing.T) {
	ch := make(chan string, 2)
	ch <- "ping"
	ch <- "pong"

	msg, ok := callTryRead(t, ch)
	if !ok || msg != "ping" {
		t.Fatalf("first tryRead = (%q, %v), want (\"ping\", true)", msg, ok)
	}

	msg, ok = callTryRead(t, ch)
	if !ok || msg != "pong" {
		t.Fatalf("second tryRead = (%q, %v), want (\"pong\", true)", msg, ok)
	}

	msg, ok = callTryRead(t, ch)
	if ok || msg != "" {
		t.Fatalf("third tryRead on empty channel = (%q, %v), want (\"\", false)", msg, ok)
	}
}

func TestTryReadEmptyUnbufferedDoesNotBlock(t *testing.T) {
	ch := make(chan string)
	msg, ok := callTryRead(t, ch)
	if ok || msg != "" {
		t.Fatalf("tryRead on empty unbuffered channel = (%q, %v), want (\"\", false)", msg, ok)
	}
}
