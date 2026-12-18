package main

func safeRun(fn func()) (err error) {
	fn()
	return nil
}
