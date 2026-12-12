---
schema_version: 2
id: croce-2019-linear-regions
title: "Provable Robustness of ReLU networks via Maximization of Linear Regions"
summary: "ReLU分類器の局所的な頑健性を検証可能にするにはどうするか。 分類境界だけでなく、局所写像の有効範囲を制約することが認証の助けになる。"
kind: work
domains: [artificial-intelligence, mathematics, information-security]
tags: [敵対的頑健性, 文献レビュー]
review:
  motivation: |-
    ReLU分類器の局所的な頑健性を検証可能にするにはどうするか。
  insight: |-
    同じアフィン写像が働く範囲と、その範囲内の分類境界までの距離を別々に扱う。
  proposed_method: |-
    線形領域と分類境界への距離を大きくする正則化を提案する。
  validation: |-
    著者は純粋な敵対的学習に比べ頑健性の上下界を改善し、一部の点で最小摂動を求められると報告する。実験表・定理条件は未照合。
  findings: |-
    分類境界だけでなく、局所写像の有効範囲を制約することが認証の助けになる。
  limitations: |-
    区分アフィンなReLUネットワークを対象とする。領域横断後の写像まで同じと仮定できず、滑らかな活性化に直接一般化できない。
reviewed_works: [croce2019linear-regions]
provenance:
  initial_creation: ai
  human_contribution: false
  ai_contributors:
    - tool: ChatGPT
      model: GPT-6.2
---

## 背景と読み方

[@croce2019linear-regions]。ReLU分類器の局所的な頑健性を検証可能にするにはどうするか。 同じアフィン写像が働く範囲と、その範囲内の分類境界までの距離を別々に扱う。

## 原理と具体例

局所写像が f(x)=Ax+b なら、二クラスのスコア差はアフィン関数になる。分類境界への距離はその差と法線の大きさで決まるが、先に活性化境界を横切れば A 自体が変わり得る。この二つの距離の小さい方までしか同じ写像による議論を保証できない、というのが幾何学的な直感である。

## 検証結果の解釈と関連知識

[敵対的サンプルの発生原理](adversarial-example-origins.md)を参照。正則化の厳密な式、境界の計算方法、上下界の評価設定は本文確認を要する。

## 根拠・検証範囲

[原典・抄録](https://proceedings.mlr.press/v89/croce19a.html)。2026-12-12に公式掲載抄録を確認した初稿。未確認の数値・条件・証明は確定した知識として扱わない。独立再現は未実施。抄録全文・翻訳・原著図表の転載は行わず、独自要約と原典リンクを用いる（転載許諾未確認）。
