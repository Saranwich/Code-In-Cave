# Safe Event Tracker

Returning an internal map directly from a locked method still creates a data race: once `RUnlock()` runs, the caller reads the map while writers keep mutating it.

To expose a safe point-in-time view, copy the map into a fresh map while holding `RLock()`:

```go
func (s *stats) snapshot() map[string]int {
	s.mu.RLock()
	defer s.mu.RUnlock()

	out := make(map[string]int, len(s.counts))
	for k, v := range s.counts {
		out[k] = v
	}
	return out
}
```

Combining `sync.RWMutex`, `defer`, and defensive copying keeps concurrent reads, writes, and snapshots completely race-free.

## Assignment

Make `eventTracker` safe for concurrent use under `-race`:

- Protect `record(event string)` with `t.mu.Lock()` and `defer t.mu.Unlock()`.
- Protect `count(event string) int` with `t.mu.RLock()` and `defer t.mu.RUnlock()`.
- Protect `snapshot() map[string]int` with `t.mu.RLock()` and `defer t.mu.RUnlock()`, returning a fresh copy of `t.events`.
