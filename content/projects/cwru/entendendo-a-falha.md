---
title: Entendendo a falha
description: Como uma falha em rolamento aparece no sinal de vibração, explicada pela modulação em amplitude.
order: 2
---
Aqui vou colocar a tradução dos seguintes artigos que explicam o que ocorre durante a falha:

[https://www.mdpi.com/2076-3417/10/20/7302](https://www.mdpi.com/2076-3417/10/20/7302)

## Resumo

Este artigo apresenta um tutorial baseado em MATLAB para a realização de diagnóstico de falhas em rolamentos. Embora tenham ocorrido muitos avanços nesta área, não foram encontrados estudos que abordem aspectos tutoriais voltados a auxiliar engenheiros na compreensão dos conceitos e na implementação prática por conta própria. Três das técnicas mais comuns — o modelo autorregressivo, a curtose espectral e a análise de envelope — foram selecionadas para demonstrar o processo de diagnóstico de rolamentos. Utiliza-se um sinal simulado para facilitar a compreensão das características de um sinal de falha e orientar o processo rumo à sua identificação. Em seguida, as técnicas são aplicadas a dois conjuntos de dados reais para demonstrar suas aplicações práticas: um obtido pelos próprios autores e outro proveniente da Case Western Reserve University, que é reconhecida como uma referência padrão para o teste de algoritmos de diagnóstico.

## 1. Introdução

O Gerenciamento de Saúde e Prognóstico (PHM) busca estender a vida útil de sistemas e evitar falhas inesperadas. Ele é dividido em três etapas: **processamento de sinais** (extrair características, ou _features_, de sinais ruidosos como vibração), **diagnóstico** (detectar a falha, sua localização e gravidade) e **prognóstico** (estimar a Vida Útil Remanescente, RUL). O prognóstico é a etapa mais importante, mas depende da qualidade das duas anteriores.

Os rolamentos merecem atenção especial: são amplamente usados e costumam originar outras falhas. Por exemplo, respondem por cerca de 70% das falhas em caixas de engrenagens e de 21% a 70% das falhas em geradores de turbinas eólicas. Há muitos artigos de revisão sobre o tema, mas quase nenhum de caráter tutorial. A exceção, o trabalho de Randall e Antoni, é pouco didático para iniciantes.

O artigo se propõe a preencher essa lacuna com um tutorial em MATLAB focado em três técnicas:

- **Análise de envelope**: a mais comum e consolidada. Identifica a falha e sua localização comparando o espectro do envelope com as frequências de falha.
- **Curtose espectral** e **modelo autorregressivo**: usados antes da análise de envelope para filtrar o ruído de ressonância e os sinais de outros componentes (engrenagens, motores) que mascaram o sinal do rolamento.

As técnicas são demonstradas primeiro com sinais simulados e depois com dados reais: um conjunto dos próprios autores e o da Case Western Reserve University (referência padrão).

**Organização do artigo:** Seção 2: teoria e procedimentos de diagnóstico · Seção 3: diagnóstico com dados simulados · Seções 4 e 5: diagnóstico com dados reais · Seção 6: conclusões.

## 2. Diagnósticos dos rolamentos

Esta seção explica o sinal de falha como uma **modulação em amplitude (AM)** e gera um sinal simulado, que será usado para aplicar o procedimento de diagnóstico na seção seguinte.

### 2.1 Sinal de falha dado pela Modulação de Amplitude

Quando um elemento rolante passa por um defeito localizado na pista interna ou externa, surge um impacto. Esse impacto se repete periodicamente em uma das **frequências características de falha** do rolamento:

- **BPFO**: frequência de passagem da esfera na pista externa
- **BPFI**: frequência de passagem da esfera na pista interna
- **FTF**: frequência fundamental do trem (gaiola)
- **BSF**: frequência de rotação da esfera

$$
BPFO = \frac{n \cdot f_s}{2} \left\{ 1 + \frac{d}{D} \cos(\alpha) \right\}
$$

$$
BPFI = \frac{n \cdot f_s}{2} \left\{ 1 - \frac{d}{D} \cos(\alpha) \right\}
$$

$$
FTF = \frac{f_s}{2} \left\{ 1 - \frac{d}{D} \cos(\alpha) \right\}
$$

$$
BSF = \frac{D \cdot f_s}{d} \left\{ 1 - \left( \frac{d}{D} \cos(\alpha) \right)^2 \right\}
$$

onde $D$ é o diâmetro primitivo, $d$ o diâmetro da esfera, $\alpha$ o ângulo de contato, $n$ o número de elementos rolantes e $f_s$ a velocidade de rotação (Hz).

> **Observação sobre a BSF:** na forma clássica (Randall e Antoni, 2011), a frequência de rotação da esfera é $BSF = \frac{D \cdot f_s}{2d} \left\{ 1 - \left( \frac{d}{D} \cos(\alpha) \right)^2 \right\}$. A fórmula acima não tem o fator 2 no denominador, ou seja, vale o dobro: é a frequência em que um **defeito na esfera** se manifesta, porque a cada rotação ela bate nas duas pistas (interna e externa). Por isso a falha de esfera aparece em $2 \times BSF$.

Cada impacto excita as **frequências de ressonância** do rolamento, que são muito mais altas. O resultado é uma oscilação (_ringing_) que decai exponencialmente e se repete na frequência de falha (Figura 1).

![[rolamento-sinal-falha.jpg]]

Matematicamente, isso é uma **modulação em amplitude**. O sinal de falha é o **modulador** e a ressonância é a **portadora**: a amplitude da portadora varia conforme o sinal de falha (Figura 2):

$$
x(t) = \left[ 1 + f(t) \right] \times r(t) = \left\{ 1 + M \sin(2\pi f_f t) \right\} A \cos(2\pi f_r t)
$$

onde $f(t)$ é o sinal de falha (amplitude $M$, frequência $f_f$) e $r(t)$ é a ressonância (amplitude $A$, frequência $f_r$). Expandindo:

$$
x(t) = A \cos(2\pi f_r t) + \frac{A \cdot M}{2} \left[ \sin 2\pi(f_r + f_f)t - \sin 2\pi(f_r - f_f)t \right]
$$

Ou seja, o espectro AM tem **três componentes**: um pico em $f_r$ (amplitude $A$) e duas **bandas laterais** em $f_r \pm f_f$ (amplitude $A \cdot M/2$).

> **Ideia central:** no espectro, a falha de um rolamento aparece como bandas laterais em torno da frequência de ressonância, espaçadas pela frequência de falha. Para diagnosticar, é preciso recuperar o sinal modulador (a falha) a partir do sinal AM. Isso é feito pela **análise de envelope**, uma técnica de demodulação.

![[modulacao-aplitude.png]]

#### Por que não basta procurar as bandas laterais no espectro

O modelo AM acima supõe impactos **perfeitamente periódicos**, mas na prática isso não acontece. Os elementos rolantes deslizam um pouco, e o intervalo entre impactos varia aleatoriamente cerca de **1–2%**. Esse pequeno desvio "borra" os harmônicos e as bandas laterais, principalmente em altas frequências (justamente na região da ressonância). Por isso, procurar as bandas laterais direto no espectro bruto costuma falhar. A análise de envelope resolve isso: depois da demodulação, as frequências de falha ficam nítidas em baixas frequências, onde o borramento é pequeno.

#### Modulações adicionais conforme o local da falha

Além da frequência de falha, a posição do defeito em relação à **zona de carga** do rolamento cria modulações extras, que ajudam a identificar o tipo de falha no espectro de envelope:

| Local da falha | Comportamento | O que aparece no espectro de envelope |
|---|---|---|
| **Pista externa** | Fica parada; o defeito está sempre na mesma posição em relação à carga | BPFO e seus harmônicos, normalmente sem bandas laterais |
| **Pista interna** | Gira com o eixo; o defeito entra e sai da zona de carga a cada volta | BPFI e harmônicos com bandas laterais em $\pm f_s$ (frequência do eixo) |
| **Esfera** | Gira junto com a gaiola; o defeito entra e sai da zona de carga na rotação da gaiola | $2 \times BSF$ e harmônicos com bandas laterais em $\pm FTF$ |

Essa tabela é útil para interpretar os dados da CWRU, que têm exatamente esses três tipos de falha (Inner Race, Ball e Outer Race).

### 2.2 Simulação do sinal de falha

Para se aproximar de um sinal real, os autores montam um sinal virtual em MATLAB (Apêndice A), somando os componentes abaixo:

| Componente | Expressão | Parâmetros | Representa |
|---|---|---|---|
| $x_1(t)$ | $A \cdot e^{-\alpha t'}$, com $t' = \mathrm{mod}(t, 1/f_f)$ | $A = 5$, $\alpha = 75{,}4$, $f_f = 10$ Hz | Impactos periódicos da falha (o `mod` faz o impulso se repetir) |
| $x_2(t)$ | $\sin(2\pi f_r t)$ | $f_r = 600$ Hz | Ressonância do rolamento (portadora) |
| $x_3(t)$ | $x_1(t) \cdot x_2(t)$ | — | Sinal modulado (AM) |
| $x_4(t)$ | $2\sin(2\pi f_d t)$ | $f_d = 13$ Hz | Sinais discretos de outros componentes (engrenagens, eixos) |
| $x_5(t)$ | $\mathcal{N}(0, \sigma^2)$ | $\sigma^2 = 0{,}5^2$ | Ruído branco gaussiano |

- A FFT de $x_1$ mostra o pico fundamental em 10 Hz (amplitude 1,0) e seus harmônicos.
- A FFT de $x_3$ mostra as bandas laterais em torno de 600 Hz (Figura 3).

![[simulacao-sinal-falha.png]]

O **sinal bruto** final é $x(t) = x_3(t) + x_4(t) + x_5(t)$ (Figura 4). No tempo, quem domina é a senoide de 13 Hz. No espectro, a região em torno de 600 Hz contém a portadora e as bandas laterais da falha. A amplitude do sinal discreto é 2, contra 0,6 do sinal AM, então **a falha fica encoberta** pela portadora, pelos outros componentes e pelo ruído.

Isso corresponde ao que acontece na prática. Os sinais de eixo e engrenagens costumam ser bem mais fortes que o de um rolamento defeituoso: as ordens de grandeza típicas são **0,1 g** (rotação do eixo), **10 g** (engrenamento) e **0,001 g** (falha no rolamento). Por isso, filtrar o sinal antes da análise de envelope é essencial.
