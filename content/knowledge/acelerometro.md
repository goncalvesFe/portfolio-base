---
title: Acelerômetro
description: O que é um acelerômetro, como funciona e como é usado para capturar vibração em motores elétricos.
createdat: 2026-11-22
updatedat: 2026-11-22
tags:
  - sensores
  - engenharia
---
**Acelerômetro** é um sensor que mede aceleração (variação de velocidade no tempo), seja linear ou angular.

Ele detecta mudanças de movimento, vibração, inclinação e forças de inércia. A maioria dos acelerômetros modernos são MEMS (Micro-Electro-Mechanical Systems): uma pequena massa suspensa por molas micromecânicas se desloca quando há aceleração, e essa deflexão é convertida em sinal elétrico (capacitive, piezoresistive ou piezoelétrico).

### Como funciona (visão geral)
- Em repouso, ele mede a gravidade (≈ 9,81 m/s²).
- Quando o objeto acelera, a massa interna “atrasa” em relação à estrutura do sensor.
- O deslocamento é transformado em tensão ou corrente proporcional à aceleração.
- Sensores de 1, 2 ou 3 eixos medem nos eixos X, Y e Z.

### Principais aplicações
- **Smartphones e wearables**: detecção de orientação da tela, contagem de passos, reconhecimento de gestos, estabilização de imagem.
- **Automóveis**: airbags (detecção de colisão), controle de estabilidade (ESC), monitoramento de vibração do motor e suspensão.
- **Indústria e manutenção preditiva**: monitoramento de vibração em máquinas rotativas (motores, bombas, ventiladores, compressores).
- **Aeronáutica e drones**: estabilização de voo, medição de vibração estrutural.
- **Medicina**: monitoramento de tremor, atividade física, dispositivos implantáveis.
- **Construção e sismologia**: detecção de vibrações em estruturas e tremores.
- **Eletrônicos de consumo**: joysticks, controles de jogos, estabilização de câmeras.

### Foco: captura de vibração em motores elétricos

Em motores elétricos, o acelerômetro é uma das principais ferramentas de **manutenção preditiva**. A ideia é capturar o “assinatura vibracional” do motor e identificar anomalias antes que virem falha grave.

#### O que ele captura
- Vibração mecânica gerada por:
  - Desbalanceamento do rotor
  - Desalinhamento de eixos
  - Folga em mancais / rolamentos
  - Desgaste de rolamentos (falhas de pista, esferas, gaiola)
  - Problemas elétricos (barras quebradas no rotor, assimetria de campo magnético)
  - Folga mecânica, ressonância, problemas de base

#### Como é usado na prática
1. O acelerômetro (geralmente piezoelétrico ou MEMS industrial) é fixado rigidamente no mancal do motor (ponto de medição padronizado).
2. Ele gera um sinal no domínio do tempo (aceleração × tempo).
3. Esse sinal passa por análise de frequência (FFT – Transformada Rápida de Fourier) para identificar picos em frequências características:
   - 1× rotação → desbalanceamento
   - 2× rotação → desalinhamento
   - Frequências de falha de rolamento (BPFO, BPFI, BSF, FTF)
   - Bandas laterais e harmônicos de barras do rotor
4. Compara-se o espectro atual com um “baseline” (estado saudável) ou com limites de alarme (normas ISO 10816 / ISO 20816).
5. Tendências de aumento de amplitude ou surgimento de novas frequências geram alertas.

#### Vantagens no monitoramento de motores
- Detecta problemas mecânicos e alguns elétricos com bastante antecedência.
- Pode ser instalado de forma permanente (online) ou usado periodicamente (portátil).
- Combinado com outros sensores (corrente, temperatura, ultrassom) aumenta muito a confiabilidade do diagnóstico.
- Permite calcular indicadores como RMS de velocidade, aceleração de pico, envelope de aceleração (muito útil para rolamentos).

#### Cuidados práticos
- A fixação do sensor é crítica (parafuso, base magnética forte ou adesivo). Má fixação gera dados ruins.
- Escolha da faixa de frequência e sensibilidade importa (motores de baixa rotação precisam de boa resposta em baixa frequência; falhas de rolamento exigem altas frequências).
- Vibração sozinha não diagnostica tudo — problemas puramente elétricos ou térmicos podem precisar de análise de corrente ou termografia.

Resumindo: o acelerômetro transforma o movimento/vibração em dado quantificável. Em motores elétricos, ele é o “ouvido” que escuta os primeiros sinais de desgaste mecânico, permitindo trocar rolamentos, balancear ou alinhar antes que o motor queime ou pare de forma inesperada.