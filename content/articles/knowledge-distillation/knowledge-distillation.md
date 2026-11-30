---
schema_version: 2
id: knowledge-distillation
title: "Knowledge Distillationと教師・生徒モデル"
summary: "教師の出力分布を用いた学習とモデル圧縮の関係を理解する。"
kind: method
domains: [artificial-intelligence, mathematics]
method:
  problem: |-
    教師の知識を別のモデルへ移す。
  principle: |-
    温度付き出力分布への適合を通じて生徒を学習する。
  applicability: |-
    異なるモデル構造、教師分布と訓練データを利用する転移・圧縮。
  limitations: |-
    教師の誤り・偏りも移り得て、サイズ縮小や同等性能を保証しない。
provenance:
  initial_creation: ai
  human_contribution: false
  ai_contributors:
    - tool: ChatGPT
      model: GPT-6.2
---

## 原理

教師のlogit $a_i$、生徒のlogit $b_i$、温度 $T>0$ に対して $p_i=\operatorname{softmax}(a/T)_i$、$q_i=\operatorname{softmax}(b/T)_i$ とする。蒸留目的の一例は

$$
L=(1-\lambda)L_{\rm labels}+\lambda T^2D_{\rm KL}(p\|q)
$$

である。$\lambda\in[0,1]$ は正解ラベルと教師情報の重み。$T^2$ は温度に伴う勾配の尺度を補うための選択である。例えば教師が犬0.7、狼0.25、車0.05と予測すれば、犬だけを正解とするone-hotよりもクラス間の関係を伝えられる。Hintonらは教師の柔らかな出力分布を使う蒸留を整理した [@hinton2015distilling]。

## 限界

教師が誤った知識や偏りを持つ場合、それも転移する可能性がある。生徒の構造、学習データ、教師の利用方法に依存し、蒸留だけでモデルが小さくなるわけではない。教師と同じ性能を保証しない。推論費用と教師の訓練・生徒の訓練を含む総費用を別に記録する。[自己蒸留](../self-distillation-byol/self-distillation-byol.md)、[計算効率](../efficient-neural-computing/efficient-neural-computing.md)を参照。

## 調査範囲

数式と例は独自解説。文献は既存書誌または今回確認した公開書誌・抄録を利用する。本文全体の精査と独立再現は未実施。
