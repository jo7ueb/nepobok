---
schema_version: 2
id: raghunathan-2020-robustness-accuracy-tradeoff
title: "Understanding and Mitigating the Tradeoff between Robustness and Accuracy"
summary: "通常誤差と頑健誤差をともにゼロにできる予測器が存在しても、敵対的学習で通常誤差が増えるのはなぜか。 頑健な解の存在と有限標本からの汎化は異なる。ラベルが正しくても拡張で通常精度が悪化する場合がある。"
kind: work
domains: [artificial-intelligence, mathematics, information-security]
tags: [敵対的頑健性, 文献レビュー]
review:
  motivation: |-
    通常誤差と頑健誤差をともにゼロにできる予測器が存在しても、敵対的学習で通常誤差が増えるのはなぜか。
  insight: |-
    表現能力の限界ではなく、有限標本からの推定とデータ拡張の作用に注目する。
  proposed_method: |-
    ノイズのない線形回帰における拡張の効果を解析し、頑健自己学習RSTによる改善を検討する。
  validation: |-
    著者は最適予測器からの正確な観測による拡張でも通常誤差が増え得ること、指定回帰設定でRSTが通常誤差を損なわず頑健誤差を改善することを示す。CIFAR-10の回転とL∞攻撃でも改善を報告する。
  findings: |-
    頑健な解の存在と有限標本からの汎化は異なる。ラベルが正しくても拡張で通常精度が悪化する場合がある。
  limitations: |-
    回帰のノイズ・仮説クラスの条件を深層分類へそのまま適用できない。RSTのデータ条件と実験数値は未照合。
reviewed_works: [raghunathan2020tradeoff]
provenance:
  initial_creation: ai
  human_contribution: false
  ai_contributors:
    - tool: ChatGPT
      model: GPT-6.2
---

## 頑健性と精度のトレードオフが生じる場所

通常精度を改善すると頑健精度が下がるという観測だけでは、両立できる関数が存在しないのか、存在するが有限データから選べないのかは判別できない。[@raghunathan2020tradeoff] は後者が起き得ることを線形回帰で解析する。

## データ拡張が解の選択に与える影響

ノイズなしの線形回帰 $y=Xw_*$ を考える。$X$ は訓練入力を行に並べた行列、$w_*$ は真の係数である。標本が次元より少なく $X$ の階数が不足していれば、$Xw=y$ を満たす解は複数ある。最小ノルム解は $X$ の行空間への $w_*$ の射影になる。このことは $w=w_\parallel+w_\perp$ と分解すると $Xw_\perp=0$ であり、解のノルムを小さくするには $w_\perp=0$ とすることから分かる。

説明例として $w_*=(1,1)$、訓練点 $(1,0)$ のラベルを1とすると、最小ノルム解は $(1,0)$ である。追加点 $(1,1)$ の真のラベル2を学習すれば解は $(1,1)$ になる。未知点への予測が変化するのは、ノイズや誤ラベルを入れたからではなく、制約を増やして選ばれる解が変わったからである。

この例自体は性能悪化の反例ではない。一般に未知分布の共分散を $\Sigma$ とすると平均二乗誤差は $(w-w_*)^\top\Sigma(w-w_*)$ で決まる。係数のユークリッド距離と未知分布上の予測誤差は同じではないため、射影の変化が後者を必ず単調に減らすとは限らない。

## Robust self-training

原著は最適な線形予測器が通常誤差・頑健誤差ともにゼロの設定でも、正確な拡張ラベルにより通常誤差が悪化し得ることを報告する。さらに robust self-training（RST）を解析し、指定のノイズなし線形回帰で通常誤差を犠牲にせず頑健誤差を改善する結果を示す。CIFAR-10では回転摂動とL∞摂動についてニューラルネットワークによる実証も行われる（[公式抄録](https://proceedings.mlr.press/v119/raghunathan20a.html)）。

自己学習は既存の予測器からラベル情報を得るため、単に教師ラベルのある敵対的標本を追加する方式とは区別される。具体的な推定器と証明条件は原著本文を参照する必要がある。

## この論文から持ち帰る区別

- 仮説クラスに両立する解があるか。
- 有限データにより推定される解が何か。
- 未知分布において通常誤差と頑健誤差がどう変化するか。

この三つは独立に問える。[Bhattacharjee et al. (2021)](bhattacharjee-2021-robust-linear-sample-complexity.md) の標本複雑性の下界とは補完的だが、対象・誤差・数学的仮定は異なる。ここでの理論をそのまま任意の深層分類ネットワークに適用することはできない。

原典：[ICML 2020](https://proceedings.mlr.press/v119/raghunathan20a.html)、[本文PDF](https://proceedings.mlr.press/v119/raghunathan20a/raghunathan20a.pdf)。2026-12-12公式抄録確認。上の線形代数の例は執筆者による補助説明。定理の厳密な条件・RSTの手順・実験数値は未精査。
