# Iota

Inside a `const` block, the predeclared identifier `iota` starts at `0` and increments by `1` on each subsequent constant line.

Because Go repeats the previous expression and type implicitly inside a `const` block, `iota` makes ordered numeric enums concise and easy to maintain:

```go
type Priority int

const (
	PriorityLow Priority = iota // 0
	PriorityMedium              // 1
	PriorityHigh                // 2
)
```

Ordered integer enums let you compare severity or rank directly with `<`, `<=`, `>`, and `>=`.

## Assignment

Update the `LogLevel` constants using `iota` and implement `shouldLog(msgLevel, minLevel LogLevel) bool`:

- Define `LevelDebug`, `LevelInfo`, `LevelWarn`, and `LevelError` sequentially starting from `0` using `iota`.
- Return `true` from `shouldLog` when `msgLevel` is greater than or equal to `minLevel`, and `false` otherwise.
