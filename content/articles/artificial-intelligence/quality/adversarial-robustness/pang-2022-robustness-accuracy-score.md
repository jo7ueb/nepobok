---
schema_version: 2
id: pang-2022-robustness-accuracy-score
title: "Robustness and Accuracy Could Be Reconcilable by (Proper) Definition"
summary: "頑健性と通常精度の競合は定義そのものに由来するか。 従来の頑健誤差の定義が課す不変性が過剰である場合、問題設定を再考する必要がある。"
kind: work
domains: [artificial-intelligence, mathematics, information-security]
tags: [敵対的頑健性, 文献レビュー]
review:
  motivation: |-
    頑健性と通常精度の競合は定義そのものに由来するか。
  insight: |-
    局所的に予測を一定にする要求と、局所的な真のラベル分布の変化に追随する要求を区別する。
  proposed_method: |-
    局所同変性に基づく頑健誤差SCOREを定義し、距離指標による最適化を提案する。
  validation: |-
    著者はRobustBench上のAutoAttackによる高い性能を報告する。全実験数値・比較条件は未照合。
  findings: |-
    従来の頑健誤差の定義が課す不変性が過剰である場合、問題設定を再考する必要がある。
  limitations: |-
    定義上の両立と、有限データ・モデル・最適化で両立を達成することは別の問題。意味的な同変性は真の条件付き分布を知る必要がある。
reviewed_works: [pang2022score]
provenance:
  initial_creation: ai
  human_contribution: false
  ai_contributors:
    - tool: ChatGPT
      model: GPT-6.2
---

## 不変であるべきものと、変化に追随すべきもの

[@pang2022score] は通常精度と敵対的頑健性の競合を、頑健誤差が何を要求するかという観点から再考する。入力が変化しても同じラベルを保つように学習する通常の敵対的学習は、ラベルが変化する可能性のある領域でも同じ要求を課すことがある。

## 局所不変性と局所同変性

二値分類で真のクラス1の条件付き確率が、入力位置 $x$ で0.9、近傍の $x'$ で0.4とする。両点で0.9を予測することは不変性を満たすが、後者の真の確率には合わない。局所同変性という原著の考え方は、変化した位置の正しい条件付き分布へ予測が追随することを求める。

原著式4のSCORE（Self-Consistent Robust Error）は

$
R_{\rm SCORE}(\theta)=\mathbb E_{x\sim p_d(x)}\left[\max_{x'\in B(x)}
D_{\rm KL}(p_d(y\mid x')\|p_\theta(y\mid x'))\right]
$

である。$B(x)$ は許容近傍、$p_d$ は真のデータ分布、$p_\theta$ はモデル、$D_{\rm KL}$ はKLダイバージェンス。従来の局所不変性を課す目的では比較の左側に $p_d(y\mid x)$ を置く。SCOREは左側も変化後の $x'$ で評価する。各点で真の条件付き分布と一致する予測器が存在すれば、近傍全体でこの誤差を0にできる。

原著定理1はKLを距離尺度 $D$ へ置き換えた場合、通常のMadry型目的 $R_M^D$ とSCORE型目的 $R_S^D$ の関係を $|R_M^D-C|\le R_S^D\le R_M^D+C$ と評価する。$C$ は近傍で真のラベル分布がどれだけ変化するかの最大距離の期待値で、モデルパラメータに依存しない。三角不等式を持つ距離を使うことが条件であり、KL自体に同じ不等式を直接適用できない。

## 理論の定義と学習で利用できる情報

実際には近傍の各点に対する真の条件付き確率を観測できない。有限データから推定する必要があるため、理論的な両立可能性は、有限モデル・有限データで両立が容易であることを意味しない。原著は距離尺度を用いた実用的な学習を提案し、AutoAttackを含む評価を報告する。

## 関連研究との違い

[Balaji et al. (2019)](balaji-2019-instance-adaptive-adversarial-training.md) は一律半径を変更し、[Raghunathan et al. (2020)](raghunathan-2020-robustness-accuracy-tradeoff.md) は両立解が存在しても有限標本で誤差が生じる場合を扱う。本研究は誤差の定義そのものを変更している。そのため従来の頑健誤差での理論的トレードオフを否定したと解釈してはいけない。

原典：[ICML 2022](https://proceedings.mlr.press/v162/pang22a.html)、[著者公開版](https://arxiv.org/abs/2202.10103) §2。2026-12-12確認。式4–6、定理1の記述を確認。実用目的への近似の詳細と定量的な比較は未精査。
