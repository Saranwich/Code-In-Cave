# Closing Channels

A sender calls `close(ch)` to signal that no more values will be sent on a channel.

Receivers check whether a channel is still open using the two-value receive form `v, ok := <-ch`:

```go
for {
	msg, ok := <-ch
	if !ok {
		break // channel is closed and drained
	}
	process(msg)
}
```

When `ch` is closed and empty, `ok` is `false` and `v` is the zero value. Only the sender should close a channel—sending on a closed channel causes a panic.

## Assignment

Complete `countReports(numSentCh chan int) int`:

- Continuously receive values from `numSentCh` using the `v, ok := <-numSentCh` check.
- Stop reading when `!ok` indicates the channel is closed.
- Return the sum of all integers received before the channel closed.
