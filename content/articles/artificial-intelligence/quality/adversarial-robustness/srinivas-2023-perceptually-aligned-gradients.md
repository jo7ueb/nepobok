---
schema_version: 2
id: srinivas-2023-perceptually-aligned-gradients
title: "Which Models have Perceptually-Aligned Gradients? An Explanation via Off-Manifold Robustness"
summary: "入力勾配が知覚と整合する機構を説明したい。 頑健性の大きさだけでなく方向の選択性が勾配整合性を説明する候補となる。"
kind: work
domains: [artificial-intelligence, mathematics, information-security]
tags: [敵対的頑健性, 文献レビュー]
review:
  motivation: |-
    入力勾配が知覚と整合する機構を説明したい。
  insight: |-
    多様体外に対する耐性が多様体内より高いことを鍵とする。
  proposed_method: |-
    勾配と多様体の関係を理論化し、生成モデルの勾配との類似度で知覚整合性を評価する。
  validation: |-
    著者はBayes最適モデルにおける性質を示し、勾配ノルム正則化、randomized smoothing、PGD敵対的学習を比較したと報告する。
  findings: |-
    頑健性の大きさだけでなく方向の選択性が勾配整合性を説明する候補となる。
  limitations: |-
    多様体・Bayes最適性の仮定と生成モデルによる代理評価に依存する。知覚整合性そのものを人間で直接測ったとは限らない。
reviewed_works: [srinivas2023off-manifold-gradients]
provenance:
  initial_creation: ai
  human_contribution: false
  ai_contributors:
    - tool: ChatGPT
      model: GPT-6.2
---

## なぜ頑健なモデルの入力勾配は意味のある方向を向くのか

[@srinivas2023off-manifold-gradients] は、全方向への感度を一様に下げることではなく、分類に必要な方向への感度を残し、不要な方向の感度を下げることに注目する。

## 接空間と法線空間

入力が低次元多様体に沿って分布すると仮定し、局所的な接空間を $T_x$、その直交補空間を $T_x^\perp$ とする。スカラー出力の勾配 $g$ は $g_T+g_\perp$ に分解できる。直交するため $\|g\|_2^2=\|g_T\|_2^2+\|g_\perp\|_2^2$ となる。法線方向で一次近似の変化が小さければ、勾配の法線成分が小さいことに対応する。原著 §3.1 はこの関係を形式化する。

## データ多様体と信号多様体は異なる

例えば数字の画像の横にラベルと独立な文字を置く。文字の形状もデータの自然な変動の一部だが、数字の分類には必要ない。原著 §3.2 は信号とdistractorを区別し、特定の分解の仮定の下でBayes最適分類器の勾配が信号多様体に沿うことを示す（定理2）。

これに対し、知覚整合性が信号多様体への整合と同値であることは仮説1であり、実際の頑健モデルも信号多様体外に対して相対的に頑健であるという主張は仮説2である。定理と経験的仮説を混同しない。

## 等方的な正則化から方向選択性が生じる理由

§3.3は通常分類損失と勾配ノルム正則化を組み合わせる場合を考える。分類に必要な方向の勾配を過剰に縮めると分類目的と競合するが、不要な方向の感度を縮める場合にはその競合が小さい可能性がある。すべての方向を同じ係数で正則化しても、分類損失と組み合わせた結果が等方的になるとは限らない。分解可能性等の条件があるため、これは一般のモデルに対する無条件な保証ではない。

## 証拠と限界

§4では生成モデルのスコアとの類似度による知覚整合評価、ノイズ耐性の方向別比較、distractor付きMNISTなどを用いる。生成モデルのスコアも人間の知覚そのものではない。原著の信号分解が複雑な実画像で一意に得られるわけでもない。

原典：[arXiv v2](https://arxiv.org/html/2305.19101v2) §3–4、定理2、仮説1–2、図5。2026-12-12確認。実験数値と証明全体は未精査。[Xiao et al. (2022)](xiao-2022-on-manifold-adversarial-robustness.md) との比較ではデータ方向とラベル信号方向の違いが重要となる。
