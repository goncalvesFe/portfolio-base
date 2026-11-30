---
title: CWRU
subtitle: Diagnóstico de falhas em rolamentos com machine learning
description: Estudo de machine learning aplicado ao diagnóstico de falhas em rolamentos de motores elétricos a partir de sinais de vibração, usando o dataset público da Case Western Reserve University.
repository: https://github.com/goncalvesFe/machine-learning-cwru
createdat: 2026-11-22
updatedat: 2026-11-22
tags:
  - projetos
  - machine_learning
---
Site da descrição do projeto:
https://engineering.case.edu/bearingdatacenter

# Apresentação
A seguinte nota se trata da tradução do site acima:

Frequentemente, são necessários experimentos para validar novas tecnologias, teorias e técnicas. Estes experimentos com rolamentos de motores foram iniciados com o objetivo de caracterizar o desempenho do IQ PreAlert, um sistema de avaliação da condição de rolamentos de motores desenvolvido pela Rockwell. Desde essa iniciativa inicial, o programa experimental expandiu-se, passando a oferecer um banco de dados sobre o desempenho de motores que pode ser utilizado para validar e/ou aprimorar diversas técnicas de avaliação da condição de motores. Alguns projetos que utilizaram ou estão utilizando atualmente esse banco de dados incluem: a tecnologia de avaliação da condição Winsnode, técnicas de diagnóstico baseadas em modelos e algoritmos para a determinação da velocidade de motores.

Este site disponibiliza acesso a dados de testes de rolamentos, abrangendo tanto rolamentos em condições normais quanto com defeitos. Os experimentos foram realizados utilizando um motor elétrico da Reliance Electric de 2 hp, e dados de aceleração foram coletados em pontos próximos e distantes dos rolamentos do motor. O diferencial destas páginas é que, para cada experimento, as condições reais de operação do motor, bem como o estado de integridade (ou a presença de defeitos) dos rolamentos, foram cuidadosamente documentados.

Defeitos foram inseridos nos rolamentos do motor por meio de usinagem por descarga elétrica (EDM).

[[EDM - Electrical Discharge Machining]]

Falhas com diâmetros variando de 0,007 a 0,040 polegadas foram introduzidas, separadamente, na pista interna, no elemento rolante (ou seja, na esfera) e na pista externa.

![[Componentes-de-um-rolamento.png]]

Os rolamentos com defeito foram reinstalados no motor de teste, e dados de vibração foram registrados para cargas de 0 a 3 horsepower (com velocidades do motor variando de 1797 a 1720 RPM).

![[CWRU_teststand.jpeg]]

Conforme mostrado na Figura 1 acima, a bancada de testes consiste em um motor de 2 hp (à esquerda), um transdutor de torque (ao centro), um dinamômetro (à direita) e componentes de controle eletrônico (não exibidos). Os rolamentos sob teste sustentam o eixo do motor. Falhas pontuais foram introduzidas nos rolamentos por meio de usinagem por descarga elétrica (EDM), com diâmetros de 7, 14, 21, 28 e 40 mils (1 mil = 0,001 polegada).

Consulte as especificações de falha abaixo para verificar as profundidades das falhas.

[https://engineering.case.edu/bearingdatacenter/fault-specifications](https://engineering.case.edu/bearingdatacenter/fault-specifications)

Foram utilizados rolamentos da marca SKF para as falhas com diâmetros de 7, 14 e 21 mils, enquanto rolamentos equivalentes da marca NTN foram empregados para as falhas de 28 e 40 mils.

As especificações dos rolamentos do lado do acionamento e do lado do ventilador (ou lado não acionado), incluindo a geometria dos rolamentos e as frequências de defeito, estão listadas em especificações dos rolamentos abaixo.

[https://engineering.case.edu/bearingdatacenter/bearing-information](https://engineering.case.edu/bearingdatacenter/bearing-information)

Os dados de vibração foram coletados por meio de [[Acelerômetro]], fixados à carcaça com bases magnéticas. Os acelerômetros foram posicionados na parte superior (posição de "12 horas") tanto no lado do acionamento quanto no lado do ventilador da carcaça do motor. Em alguns experimentos, um acelerômetro também foi fixado à placa de base de suporte do motor. Os sinais de vibração foram coletados utilizando um gravador DAT de 16 canais e posteriormente processados em ambiente Matlab. Todos os arquivos de dados estão no formato Matlab (.mat). Os dados digitais foram coletados a uma taxa de 12.000 amostras por segundo; adicionalmente, para a análise de falhas nos rolamentos do lado do acionamento, os dados foram coletados a uma taxa de 48.000 amostras por segundo. Informações sobre velocidade e potência foram obtidas por meio de um transdutor de torque/encoder e registradas manualmente.

Defeitos na pista externa são falhas estacionárias; portanto, a posição do defeito em relação à zona de carga do rolamento exerce um impacto direto na resposta vibratória do sistema motor/rolamento. Com o objetivo de quantificar esse efeito, foram realizados experimentos tanto nos rolamentos do lado do ventilador quanto nos do lado do acionamento, considerando defeitos na pista externa localizados nas posições de 3 horas (diretamente na zona de carga), 6 horas (ortogonal à zona de carga) e 12 horas.

# Os dados
## Normal Base Line Data

| Motor Load (HP) | Approx. Motor Speed (rpm) | Normal Base Line Data |
| --------------- | ------------------------- | --------------------- |
| 0               | 1797                      | 97.mat                |
| 1               | 1772                      | 98.mat                |
| 2               | 1750                      | 99.mat                |
| 3               | 1730                      | 100.mat               |

### Primeiras linhas dos arquivos

Extraído com o script `scripts/inspect_data.py` do repositório (lê os `.mat` em Python com `scipy.io.loadmat`, sem precisar de Matlab). Cada coluna é o sinal de um acelerômetro ao longo do tempo:

- `DE` = Drive End (lado do acionamento)
- `FE` = Fan End (lado do ventilador)
- `BA` = Base (placa de base do motor; não aparece nos dados normais)

A rotação (RPM) vem como um valor escalar separado dentro do arquivo.

Observações sobre inconsistências encontradas:

- `98.mat` não contém a variável de RPM.
- `99.mat` contém também os sinais do `98.mat` (`X098_*`), além dos seus próprios (`X099_*`), e uma variável solta `ans = 1`. Ao montar o dataset, usar apenas as colunas com o número do próprio arquivo.
- O RPM registrado no `100.mat` (1725) difere do valor aproximado da tabela (1730).

#### 97.mat

- Caminho: `normal-base-line-data/97.mat`
- Amostras: 243938
- Escalares: `X097RPM` = 1796

| | X097_DE_time | X097_FE_time |
|---|---|---|
| 0 | 0.053197 | 0.145667 |
| 1 | 0.088662 | 0.097796 |
| 2 | 0.099718 | 0.054856 |
| 3 | 0.058621 | 0.036982 |
| 4 | -0.004590 | 0.054445 |

#### 98.mat

- Caminho: `normal-base-line-data/98.mat`
- Amostras: 483903
- Escalares: nenhum

| | X098_DE_time | X098_FE_time |
|---|---|---|
| 0 | 0.046104 | 0.023216 |
| 1 | -0.037134 | 0.081155 |
| 2 | -0.089496 | 0.095331 |
| 3 | -0.084906 | 0.091016 |
| 4 | -0.038594 | 0.038625 |

#### 99.mat

- Caminho: `normal-base-line-data/99.mat`
- Amostras: 485063 (as colunas `X098_*` têm 483903; o restante fica vazio)
- Escalares: `ans` = 1

| | X098_DE_time | X098_FE_time | X099_DE_time | X099_FE_time |
|---|---|---|---|---|
| 0 | 0.046104 | 0.023216 | 0.064254 | 0.038625 |
| 1 | -0.037134 | 0.081155 | 0.063002 | 0.096769 |
| 2 | -0.089496 | 0.095331 | -0.004381 | 0.127382 |
| 3 | -0.084906 | 0.091016 | -0.035882 | 0.144640 |
| 4 | -0.038594 | 0.038625 | -0.023991 | 0.086702 |

#### 100.mat

- Caminho: `normal-base-line-data/100.mat`
- Amostras: 485643
- Escalares: `X100RPM` = 1725

| | X100_DE_time | X100_FE_time |
|---|---|---|
| 0 | 0.014603 | 0.192922 |
| 1 | 0.054449 | 0.164364 |
| 2 | 0.107646 | 0.090811 |
| 3 | 0.133722 | 0.086496 |
| 4 | 0.112652 | 0.099235 |

## Dados de falha
asterisco = Data not available

### 12k-drive-end-bearing-fault-data

|Fault Diameter|Motor Load (HP)|Approx. Motor Speed (rpm)|Inner Race|Ball|OuterRace - Centered @6:00|OuterRace - Centered @3:00|OuterRace - Centered @12:00|
|---|---|---|---|---|---|---|---|
|0.007”|0|1797|105.mat|118.mat|130.mat|144.mat|156.mat|
||1|1772|106.mat|119.mat|131.mat|145.mat|158.mat|
||2|1750|107.mat|120.mat|132.mat|146.mat|159.mat|
||3|1730|108.mat|121.mat|133.mat|147.mat|160.mat|
|0.014”|0|1797|169.mat|185.mat|197.mat|*|*|
||1|1772|170.mat|186.mat|198.mat|*|*|
||2|1750|171.mat|187.mat|199.mat|*|*|
||3|1730|172.mat|188.mat|200.mat|*|*|
|0.021”|0|1797|209.mat|222.mat|234.mat|246.mat|258.mat|
||1|1772|210.mat|223.mat|235.mat|247.mat|259.mat|
||2|1750|211.mat|224.mat|236.mat|248.mat|260.mat|
||3|1730|212.mat|225.mat|237.mat|249.mat|261.mat|
|0.028”|0|1797|3001.mat|3005.mat|*|*|*|
||1|1772|3002.mat|3006.mat|*|*|*|
||2|1750|3003.mat|3007.mat|*|*|*|
||3|1730|3004.mat|3008.mat|*|*|*|

#### Primeiras linhas dos arquivos

Arquivos baixados até agora: falhas de 0.007” com carga 0 HP (uma por tipo de falha). Diferente dos dados normais, estes têm também o sinal da base (`BA`).

##### 105.mat (Inner Race)

- Caminho: `fault-data/12k-drive-end-bearing-fault-data/105.mat`
- Amostras: 121265
- Escalares: `X105RPM` = 1797

| | X105_DE_time | X105_FE_time | X105_BA_time |
|---|---|---|---|
| 0 | -0.083004 | -0.402075 | 0.064661 |
| 1 | -0.195734 | -0.004725 | -0.023096 |
| 2 | 0.233419 | -0.106631 | -0.088522 |
| 3 | 0.103958 | -0.074169 | -0.093632 |
| 4 | -0.181115 | 0.208947 | -0.076491 |

##### 118.mat (Ball)

- Caminho: `fault-data/12k-drive-end-bearing-fault-data/118.mat`
- Amostras: 122571
- Escalares: `X118RPM` = 1796

| | X118_DE_time | X118_FE_time | X118_BA_time |
|---|---|---|---|
| 0 | -0.002761 | -0.247162 | 0.015532 |
| 1 | -0.096324 | 0.142791 | 0.016940 |
| 2 | 0.113705 | 0.003287 | -0.036455 |
| 3 | 0.257297 | -0.106836 | -0.044744 |
| 4 | -0.058314 | 0.136011 | 0.007726 |

##### 130.mat (Outer Race @6:00)

- Caminho: `fault-data/12k-drive-end-bearing-fault-data/130.mat`
- Amostras: 121991
- Escalares: `X130RPM` = 1796

| | X130_DE_time | X130_FE_time | X130_BA_time |
|---|---|---|---|
| 0 | 0.008528 | -0.407005 | -0.000040 |
| 1 | 0.423550 | 0.262776 | 0.069329 |
| 2 | 0.012995 | 0.495145 | 0.030661 |
| 3 | -0.265175 | -0.423442 | -0.037461 |
| 4 | 0.237155 | -0.307155 | -0.116165 |

##### 144.mat (Outer Race @3:00)

- Caminho: `fault-data/12k-drive-end-bearing-fault-data/144.mat`
- Amostras: 122281
- Escalares: `X144RPM` = 1797

| | X144_DE_time | X144_FE_time | X144_BA_time |
|---|---|---|---|
| 0 | -0.169339 | 0.122040 | 0.085746 |
| 1 | -0.040609 | 0.213673 | 0.056292 |
| 2 | 0.365073 | 0.188196 | 0.073634 |
| 3 | 0.186394 | 0.112178 | 0.051061 |
| 4 | -0.492585 | 0.009656 | -0.032753 |

##### 156.mat (Outer Race @12:00)

- Caminho: `fault-data/12k-drive-end-bearing-fault-data/156.mat`
- Amostras: 122281
- Escalares: `X156RPM` = 1797

| | X156_DE_time | X156_FE_time | X156_BA_time |
|---|---|---|---|
| 0 | -0.102009 | 0.105398 | 0.022815 |
| 1 | 0.067248 | 0.050747 | -0.023096 |
| 2 | 0.005035 | 0.107042 | -0.008007 |
| 3 | 0.001137 | 0.054651 | 0.034121 |
| 4 | 0.052791 | -0.049925 | -0.020280 |


### 48k-drive-end-bearing-fault-data

### 12k-fan-end-bearing-fault-data