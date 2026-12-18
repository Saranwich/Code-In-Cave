package main

func monthlyBill(costPerSend, numLastMonth, numThisMonth int) int {
	return costPerSend * (numLastMonth + numThisMonth)
}
