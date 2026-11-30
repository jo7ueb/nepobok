---
schema_version: 2
id: derivative
title: 導関数
summary: 関数の局所的な変化率を表す。
kind: concept
domains: [mathematics]
aliases: [微分係数, derivative]
concept:
  definition: |-
    差分商の極限として定義される関数の局所的な変化率。
  significance: |-
    局所的な傾きを捉え、勾配降下法などで利用できる。
  scope: |-
    差分商の極限が存在する点で定義される。
provenance:
  initial_creation: ai
  human_contribution: false
  ai_contributors:
    - tool: ChatGPT
      model: GPT-6.2
---
<a id="definition"></a>

## 定義

関数 $f$ の点 $x$ における微分係数は、極限が存在するとき

$$
f'(x)=\lim_{h\to0}\frac{f(x+h)-f(x)}{h}
$$

である。$h$ は入力の変化量、分子は出力の変化量であり、局所的な傾きを表す。例えば $f(x)=x^2$ なら $f'(x)=2x$ となる。
