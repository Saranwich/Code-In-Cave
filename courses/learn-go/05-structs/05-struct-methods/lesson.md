# Struct Methods in Go

Go lets you attach functions directly to a struct type by adding a receiver between `func` and the method name. Methods keep behavior organized right next to the data they operate on.

```go
type rect struct {
	width  int
	height int
}

func (r rect) area() int {
	return r.width * r.height
}

box := rect{width: 4, height: 6}
size := box.area() // 24
```

A value receiver like `(r rect)` receives a copy of the struct, which is ideal for small read-only methods.

## Assignment

Add a method to `authenticationInfo` that builds a Basic Auth header value:

- Define `getBasicAuth() string` with a value receiver on `authenticationInfo`.
- Return `"Authorization: Basic " + auth.username + ":" + auth.password`.
