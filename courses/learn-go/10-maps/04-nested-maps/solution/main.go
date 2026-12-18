package main

func getNameCounts(names []string) map[rune]map[string]int {
	counts := make(map[rune]map[string]int)
	for _, name := range names {
		runes := []rune(name)
		if len(runes) == 0 {
			continue
		}
		first := runes[0]
		if _, ok := counts[first]; !ok {
			counts[first] = make(map[string]int)
		}
		counts[first][name]++
	}
	return counts
}
