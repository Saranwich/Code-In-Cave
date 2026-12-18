# FizzBuzz

FizzBuzz is a classic warm-up combining `for` loops, branching, and the modulo operator (`%`). Use `strconv.Itoa` to turn an integer into its decimal string representation.

```go
for i := 1; i <= 4; i++ {
	if i%2 == 0 {
		out = append(out, "even")
	} else {
		out = append(out, strconv.Itoa(i))
	}
}
```

Checking the combined divisibility condition first prevents `"Fizz"` or `"Buzz"` from shadowing `"FizzBuzz"`.

## Assignment

Implement `fizzBuzz(n int) []string` for integers `1` through `n`:

- Append `"FizzBuzz"` if divisible by both `3` and `5`.
- Append `"Fizz"` if divisible only by `3`, and `"Buzz"` if divisible only by `5`.
- Otherwise append `strconv.Itoa(i)`; return an empty slice when `n <= 0`.
