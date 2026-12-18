# Embedded Structs

Go uses struct embedding for composition instead of class inheritance. Placing a struct type inside another without a field name promotes its fields directly to the outer struct.

```go
type sensor struct {
	id   string
	zone string
}

type thermostat struct {
	sensor
	targetC int
}

t := thermostat{sensor: sensor{id: "th-1", zone: "lab"}, targetC: 22}
zone := t.zone // promoted directly from sensor
```

Notice that embedding promotes fields for reading and writing, while still allowing `t.sensor` during initialization.

## Assignment

Embed `car` into `truck` so vehicle fields are promoted directly onto `truck`:

- Embed `car` anonymously inside `truck` alongside `bedSize int`.
- Implement `truckLabel(t truck) string` returning `t.brand + " " + t.model` using the promoted fields directly.
