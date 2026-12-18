# Custom Error Types

Because `error` is simply an interface with one method—`Error() string`—any custom struct that defines that method becomes a valid `error`. Custom error structs let callers inspect structured failure details programmatically.

```go
type notFoundError struct {
	resource string
}

func (e notFoundError) Error() string {
	return fmt.Sprintf("resource %q not found", e.resource)
}
```

Returning a custom error struct gives you both a readable message and typed fields callers can match with `errors.As`.

## Assignment

Implement the custom `divideError` type and use it in `divide(dividend, divisor float64) (float64, error)`:

- Implement `Error() string` on `divideError` returning `fmt.Sprintf("can not divide %v by zero", de.dividend)`.
- In `divide`, return `0, divideError{dividend: dividend}` when `divisor == 0`.
- Otherwise return `dividend / divisor, nil`.
