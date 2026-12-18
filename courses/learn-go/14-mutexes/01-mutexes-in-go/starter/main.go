package main

import "sync"

type safeCounter struct {
	mu     sync.Mutex
	counts map[string]int
}

func newSafeCounter() *safeCounter {
	return &safeCounter{
		counts: make(map[string]int),
	}
}

func (c *safeCounter) inc(key string) {
	// TODO: lock c.mu before updating c.counts and unlock after
	c.counts[key]++
}

func (c *safeCounter) val(key string) int {
	// TODO: lock c.mu before reading c.counts and unlock after
	return c.counts[key]
}
