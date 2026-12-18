package main

func runAsync(work func(), done chan bool) {
	go func() {
		work()
		done <- true
	}()
}
