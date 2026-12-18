package main

func runAsync(work func(), done chan bool) {
	// TODO: run work() in a goroutine and signal done <- true when finished
}
