---
schema_version: 2
id: bhattacharjee-2021-robust-linear-sample-complexity
title: "Sample Complexity of Robust Linear Classification on Separated Data"
summary: "頑健で正確な分類器が存在しても、その獲得に必要なデータ量は通常分類より多いか。 頑健な解の存在だけでは有限データからの学習の容易さを保証しない。"
kind: work
domains: [artificial-intelligence, mathematics, information-security]
tags: [敵対的頑健性, 文献レビュー]
review:
  motivation: |-
    頑健で正確な分類器が存在しても、その獲得に必要なデータ量は通常分類より多いか。
  insight: |-
    クラスが十分分離された分布を対象として、表現可能性の不足とは異なる統計的な難しさを調べる。
  proposed_method: |-
    線形分類器に関して、標本数に対する通常損失と頑健損失の収束率の上界・下界を解析する。
  validation: |-
    対象となる分布族で、任意のアルゴリズムの期待頑健損失にΩ(d/n)の下界があり、最大マージン法の通常損失はO(1/n)。分離幅が摂動半径より十分大きい条件では頑健損失O(1/n)のアルゴリズムも提示する。
  findings: |-
    頑健な解の存在だけでは有限データからの学習の容易さを保証しない。
  limitations: |-
    線形分類・指定の分布族・p>1のLpノルムが対象。dとnの範囲、分離の定量条件、下界の量化は本文精査が必要。
reviewed_works: [bhattacharjee2021sample-complexity]
provenance:
  initial_creation: ai
  human_contribution: false
  ai_contributors:
    - tool: ChatGPT
      model: GPT-6.2
---

## 頑健な分類器が存在しても、それを学べるとは限らない

[@bhattacharjee2021sample-complexity] が扱うのは、モデルに十分な表現能力があるにもかかわらず、有限標本から頑健な解を推定する難しさである。クラス間の重なりによって頑健性と通常精度が両立しない設定とは異なる。

## 標本複雑性という問い

分類器を $h$、分布を $\mathcal D$、摂動半径を $r$ とすると、通常の0–1誤差と頑健誤差は次のように区別できる。

$$
L(h)=\Pr_{(x,y)\sim\mathcal D}[h(x)\ne y]
$$

$$
L_r(h)=\Pr_{(x,y)\sim\mathcal D}[\exists z:\|z-x\|_p\le r,\ h(z)\ne y].
$$

後者は標本の近傍全体での正答を要求する。線形分類で $h(x)=\mathrm{sign}(w^\top x+b)$ なら、正答だけでなく符号付きマージンが $r\|w\|_q$ より大きいことが十分条件となる（$q$ は双対ノルムの指数）。

例えば二次元の点を縦の直線で分けられる場合でも、直線を傾けた多数の分類器が訓練点を全て分類できることがある。頑健性を要求すると許される傾きの範囲は狭くなる。有限標本ではどの傾きが未知点でも適切かを判断するための情報が不足し得る。

## 論文の結果を読む

[会議掲載ページ](https://proceedings.mlr.press/v139/bhattacharjee21a.html) が示すのは、線形分類における期待誤差の標本数依存性である。

| 条件 | 通常誤差 | 頑健誤差 |
|---|---|---|
| 頑健な分類器が存在する特定の分布族 | 最大マージン法で $O(1/n)$ | 任意の学習法に対する下界 $\Omega(d/n)$ |
| クラス間分離が摂動半径より十分大きい設定 | — | 提案法で $O(1/n)$ |

$n$ は標本数、$d$ は入力次元。下界はある難しい分布族での学習の限界であって、全分布の全標本数に対して誤差が文字通り $d/n$ 以上になるという意味ではない。上界のアルゴリズムと下界の量化も区別する。

ここでいう収束率はoptimizerの学習率ではない。訓練データを固定して更新回数を増やすことと、標本数を増やして未知分布を推定することは別の操作である。

## 何を説明でき、何を説明できないか

この結果は、頑健な解に到達できない理由を最適化の性質だけに帰す説明への反例となる。指定した分布族では、表現能力や特定optimizerの改善だけで統計的制約を解消できるとは言えない。

一方、任意の深層分類器に同じ次元依存性が成立することや、通常学習の勾配がどの特徴を優先するかは本論文の主張ではない。[Raghunathan et al. (2020)](raghunathan-2020-robustness-accuracy-tradeoff.md) は同じく存在と有限データを区別するが、線形回帰におけるデータ拡張の効果を扱う。

原典：[ICML 2021掲載ページ](https://proceedings.mlr.press/v139/bhattacharjee21a.html)、[本文PDF](https://proceedings.mlr.press/v139/bhattacharjee21a/bhattacharjee21a.pdf)。2026-12-12、公式抄録の定理概要を確認。厳密な分離定義、定数、証明の量化は未精査であり、表は定理の完全な記述ではない。
