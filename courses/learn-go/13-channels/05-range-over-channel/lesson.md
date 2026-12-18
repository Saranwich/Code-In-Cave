# Range Over Channels

Instead of manually checking `ok` inside an infinite loop, you can use `for ... range` to consume a channel until the sender closes it.

The loop receives one value per iteration and exits automatically once the channel is closed and drained:

```go
ch := make(chan string)

go func() {
	ch <- "one"
	ch <- "two"
	close(ch)
}()

for item := range ch {
	fmt.Println(item)
}
```

If the sender never calls `close(ch)`, a `range` loop over that channel will block forever.

## Assignment

Complete `concurrentFib(n int) []int` using the provided `fibonacci(n int, ch chan int)` helper:

- Create a `chan int` and launch `fibonacci(n, ch)` in a goroutine.
- Collect every number from `ch` using a `for v := range ch` loop.
- Return the collected Fibonacci numbers as a slice.
