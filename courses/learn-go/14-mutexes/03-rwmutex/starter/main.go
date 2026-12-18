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
	// TODO: protect writes with Lock and defer Unlock
	c.data[key] = value
}

func (c *safeCache) get(key string) (string, bool) {
	// TODO: protect reads with RLock and defer RUnlock
	v, ok := c.data[key]
	return v, ok
}
