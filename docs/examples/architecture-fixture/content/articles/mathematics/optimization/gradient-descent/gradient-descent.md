---
schema_version: 2
id: gradient-descent
title: 勾配降下法
summary: 局所的な傾きから目的関数の値を小さくする反復法。
kind: method
domains: [mathematics/optimization, artificial-intelligence/learning]
aliases: [gradient descent, GD]
tags: [数値最適化]
prerequisites: [derivative]
method:
  problem: |-
    目的関数の値を小さくする点を求める。
  principle: |-
    現在の点での導関数を使い、傾きと反対の向きへ反復更新する。
  applicability: |-
    導関数を計算でき、適切なステップ幅を選べる場合。
  limitations: |-
    常に目的関数が減少するとは限らない。
provenance:
  initial_creation: ai
  human_contribution: false
  ai_contributors:
    - tool: ChatGPT
      model: GPT-6.2
---
## 原理

一次元では [導関数](../../calculus/derivative.md#definition) を使い、

$$
x_{k+1}=x_k-\eta f'(x_k)
$$

と更新する。$x_k$ は現在の点、$\eta>0$ はステップ幅である。傾きと反対向きに動くことで目的関数の減少を試みる。適切なステップ幅が必要であり、常に減少するとは限らない。

## 例

$f(x)=x^2$、$\eta=1/4$、$x_0=2$ のとき $x_{k+1}=x_k/2$ となる。

| $k$ | $x_k$ | $f(x_k)$ |
| --- | --- | --- |
| 0 | 2 | 4 |
| 1 | 1 | 1 |
| 2 | 0.5 | 0.25 |

![放物線上で原点に近づく例](figures/descent.svg)

図は上の例を独自に図示したもの。

次のコードはこの例の更新を3回行う検証用サンプルである。

```python
x = 2.0
for _ in range(3):
    x = x - 0.25 * (2 * x)
    print(x)
```

一般の勾配法の参考文献：[@boyd2004convex]（書籍）。

リポジトリ内の [fixtureの説明](../../../../../README.md) も参照。
