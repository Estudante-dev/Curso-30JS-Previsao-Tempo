/**
 * Dashboard de Previsão do Tempo
 * API: Open-Meteo (sem chave) + FlagsAPI
 */

const urlGeocodificacao = "https://geocoding-api.open-meteo.com/v1/search";
const urlGeocodificacaoPorLatitudeLongitude =
  "https://api.bigdatacloud.net/data/reverse-geocode-client";
const urlBaseClima = "https://api.open-meteo.com/v1/forecast";
const urlBandeira = "https://flagsapi.com";

const formularioBusca = document.getElementById("formularioBusca");
const campoCidade = document.getElementById("campoCidade");
const painelClima = document.getElementById("painelClima");
const painelErro = document.getElementById("painelErro");
const painelCarregando = document.getElementById("painelCarregando");
const nomeCidade = document.getElementById("nomeCidade");
const bandeiraPais = document.getElementById("bandeiraPais");
const temperaturaAtual = document.getElementById("temperaturaAtual");
const descricaoClima = document.getElementById("descricaoClima");
const iconeClima = document.getElementById("iconeClima");
const umidade = document.getElementById("umidade");
const velocidadeVento = document.getElementById("velocidadeVento");
const tituloErro = document.getElementById("tituloErro");
const mensagemErro = document.getElementById("mensagemErro");

/**
 * Códigos WMO da Open-Meteo → descrição, tema e ícone.
 */
const mapaCodigosClima = {
  0: { descricao: "Céu limpo", tema: "clear", icone: "fa-sun" },
  1: { descricao: "Principalmente limpo", tema: "clear", icone: "fa-cloud-sun" },
  2: { descricao: "Parcialmente nublado", tema: "clouds", icone: "fa-cloud-sun" },
  3: { descricao: "Nublado", tema: "clouds", icone: "fa-cloud" },
  45: { descricao: "Neblina", tema: "fog", icone: "fa-smog" },
  48: { descricao: "Neblina com geada", tema: "fog", icone: "fa-smog" },
  51: { descricao: "Garoa leve", tema: "drizzle", icone: "fa-cloud-rain" },
  53: { descricao: "Garoa moderada", tema: "drizzle", icone: "fa-cloud-rain" },
  55: { descricao: "Garoa intensa", tema: "drizzle", icone: "fa-cloud-showers-heavy" },
  56: { descricao: "Garoa gelada leve", tema: "drizzle", icone: "fa-cloud-rain" },
  57: { descricao: "Garoa gelada intensa", tema: "drizzle", icone: "fa-cloud-showers-heavy" },
  61: { descricao: "Chuva fraca", tema: "rain", icone: "fa-cloud-rain" },
  63: { descricao: "Chuva moderada", tema: "rain", icone: "fa-cloud-showers-heavy" },
  65: { descricao: "Chuva forte", tema: "rain", icone: "fa-cloud-showers-heavy" },
  66: { descricao: "Chuva gelada leve", tema: "rain", icone: "fa-cloud-rain" },
  67: { descricao: "Chuva gelada forte", tema: "rain", icone: "fa-cloud-showers-heavy" },
  71: { descricao: "Neve fraca", tema: "snow", icone: "fa-snowflake" },
  73: { descricao: "Neve moderada", tema: "snow", icone: "fa-snowflake" },
  75: { descricao: "Neve intensa", tema: "snow", icone: "fa-snowflake" },
  77: { descricao: "Grãos de neve", tema: "snow", icone: "fa-snowflake" },
  80: { descricao: "Pancadas de chuva fracas", tema: "rain", icone: "fa-cloud-sun-rain" },
  81: { descricao: "Pancadas de chuva moderadas", tema: "rain", icone: "fa-cloud-showers-heavy" },
  82: { descricao: "Pancadas de chuva violentas", tema: "rain", icone: "fa-cloud-showers-heavy" },
  85: { descricao: "Pancadas de neve fracas", tema: "snow", icone: "fa-snowflake" },
  86: { descricao: "Pancadas de neve intensas", tema: "snow", icone: "fa-snowflake" },
  95: { descricao: "Tempestade", tema: "thunderstorm", icone: "fa-cloud-bolt" },
  96: { descricao: "Tempestade com granizo leve", tema: "thunderstorm", icone: "fa-cloud-bolt" },
  99: { descricao: "Tempestade com granizo forte", tema: "thunderstorm", icone: "fa-cloud-bolt" },
};

/**
 * Remove espaços extras e padroniza a entrada do usuário.
 */
function normalizarCidade(texto) {
  return texto.trim().replace(/\s+/g, " ");
}

/**
 * Interpreta o weather_code da Open-Meteo.
 */
function interpretarCodigoClima(codigo) {
  return (
    mapaCodigosClima[codigo] || {
      descricao: "Condição indefinida",
      tema: "padrao",
      icone: "fa-cloud",
    }
  );
}

/**
 * Alterna a visibilidade dos painéis da interface.
 */
function atualizarVisibilidadePainel({ clima = false, erro = false, carregando = false } = {}) {
  painelClima.classList.toggle("oculto", !clima);
  painelErro.classList.toggle("oculto", !erro);
  painelCarregando.classList.toggle("oculto", !carregando);
}

/**
 * Exibe o painel de erro com título e mensagem personalizados.
 */
function exibirPainelErro(titulo, mensagem) {
  tituloErro.textContent = titulo;
  mensagemErro.textContent = mensagem;
  atualizarVisibilidadePainel({ erro: true });
  aplicarTemaClima(null);
}

/**
 * Aplica a classe de tema visual no body.
 */
function aplicarTemaClima(tema) {
  const temasConhecidos = [
    "clear",
    "clouds",
    "rain",
    "drizzle",
    "thunderstorm",
    "snow",
    "mist",
    "fog",
  ];

  const temaNormalizado = (tema || "").toLowerCase();
  const classeTema = temasConhecidos.includes(temaNormalizado)
    ? `tema-${temaNormalizado}`
    : "tema-padrao";

  document.body.className = classeTema;
}

/**
 * Monta a URL de geocodificação (cidade → coordenadas).
 */
function montarUrlGeocodificacao(cidade) {
  const parametros = new URLSearchParams({
    name: cidade,
    count: "1",
    language: "pt",
    format: "json",
  });

  return `${urlGeocodificacao}?${parametros.toString()}`;
}

/**
 * Monta a URL que transforma latitude/longitude no nome da cidade.
 */
function montarUrlGeocodificacaoPorLatitudeLongitude(latitude, longitude) {
  const parametros = new URLSearchParams({
    latitude: String(latitude),
    longitude: String(longitude),
    localityLanguage: "pt",
  });

  return `${urlGeocodificacaoPorLatitudeLongitude}?${parametros.toString()}`;
}

/**
 * Monta a URL do clima atual na Open-Meteo.
 */
function montarUrlClima(latitude, longitude) {
  const parametros = new URLSearchParams({
    latitude: String(latitude),
    longitude: String(longitude),
    current: "temperature_2m,relative_humidity_2m,weather_code,wind_speed_10m",
    wind_speed_unit: "kmh",
    timezone: "auto",
  });

  return `${urlBaseClima}?${parametros.toString()}`;
}

/**
 * Faz uma requisição JSON genérica com tratamento de erro de rede/HTTP.
 */
async function buscarJson(url) {
  const resposta = await fetch(url);

  if (!resposta.ok) {
    const erro = new Error("Falha ao consultar a API");
    erro.codigo = resposta.status;
    throw erro;
  }

  return resposta.json();
}

/**
 * Busca a primeira cidade correspondente ao nome digitado.
 */
async function buscarLocalizacaoPorCidade(cidade) {
  const dados = await buscarJson(montarUrlGeocodificacao(cidade));

  if (!dados.results || dados.results.length === 0) {
    const erro = new Error("Cidade não encontrada");
    erro.codigo = 404;
    throw erro;
  }

  const local = dados.results[0];

  return {
    nome: local.name,
    codigoPais: local.country_code,
    latitude: local.latitude,
    longitude: local.longitude,
  };
}

/**
 * Obtém o nome da cidade a partir das coordenadas.
 */
async function buscarLocalizacaoPorCoordenadas(latitude, longitude) {
  const dados = await buscarJson(
    montarUrlGeocodificacaoPorLatitudeLongitude(latitude, longitude)
  );
  const nome = dados.locality || dados.city || "Sua localização";

  return {
    nome,
    codigoPais: dados.countryCode || "",
    latitude,
    longitude,
  };
}

/**
 * Busca as condições climáticas atuais para as coordenadas.
 */
async function buscarDadosClima(latitude, longitude) {
  const dados = await buscarJson(montarUrlClima(latitude, longitude));

  if (!dados.current) {
    const erro = new Error("Dados climáticos indisponíveis");
    erro.codigo = 500;
    throw erro;
  }

  return dados.current;
}

/**
 * Atualiza o ícone Font Awesome conforme o clima.
 */
function atualizarIconeClima(classeIcone, descricao) {
  iconeClima.className = `icone-clima fa-solid ${classeIcone}`;
  iconeClima.setAttribute("aria-label", descricao);
  iconeClima.setAttribute("title", descricao);
}

/**
 * Preenche o painel com localização + dados climáticos.
 */
function exibirDadosClima(localizacao, climaAtual) {
  const interpretacao = interpretarCodigoClima(climaAtual.weather_code);

  nomeCidade.textContent = localizacao.nome;

  if (localizacao.codigoPais) {
    bandeiraPais.src = `${urlBandeira}/${localizacao.codigoPais}/flat/64.png`;
    bandeiraPais.alt = `Bandeira de ${localizacao.codigoPais}`;
    bandeiraPais.classList.remove("oculto");
  } else {
    bandeiraPais.removeAttribute("src");
    bandeiraPais.alt = "";
    bandeiraPais.classList.add("oculto");
  }

  temperaturaAtual.textContent = `${Math.round(climaAtual.temperature_2m)}°C`;
  descricaoClima.textContent = interpretacao.descricao;
  atualizarIconeClima(interpretacao.icone, interpretacao.descricao);

  umidade.textContent = `${Math.round(climaAtual.relative_humidity_2m)}%`;
  velocidadeVento.textContent = `${Math.round(climaAtual.wind_speed_10m)} km/h`;

  aplicarTemaClima(interpretacao.tema);
  atualizarVisibilidadePainel({ clima: true });
}

/**
 * Fluxo principal de consulta por nome de cidade.
 */
async function consultarClimaPorCidade(cidadeDigitada) {
  const cidade = normalizarCidade(cidadeDigitada);

  if (!cidade) return;

  atualizarVisibilidadePainel({ carregando: true });
  aplicarTemaClima(null);

  try {
    const localizacao = await buscarLocalizacaoPorCidade(cidade);
    const climaAtual = await buscarDadosClima(localizacao.latitude, localizacao.longitude);
    exibirDadosClima(localizacao, climaAtual);
  } catch (erro) {
    console.error("Erro ao buscar clima:", erro);

    if (erro.codigo === 404) {
      exibirPainelErro(
        "Cidade não encontrada!",
        "Verifique o nome digitado e tente novamente."
      );
      return;
    }

    exibirPainelErro(
      "Não foi possível obter o clima",
      "Confira sua conexão com a internet e tente de novo."
    );
  }
}

/**
 * Consulta o clima a partir da localização atual do usuário.
 */
async function consultarClimaPorCoordenadas(latitude, longitude) {
  atualizarVisibilidadePainel({ carregando: true });

  try {
    const [localizacao, climaAtual] = await Promise.all([
      buscarLocalizacaoPorCoordenadas(latitude, longitude),
      buscarDadosClima(latitude, longitude),
    ]);

    exibirDadosClima(localizacao, climaAtual);
    campoCidade.value = localizacao.nome;
  } catch (erro) {
    console.error("Erro ao buscar clima por coordenadas:", erro);
    atualizarVisibilidadePainel();
  }
}

/**
 * Solicita permissão de geolocalização ao carregar a página.
 */
function obterLocalizacaoAtual() {
  if (!("geolocation" in navigator)) {
    console.warn("Geolocalização não suportada neste navegador.");
    return;
  }

  navigator.geolocation.getCurrentPosition(
    (posicao) => {
      const { latitude, longitude } = posicao.coords;
      consultarClimaPorCoordenadas(latitude, longitude);
    },
    (erro) => {
      console.info("Geolocalização não autorizada ou indisponível:", erro.message);
    },
    {
      enableHighAccuracy: false,
      timeout: 10000,
      maximumAge: 300000,
    }
  );
}

formularioBusca.addEventListener("submit", (evento) => {
  evento.preventDefault();
  consultarClimaPorCidade(campoCidade.value);
});

window.addEventListener("load", obterLocalizacaoAtual);
