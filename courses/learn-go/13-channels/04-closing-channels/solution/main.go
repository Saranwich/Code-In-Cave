package main

func countReports(numSentCh chan int) int {
	total := 0
	for {
		num, ok := <-numSentCh
		if !ok {
			break
		}
		total += num
	}
	return total
}
