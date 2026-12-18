package main

type biller interface {
	Charge() float64
}

func totalCost[T biller](items []T) float64 {
	// TODO: sum item.Charge() across all items and return the total
	return 0
}
