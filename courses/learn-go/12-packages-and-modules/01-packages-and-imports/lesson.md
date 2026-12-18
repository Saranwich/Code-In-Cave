# Packages and Imports

A Go module is rooted by a `go.mod` file that declares the module's import path. Every subdirectory containing `.go` files forms a package you import by appending its folder name to the module path.

```go
// go.mod: module example.com/app
package main

import (
	"fmt"
	"example.com/app/greet"
)

func run() {
	fmt.Println(greet.Hello("Go"))
}
```

Inspect `go.mod` and `mystrings/mystrings.go` in the editor tabs to see the module path and exported helper available to you.

## Assignment

Wire up the local `mystrings` package in `main.go`:

- Import `"example.com/hellogo/mystrings"` in `main.go`.
- Update `reverseGreeting(s string) string` to return `mystrings.Reverse(s)`.
