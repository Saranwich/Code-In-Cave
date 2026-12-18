# Anonymous Functions & Closures

An anonymous function is a function literal defined without a name. When an anonymous function references variables from its enclosing function, it forms a **closure** that keeps those variables alive between calls.

```go
func makeCounter() func() int {
	count := 0
	return func() int {
		count++
		return count
	}
}
```

Each call to `makeCounter()` creates a separate `count` variable, so independent closures never interfere with each other's state.

## Assignment

Implement `adder() func(int) int` returning a closure that maintains a running sum.

- Initialize `sum := 0` inside `adder`.
- Return an anonymous `func(int) int` that adds its argument to `sum` and returns the updated `sum`.
- Calling `adder()` twice should produce two independent running totals.
