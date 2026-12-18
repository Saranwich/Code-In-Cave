# Fix Types

Because Go forbids implicit numeric conversions, arithmetic between mismatched types like `int` and `float64` fails to compile. Both operands must share the exact same type before the operator runs.

```go
func calculatePay(hours int, hourlyRate float64) float64 {
	// hours * hourlyRate would fail: mismatched types int and float64
	pay := float64(hours) * hourlyRate
	return pay
}
```

Convert the integer side to `float64` whenever you want to preserve fractional precision in the result.

## Assignment

Fix the compile error in `totalCost` so it calculates the total messaging cost accurately.

- Convert `messages` to `float64` before multiplying by `costPerMessage`.
- Return the resulting `float64` total without losing decimal precision.
