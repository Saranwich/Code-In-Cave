# Type Conversion

Go never performs implicit numeric conversions, even between `int` and `float64`. Whenever you need a different numeric type, wrap the value in the target type name like a function call.

```go
tempFloat := 24.8
tempInt := int(tempFloat)       // 24 (fractional part is truncated)

items := 7
itemsFloat := float64(items)    // 7.0
```

Converting a `float64` to an `int` discards everything after the decimal point rather than rounding to the nearest whole number.

## Assignment

Complete `accountAgeInt` so it converts a floating-point account age to a whole number.

- Convert `accountAgeFloat` to an `int` using explicit type conversion.
- Return the converted `int` value.
