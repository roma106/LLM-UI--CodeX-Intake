package entities

type Question struct {
	Prompt string `json:"prompt"`
}

type Answer struct {
	Type  string `json:"type"`
	Delta string `json:"delta"`
}
