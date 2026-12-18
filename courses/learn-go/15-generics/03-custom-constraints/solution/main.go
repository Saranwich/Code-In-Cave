package main

type biller interface {
	Charge() float64
}

func totalCost[T biller](items []T) float64 {
	var total float64
	for _, item := range items {
		total += item.Charge()
	}
	return total
}
