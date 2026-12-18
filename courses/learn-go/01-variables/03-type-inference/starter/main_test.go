package main

import "testing"

func TestInferredTypes(t *testing.T) {
	retriesType, latencyType, serviceType, healthyType := inferredTypes()

	if retriesType != "int" {
		t.Errorf("retries type: got %q, want %q", retriesType, "int")
	}
	if latencyType != "float64" {
		t.Errorf("latency type: got %q, want %q", latencyType, "float64")
	}
	if serviceType != "string" {
		t.Errorf("service type: got %q, want %q", serviceType, "string")
	}
	if healthyType != "bool" {
		t.Errorf("healthy type: got %q, want %q", healthyType, "bool")
	}
}
