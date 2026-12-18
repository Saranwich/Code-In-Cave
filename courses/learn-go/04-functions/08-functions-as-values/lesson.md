# Functions as Values

Functions in Go are first-class values—you can store them in variables, pass them as arguments, or return them from other functions. A function parameter's type is simply its signature, such as `func(string) string`.

```go
func applyTwice(n int, transform func(int) int) int {
	first := transform(n)
	return transform(first)
}
```

Passing behavior as a function lets a helper stay reusable without knowing the exact transformation ahead of time.

## Assignment

Implement `reformat(msg string, formatter func(string) string) string`.

- Apply `formatter` to `msg` three times in succession.
- Prepend `"TEXTIO: "` to the formatted string and return the result.
- Example: if `formatter` appends `"."`, `reformat("hello", addPeriod)` returns `"TEXTIO: hello..."`.
