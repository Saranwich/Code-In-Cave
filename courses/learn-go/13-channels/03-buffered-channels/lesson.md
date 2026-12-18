# Buffered Channels

Passing a capacity as the second argument to `make` creates a **buffered channel**.

Unlike an unbuffered channel, sends on a buffered channel do not block until the buffer is full—even when no receiver is waiting yet:

```go
jobs := make(chan string, 2)
jobs <- "resize"
jobs <- "upload"

first := <-jobs  // "resize"
second := <-jobs // "upload"
```

Values come out in first-in, first-out (FIFO) order. Attempting to send beyond the buffer capacity blocks until a receiver frees a slot.

## Assignment

Complete `addEmailsToQueue(emails []string) chan string`:

- Create a buffered `chan string` with capacity `len(emails)`.
- Send every email from `emails` into the channel in order.
- Return the populated channel without spawning any extra goroutines.
