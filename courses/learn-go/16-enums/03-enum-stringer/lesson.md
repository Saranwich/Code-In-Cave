# Enum Stringer

Printing an `iota`-backed enum displays a raw integer like `2`, which makes logs and error messages hard to read.

Implementing a `String() string` method satisfies `fmt.Stringer`, so `fmt.Println` and `%s` format the enum as a readable name automatically:

```go
type Direction int

const (
	North Direction = iota
	South
)

func (d Direction) String() string {
	switch d {
	case North:
		return "NORTH"
	case South:
		return "SOUTH"
	default:
		return "UNKNOWN"
	}
}
```

Always include a `default` branch so unexpected numeric values still produce a safe fallback label.

## Assignment

Implement `(l LogLevel) String() string`:

- Return `"DEBUG"` for `LevelDebug`, `"INFO"` for `LevelInfo`, `"WARN"` for `LevelWarn`, and `"ERROR"` for `LevelError`.
- Return `"UNKNOWN"` for any other `LogLevel` value.
