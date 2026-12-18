# RW Mutex

When shared data is read far more often than it is written, a regular `sync.Mutex` forces readers to wait on one another unnecessarily.

A `sync.RWMutex` allows **multiple concurrent readers** via `RLock()`/`RUnlock()`, while writers still acquire an exclusive lock via `Lock()`/`Unlock()`:

```go
type config struct {
	mu   sync.RWMutex
	mode string
}

func (c *config) getMode() string {
	c.mu.RLock()
	defer c.mu.RUnlock()
	return c.mode
}
```

Any number of goroutines can hold `RLock` at once, but a writer calling `Lock` waits until all active readers finish.

## Assignment

Protect `safeCache` using its `sync.RWMutex`:

- In `set(key, value string)`, lock with `c.mu.Lock()` and `defer c.mu.Unlock()`.
- In `get(key string) (string, bool)`, lock with `c.mu.RLock()` and `defer c.mu.RUnlock()`.
- Ensure concurrent reads and writes pass cleanly under `-race`.
