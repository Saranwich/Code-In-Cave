package main

import (
	"sync"
	"testing"
	"time"
)

func TestEventTrackerConcurrentRecordAndSnapshot(t *testing.T) {
	tracker := newEventTracker()
	const writers = 10
	const loops = 50

	var wg sync.WaitGroup
	for i := 0; i < writers; i++ {
		wg.Add(1)
		go func() {
			defer wg.Done()
			for j := 0; j < loops; j++ {
				tracker.record("login")
				tracker.record("click")
			}
		}()
	}

	for i := 0; i < 8; i++ {
		wg.Add(1)
		go func() {
			defer wg.Done()
			for j := 0; j < loops; j++ {
				_ = tracker.count("login")
				snap := tracker.snapshot()
				_ = snap["click"]
			}
		}()
	}

	wg.Wait()

	if got := tracker.count("login"); got != writers*loops {
		t.Fatalf("count(\"login\") = %d, want %d", got, writers*loops)
	}
	snap := tracker.snapshot()
	if snap["login"] != writers*loops || snap["click"] != writers*loops {
		t.Fatalf("snapshot = %v, want login=%d click=%d", snap, writers*loops, writers*loops)
	}
}

func TestEventTrackerSnapshotIsIsolatedCopy(t *testing.T) {
	tracker := newEventTracker()
	tracker.record("signup")

	snap := tracker.snapshot()
	snap["signup"] = 999
	snap["injected"] = 42

	if got := tracker.count("signup"); got != 1 {
		t.Fatalf("mutating snapshot affected tracker: count(\"signup\") = %d, want 1", got)
	}
	if got := tracker.count("injected"); got != 0 {
		t.Fatalf("mutating snapshot injected key into tracker: count(\"injected\") = %d, want 0", got)
	}
}

func TestEventTrackerAllowsConcurrentReaders(t *testing.T) {
	tracker := newEventTracker()
	tracker.record("view")

	tracker.mu.RLock()
	defer tracker.mu.RUnlock()

	done := make(chan int, 1)
	go func() {
		snap := tracker.snapshot()
		done <- tracker.count("view") + snap["view"]
	}()

	select {
	case sum := <-done:
		if sum != 2 {
			t.Fatalf("sum = %d, want 2", sum)
		}
	case <-time.After(200 * time.Millisecond):
		t.Fatal("count/snapshot blocked while another reader held RLock: use RLock/RUnlock")
	}
}
