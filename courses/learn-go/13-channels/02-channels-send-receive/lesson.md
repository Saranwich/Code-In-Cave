# Channels

An unbuffered **channel** is a typed pipe that lets goroutines pass values safely without shared memory.

Create a channel with `make(chan T)`, send values with `ch <- value`, and receive them with `v := <-ch`:

```go
ch := make(chan int)

go func() {
	ch <- 42
}()

answer := <-ch // blocks until a value arrives
```

Every send on an unbuffered channel blocks until another goroutine is ready to receive, which naturally keeps the sender and receiver in sync.

## Assignment

Complete `processItems(items []string, transform func(string) string) []string`:

- Create an unbuffered `chan string` with `make(chan string)`.
- In a goroutine, apply `transform` to each item in order and send the result into the channel.
- Receive all `len(items)` results from the channel and return them in a slice.
