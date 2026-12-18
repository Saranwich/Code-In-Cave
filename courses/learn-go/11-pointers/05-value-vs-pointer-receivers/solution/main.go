package main

type counter struct {
	count int
}

func (c *counter) increment() {
	c.count++
}

func (c counter) value() int {
	return c.count
}
