package main

import "sync"

type safeCache struct {
	mu   sync.RWMutex
	data map[string]string
}

func newSafeCache() *safeCache {
	return &safeCache{
		data: make(map[string]string),
	}
}

func (c *safeCache) set(key, value string) {
	c.mu.Lock()
	defer c.mu.Unlock()
	c.data[key] = value
}

func (c *safeCache) get(key string) (string, bool) {
	c.mu.RLock()
	defer c.mu.RUnlock()
	v, ok := c.data[key]
	return v, ok
}
