# Curso-30JS-Previsao-Tempo

Projeto **Previsão do Tempo** do [#30ProjetosJavaScript](https://github.com/).

Dashboard responsivo com HTML5, CSS3 e JavaScript Vanilla, consumindo a API pública da [Open-Meteo](https://open-meteo.com/) (sem chave) e bandeiras via [FlagsAPI](https://flagsapi.com/).

## Funcionalidades

- Busca por cidade (Enter ou clique na lupa)
- Temperatura, umidade, vento, descrição e ícone do clima
- Bandeira do país
- Temas visuais dinâmicos conforme o clima (céu limpo, chuva, neve, etc.)
- Painel de erro amigável para cidades inexistentes
- Geolocalização automática ao carregar a página (desafio extra)

## Como usar

1. Abra `index.html` no navegador (ou use um servidor local simples).
2. Digite uma cidade e pressione Enter — **não é necessário cadastrar API Key**.

## Estrutura

```
├── index.html
├── css/
│   └── estilo.css
├── js/
│   └── script.js
└── README.md
```

## Tecnologias

- HTML5 / CSS3 (Glassmorphism)
- JavaScript (fetch, async/await, Geolocation API)
- Open-Meteo (Geocoding + Forecast)
- BigDataCloud (cidade a partir de latitude/longitude na geolocalização)
- FlagsAPI
- Font Awesome
