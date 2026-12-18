# Select Default Case

Adding a `default` branch inside `select` makes channel operations **non-blocking**: if no channel case is ready right away, `default` executes immediately.

You can also restrict a function parameter to a read-only channel with `<-chan T`, preventing the function from accidentally sending or closing it:

```go
func poll(events <-chan int) (int, bool) {
	select {
	case e := <-events:
		return e, true
	default:
		return 0, false
	}
}
```

Non-blocking receives are useful when a worker wants to check for updates without pausing its current work.

## Assignment

Complete `tryRead(ch <-chan string) (string, bool)`:

- Use `select` with a `default` case to attempt a non-blocking receive from `ch`.
- If a message is immediately available on `ch`, return `(msg, true)`.
- If no message is ready (or the channel is closed and empty), return `("", false)` without blocking.
