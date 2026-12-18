package main

func primesUpTo(max int) []int {
	primes := []int{}
	for n := 2; n <= max; n++ {
		if n == 2 {
			primes = append(primes, n)
			continue
		}
		if n%2 == 0 {
			continue
		}
		isPrime := true
		for d := 3; d*d <= n; d += 2 {
			if n%d == 0 {
				isPrime = false
				break
			}
		}
		if isPrime {
			primes = append(primes, n)
		}
	}
	return primes
}
