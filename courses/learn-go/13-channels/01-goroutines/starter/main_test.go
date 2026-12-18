package main

import (
	"sync/atomic"
	"testing"
	"time"
)

func TestRunAsyncRunsConcurrently(t *testing.T) {
	started := make(chan struct{})
	release := make(chan struct{})
	done := make(chan bool, 1)

	work := func() {
		close(started)
		<-release
	}

	returned := make(chan struct{})
	go func() {
		runAsync(work, done)
		close(returned)
	}()

	select {
	case <-returned:
	case <-time.After(150 * time.Millisecond):
		close(release)
		t.Fatal("runAsync blocked the caller instead of launching a goroutine")
	}

	select {
	case <-started:
	case <-time.After(150 * time.Millisecond):
		t.Fatal("work was never started in a goroutine")
	}

	select {
	case <-done:
		close(release)
		t.Fatal("done signaled before work completed")
	default:
	}

	close(release)

	select {
	case got := <-done:
		if !got {
			t.Fatalf("expected true on done channel, got %v", got)
		}
	case <-time.After(150 * time.Millisecond):
		t.Fatal("timed out waiting for done <- true after work completed")
	}
}

func TestRunAsyncExecutesWorkAndSignals(t *testing.T) {
	var ran atomic.Bool
	done := make(chan bool, 1)

	runAsync(func() {
		ran.Store(true)
	}, done)

	select {
	case got := <-done:
		if !got {
			t.Fatalf("expected true on done channel, got %v", got)
		}
		if !ran.Load() {
			t.Fatal("expected work to have executed before signaling done")
		}
	case <-time.After(150 * time.Millisecond):
		t.Fatal("timed out waiting for completion signal on done")
	}
}
