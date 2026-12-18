# Generics in Go

**Type parameters** let a single function work across many types while keeping full compile-time type safety.

Place type parameters in square brackets before the regular parameters. The built-in `any` constraint accepts every type, and `var zero T` gives you the zero value for `T`:

```go
func getFirst[T any](s []T) T {
	if len(s) == 0 {
		var zero T
		return zero
	}
	return s[0]
}
```

When you call `getFirst([]string{"a", "b"})`, Go infers `T` as `string` automatically without requiring `getFirst[string](...)`.

## Assignment

Complete the generic function `getLast[T any](s []T) T`:

- If `s` is empty, return the zero value of `T`.
- Otherwise, return the last element of `s`.
