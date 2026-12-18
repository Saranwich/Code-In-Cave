package main

func purchase(balance, cost float64) (float64, string) {
	if cost <= 0 {
		return balance, "invalid cost"
	}
	if balance >= cost {
		return balance - cost, "approved"
	}
	return balance, "insufficient funds"
}
