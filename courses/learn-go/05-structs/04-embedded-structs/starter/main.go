package main

type car struct {
	brand string
	model string
}

type truck struct {
	// TODO: embed car here
	bedSize int
}

func truckLabel(t truck) string {
	return ""
}
