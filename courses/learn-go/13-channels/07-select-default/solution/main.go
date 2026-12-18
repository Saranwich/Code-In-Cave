package main

func tryRead(ch <-chan string) (string, bool) {
	select {
	case msg, ok := <-ch:
		return msg, ok
	default:
		return "", false
	}
}
