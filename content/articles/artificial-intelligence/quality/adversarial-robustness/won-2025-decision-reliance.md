---
schema_version: 2
id: won-2025-decision-reliance
title: "Understanding adversarial robustness of deep neural networks via decision reliance"
summary: "敵対的学習で内部の判断がどう変わるか。 頑健性を内部の寄与の分布という観点から記述できる可能性が示された。"
kind: work
domains: [artificial-intelligence, mathematics, information-security]
tags: [敵対的頑健性, 文献レビュー]
review:
  motivation: |-
    敵対的学習で内部の判断がどう変わるか。
  insight: |-
    判断が少数のニューロンに集中する場合と広く分散する場合を区別する。
  proposed_method: |-
    ニューロン単位のdecision relianceを解析し、複数の学習条件と攻撃で比較する。Shapley値による寄与評価が関係する。
  validation: |-
    著者は頑健モデルの寄与分散、Mixup/CutMixで学習したモデルとの関係、依存集中を抑える操作による改善を報告する。具体的な攻撃半径・表の数値は本文未入手のため保留。
  findings: |-
    頑健性を内部の寄与の分布という観点から記述できる可能性が示された。
  limitations: |-
    寄与の分散は入力摂動による寄与変化の相殺や因果的な頑健性とは異なる。Shapley値の定義・対照条件は未照合。
reviewed_works: [won2025decision-reliance]
provenance:
  initial_creation: ai
  human_contribution: false
  ai_contributors:
    - tool: ChatGPT
      model: GPT-6.2
---

## 判断の集中と敵対的頑健性

[@won2025decision-reliance] は、分類器が少数の予測に有用なニューロンへ依存する場合と、判断を広いニューロン集合に分散する場合を比較する。公開抄録では頑健モデルの方が依存を分散する傾向、Mixup/CutMixを用いた通常学習でも一ステップ攻撃への耐性と関係すること、依存を抑える学習による改善が報告されている。

## 寄与を測ることと感度を測ること

Shapley値はある結果に対する要素の寄与を、他の要素と組み合わせたときの限界寄与から評価する方法である。要素集合を $N$、評価関数を $v(S)$ とすれば、要素 $i$ の値は

$$
\phi_i=\sum_{S\subseteq N\setminus\{i\}}\frac{|S|!(|N|-|S|-1)!}{|N|!}[v(S\cup\{i\})-v(S)]
$$

と定義される。これは一般的なShapley値の定義であり、原著でのニューロンのマスキングや $v$ の具体的定義を示すものではない。出版社の公開記述は§6.6で異なるShapley計算法を比較したことを示すが、本文未取得のため指標の厳密な再構成はできない。

## 判断の分散だけで頑健になるとは限らない

説明例として二値分類のスコア $s(z)=z_1+z_2$ を考える。通常応答 $(1,1)$ は両成分が同等に寄与しているが、入力の摂動により両方が $-1$ になれば誤分類する。逆に一つの成分だけを利用する分類器でも、その成分が許容摂動に対して不変なら頑健であり得る。分散と感度、応答間の依存関係、マージンは異なる量である。

[Zhang et al. (2021)](zhang-2021-neuron-sensitivity.md) は入力摂動に対する応答変化を測るため、寄与の分布と相補的な観測になる。原著の介入が寄与分散以外の何を変えたか、強い攻撃に対しても効果が残るかを知るには比較条件が必要である。

原典：[出版社](https://www.sciencedirect.com/science/article/pii/S0262885625003312)、[著者所属機関の書誌・抄録](https://pure.seoultech.ac.kr/en/publications/understanding-adversarial-robustness-of-deep-neural-networks-via-/)。2026-12-12確認。本文の定義・実験・効果量は取得できていないため、本稿は背景・公開主張・解釈上の注意に限定する。
