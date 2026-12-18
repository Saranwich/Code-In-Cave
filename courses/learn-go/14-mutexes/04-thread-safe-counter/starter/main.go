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
	// TODO: lock for writing with defer Unlock and increment t.events[event]
	t.events[event]++
}

func (t *eventTracker) count(event string) int {
	// TODO: lock for reading with defer RUnlock and return t.events[event]
	return t.events[event]
}

func (t *eventTracker) snapshot() map[string]int {
	// TODO: lock for reading with defer RUnlock and return a copy of t.events
	return t.events
}
