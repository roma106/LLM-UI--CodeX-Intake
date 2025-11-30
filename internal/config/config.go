package config

import (
	"github.com/ilyakaznacheev/cleanenv"
)

type Config struct {
	RestServerPort string `env:"REST_SERVER_PORT" env-default:"8080"`

	LlmToken string `env:"LLM_TOKEN"`
}

func New() (*Config, error) {
	cfg := Config{}
	err := cleanenv.ReadConfig("./config.env", &cfg)
	if err != nil {
		return nil, err
	}
	return &cfg, nil
}
