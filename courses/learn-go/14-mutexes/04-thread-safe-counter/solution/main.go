package main

import "sync"

type eventTracker struct {
	mu     sync.RWMutex
	events map[string]int
}

func newEventTracker() *eventTracker {
	return &eventTracker{
		events: make(map[string]int),
	}
}

func (t *eventTracker) record(event string) {
	t.mu.Lock()
	defer t.mu.Unlock()
	t.events[event]++
}

func (t *eventTracker) count(event string) int {
	t.mu.RLock()
	defer t.mu.RUnlock()
	return t.events[event]
}

func (t *eventTracker) snapshot() map[string]int {
	t.mu.RLock()
	defer t.mu.RUnlock()

	out := make(map[string]int, len(t.events))
	for k, v := range t.events {
		out[k] = v
	}
	return out
}
