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
	c.mu.Lock()
	c.counts[key]++
	c.mu.Unlock()
}

func (c *safeCounter) val(key string) int {
	c.mu.Lock()
	v := c.counts[key]
	c.mu.Unlock()
	return v
}
