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

## 勾配の向きと分類境界の距離

[@lanfredi2023preferential-gradient] は入力勾配が人間にとって理解しやすい方向に変化する現象を、異クラスのデータとの幾何学的関係から調べる。重要なのは、勾配のノルムが小さいことと、方向が適切であることは別の性質だという点である。

## 二点を結ぶ方向と境界の法線

二つの異クラス標本 $x_1,x_2$ を結ぶベクトル $d=x_2-x_1$、局所的な境界の単位法線 $n$ を考える。両点が一つの超平面の反対側にあり、同じ境界が最寄りであるなら、両点から境界までの距離の和は $|n^\top d|$ になる。これは各点の符号付き距離の差を取れば導ける。$d$ と法線が平行なら和は最大、直交に近ければ小さい。原著定理1は局所線形性と最寄り境界の対称性を仮定して、この方向整合との関係を扱う（図3）。

## 多クラスへの拡張と測定

原著式6は正解クラス $y$ と最寄り競合クラス $\tilde c(x)$ のロジット差を使う。その入力勾配と異クラス点への方向のコサインを測る。式7の集団レベルの関係には、クラス支持集合の対応付け、標本確率の一致、局所線形性等の条件がある。

実画像では最寄りの異クラス支持集合を直接観測できない。そこで生成モデルによる異クラス方向の推定を行う。理論上の方向と推定方向は区別しなければならない。例えば背景がラベルと相関するデータでは、最短方向が人間の意味判断に対応するとは限らない。

## 実験の意味

PGD敵対的学習による方向整合の変化と、整合を促す学習による改善が報告されている。これは単に勾配の可視化がきれいになるという観測とは異なる。定理の幾何学的条件と、生成モデルによる推定を使う実験の成立条件は別々に評価する必要がある。

[Srinivas et al. (2023)](srinivas-2023-perceptually-aligned-gradients.md) は信号多様体への勾配の整合を扱い、[Ganz et al. (2023)](ganz-2023-perceptually-aligned-gradients.md) は方向を学習目的に取り入れる。各論文でいう方向の定義が同じではない。

原典：[Pattern Recognition公開本文](https://pmc.ncbi.nlm.nih.gov/articles/PMC10117995/) 定理1–2、式6–7、図3。2026-12-12確認。生成モデルの推定誤差・実験表の定量比較・定理の全証明は未精査。
