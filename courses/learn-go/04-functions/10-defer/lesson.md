# Defer

The `defer` keyword schedules a function call to execute right before the surrounding function returns—no matter which `return` statement finishes the function. If multiple calls are deferred, they run in last-in, first-out (LIFO) order.

```go
func handleJob(ok bool, log func(string)) string {
	log("start")
	defer log("cleanup")
	if !ok {
		return "aborted"
	}
	return "done"
}
```

Deferring cleanup right next to setup guarantees resources are always released without repeating cleanup calls in every branch.

## Assignment

Implement `processRecord(valid bool, log func(string)) string` using `defer`.

- Call `log("opened")` first, then immediately schedule `defer log("closed")`.
- If `!valid`, return `"error"` early.
- Otherwise, call `log("processed")` and return `"ok"`.
