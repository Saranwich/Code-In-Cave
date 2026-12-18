# Short Variable Declaration

Inside a function, writing `var` and repeating obvious types quickly becomes noisy. Go provides the short variable declaration operator `:=` to declare and initialize a variable in one step.

```go
func describeServer() string {
	host := "api.local"
	port := 8080
	return host
}
```

The `:=` operator can only be used inside functions, and it always declares a brand-new variable rather than reassigning an existing one with `=`.

## Assignment

Complete `greetUser` using the `:=` short declaration syntax.

- Declare a variable named `greeting` with the value `"Welcome to Go!"`.
- Return `greeting` from the function.
