package main

func processItems(items []string, transform func(string) string) []string {
	ch := make(chan string)

	go func() {
		for _, item := range items {
			ch <- transform(item)
		}
	}()

	results := make([]string, 0, len(items))
	for range items {
		results = append(results, <-ch)
	}
	return results
}
