# The Errors Package

Go's standard `errors` package provides `errors.New` to create simple sentinel error values at package scope. Callers can reliably test for a specific sentinel error using `errors.Is`.

```go
var ErrEmptyToken = errors.New("token cannot be empty")

func verify(token string) error {
	if token == "" {
		return ErrEmptyToken
	}
	return nil
}
```

By convention, exported sentinel error variables start with the `Err` prefix so callers can check `errors.Is(err, ErrEmptyToken)`.

## Assignment

Define a sentinel error using the `errors` package and return it from `divide(x, y float64) (float64, error)`:

- Initialize `ErrDivideByZero` with `errors.New("no dividing by 0")`.
- When `y == 0`, return `0, ErrDivideByZero`.
- Otherwise return `x / y, nil`.
