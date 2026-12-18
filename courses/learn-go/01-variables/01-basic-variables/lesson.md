# Basic Variables

In Go, every variable has a fixed type that is checked at compile time. Using the `var` keyword, you write the variable name first and its type second.

Go's four everyday scalar types are `int`, `float64`, `bool`, and `string`:

```go
var retryLimit int = 5
var rate float64 = 0.75
var isActive bool = true
var region string = "us-east"
```

Once a variable is declared with a type, it can only hold values of that type.

## Assignment

Complete `createProfile` so it declares and returns four explicitly typed variables using `var`.

- `smsLimit` (`int`): `100`
- `costPerSMS` (`float64`): `0.05`
- `hasPermission` (`bool`): `true`
- `username` (`string`): `"gopher"`
