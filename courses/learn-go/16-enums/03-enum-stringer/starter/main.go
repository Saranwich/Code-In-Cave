package main

type LogLevel int

const (
	LevelDebug LogLevel = iota
	LevelInfo
	LevelWarn
	LevelError
)

func (l LogLevel) String() string {
	// TODO: return "DEBUG", "INFO", "WARN", "ERROR", or "UNKNOWN"
	return ""
}
