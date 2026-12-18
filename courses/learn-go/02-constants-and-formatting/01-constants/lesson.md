# Constants

Use the `const` keyword to define values that never change while a program runs. Unlike variables, constants cannot be declared with `:=` and attempting to reassign one causes a compile error.

```go
func appLabel() string {
	const appName = "Pulse"
	const env = "Production"
	return appName + " - " + env
}
```

Constants work for primitive types like strings, numbers, and booleans, and they signal clearly to readers that a value is fixed.

## Assignment

Complete `planSummary` using constants for the plan names.

- Define a constant `premiumPlan` set to `"Premium Plan"`.
- Define a constant `basicPlan` set to `"Basic Plan"`.
- Return `premiumPlan + " / " + basicPlan`.
