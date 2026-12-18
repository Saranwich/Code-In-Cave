# Type Inference

When you declare a variable with `:=`, Go infers its type automatically from the literal on the right-hand side. Whole numbers default to `int`, decimals default to `float64`, quoted text becomes `string`, and `true`/`false` become `bool`.

You can inspect any value's inferred type using the `%T` verb with `fmt.Sprintf`:

```go
workers := 4          // int
cpuLoad := 0.62       // float64
env := "prod"         // string
ready := true         // bool
kind := fmt.Sprintf("%T", cpuLoad) // "float64"
```

## Assignment

Update the four `:=` declarations in `inferredTypes` so Go infers the expected type for each variable.

- `retries` should be inferred as `int`.
- `latency` should be inferred as `float64`.
- `service` should be inferred as `string`.
- `healthy` should be inferred as `bool`.
