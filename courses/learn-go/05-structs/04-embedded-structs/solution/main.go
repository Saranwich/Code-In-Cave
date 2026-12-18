package main

type car struct {
	brand string
	model string
}

type truck struct {
	car
	bedSize int
}

func truckLabel(t truck) string {
	return t.brand + " " + t.model
}
