---
schema_version: 2
id: sooksatra-2024-relu-adversarial-robustness
title: "Is ReLU Adversarially Robust?"
summary: "活性化関数の変更によって敵対的摂動の増幅を抑えられるか。 狭い層に上限を設ける条件が良好な場合があるが、初期上限や層順序にも依存する。"
kind: work
domains: [artificial-intelligence, mathematics, information-security]
tags: [敵対的頑健性, 文献レビュー]
review:
  motivation: |-
    活性化関数の変更によって敵対的摂動の増幅を抑えられるか。
  insight: |-
    ReLUの正側出力に上限を設けると、出力変化を制限できる可能性がある。
  proposed_method: |-
    capped ReLUを導入し、上限値・層の幅・配置・敵対的学習との組合せを比較する。
  validation: |-
    MNISTで隠れ層392→196および196→392の全結合モデル、784→784のモデルをPGDで評価し、上限値0.01–0.15の範囲を比較する（§4–5、図4–6）。
  findings: |-
    狭い層に上限を設ける条件が良好な場合があるが、初期上限や層順序にも依存する。
  limitations: |-
    飽和による勾配消失・勾配マスキングの区別が必要。著者はより大規模なデータでの学習困難を認めている。攻撃の詳細と図の数値は未照合。
reviewed_works: [sooksatra2024relu]
provenance:
  initial_creation: ai
  human_contribution: false
  ai_contributors:
    - tool: ChatGPT
      model: GPT-6.2
---

## 背景と読み方

[@sooksatra2024relu]。活性化関数の変更によって敵対的摂動の増幅を抑えられるか。 ReLUの正側出力に上限を設けると、出力変化を制限できる可能性がある。

## 原理と具体例

ReLU単体は1-Lipschitzであるため、それ自体が絶対的な入力差を増幅するわけではない。重み行列との合成や相対感度、飽和による応答の変化を区別して議論する必要がある。上限付き活性化でも任意のネットワークの頑健性は保証しない。

## 検証結果の解釈と関連知識

[Zhang et al. (2021)](zhang-2021-neuron-sensitivity.md)の相対感度と、[Roth et al. (2020)](roth-2020-operator-norm-regularization.md)の作用素ノルムを区別する。§6のゼロ勾配実験とより強い独立攻撃を追確認する。

## 根拠・検証範囲

[原典・抄録](https://arxiv.org/html/2405.03777v1)。2026-12-12にarXiv v1本文 §1、§3–5を確認した初稿。未確認の数値・条件・証明は確定した知識として扱わない。独立再現は未実施。抄録全文・翻訳・原著図表の転載は行わず、独自要約と原典リンクを用いる（転載許諾未確認）。
