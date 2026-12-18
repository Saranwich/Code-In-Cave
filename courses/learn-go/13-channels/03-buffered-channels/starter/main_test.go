package main

import (
	"testing"
	"time"
)

func TestAddEmailsToQueueMultiple(t *testing.T) {
	emails := []string{"welcome@example.com", "verify@example.com", "receipt@example.com"}

	resCh := make(chan chan string, 1)
	go func() {
		resCh <- addEmailsToQueue(emails)
	}()

	var queue chan string
	select {
	case queue = <-resCh:
	case <-time.After(300 * time.Millisecond):
		t.Fatal("addEmailsToQueue blocked: make sure the channel is buffered with len(emails)")
	}

	if cap(queue) != len(emails) {
		t.Fatalf("channel capacity = %d, want %d", cap(queue), len(emails))
	}
	if len(queue) != len(emails) {
		t.Fatalf("queued items = %d, want %d", len(queue), len(emails))
	}

	for i, want := range emails {
		select {
		case got := <-queue:
			if got != want {
				t.Fatalf("email[%d] = %q, want %q", i, got, want)
			}
		case <-time.After(200 * time.Millisecond):
			t.Fatalf("timed out reading email[%d]", i)
		}
	}
}

func TestAddEmailsToQueueEmpty(t *testing.T) {
	queue := addEmailsToQueue([]string{})
	if cap(queue) != 0 || len(queue) != 0 {
		t.Fatalf("empty input: cap=%d len=%d, want 0 and 0", cap(queue), len(queue))
	}
}
