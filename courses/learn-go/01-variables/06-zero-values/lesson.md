# Zero Values

In Go, declaring a variable with `var` and no initial value never leaves random garbage in memory. Instead, Go assigns every type a deterministic zero value automatically.

```go
var count int      // 0
var ratio float64  // 0.0
var enabled bool   // false
var label string   // ""
```

Relying on zero values keeps declarations clean and makes default state predictable across your entire program.

## Assignment

Update `defaultSettings` so all four variables take on Go's zero values instead of hardcoded values.

- Replace each `:=` assignment with an uninitialized `var` declaration (`int`, `float64`, `bool`, `string`).
- Keep the variable names `maxRetries`, `timeout`, `debug`, and `endpoint`.
- Return all four variables in order.
