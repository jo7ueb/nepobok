---
schema_version: 2
id: lanfredi-2023-preferential-gradient
title: "Quantifying the preferential direction of the model gradient in adversarial training with projected gradient descent"
summary: "敵対的学習で生じる入力勾配の方向の変化は何を意味するか。 勾配の向きはノルムと独立に観測すべき性質である。"
kind: work
domains: [artificial-intelligence, mathematics, information-security]
tags: [敵対的頑健性, 文献レビュー]
review:
  motivation: |-
    敵対的学習で生じる入力勾配の方向の変化は何を意味するか。
  insight: |-
    最も近い異クラスのデータへ向かう方向を基準として、勾配の方向整合性を調べる。
  proposed_method: |-
    クラス間スコアに関する勾配と異クラス方向との整合を定義し、GANによる残差推定で測定する。
  validation: |-
    著者はPGD敵対的学習と方向整合指標の関係、および整合を促す学習による頑健性改善を報告する。定理の厳密な仮定・表の数値は未照合。
  findings: |-
    勾配の向きはノルムと独立に観測すべき性質である。
  limitations: |-
    異クラス支持集合は直接観測できない。生成モデルの残差は代理指標であり、意味的な最短変化と同一とは限らない。
reviewed_works: [lanfredi2023preferential-gradient]
provenance:
  initial_creation: ai
  human_contribution: false
  ai_contributors:
    - tool: ChatGPT
      model: GPT-6.2
---

## 背景と読み方

[@lanfredi2023preferential-gradient]。敵対的学習で生じる入力勾配の方向の変化は何を意味するか。 最も近い異クラスのデータへ向かう方向を基準として、勾配の方向整合性を調べる。

## 原理と具体例

二つの勾配 g1=(1,0), g2=(0,1) はノルムが等しいが、異クラス方向 d=(1,0) とのコサインは1と0で異なる。逆に g1 を0.1倍してもコサインは変わらない。この区別が方向整合指標の意味を理解する助けになる。

## 検証結果の解釈と関連知識

[特徴学習と敵対的頑健性](feature-learning-and-adversarial-robustness.md)に接続する。原著定理1・GAN学習・評価画像の条件を精査する。

## 根拠・検証範囲

[原典・抄録](https://doi.org/10.1016/j.patcog.2023.109430)。2026-12-12に出版社公開抄録・PMC本文検索抜粋を確認した初稿。未確認の数値・条件・証明は確定した知識として扱わない。独立再現は未実施。抄録全文・翻訳・原著図表の転載は行わず、独自要約と原典リンクを用いる（転載許諾未確認）。
