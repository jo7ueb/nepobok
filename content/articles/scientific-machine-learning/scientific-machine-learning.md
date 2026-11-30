---
schema_version: 2
id: scientific-machine-learning
title: 科学・工学のための機械学習
summary: データ駆動型モデルと科学的知識を組み合わせる設計を、構造予測と偏微分方程式の例で理解する。
kind: survey
domains: [artificial-intelligence]
tags: [Scientific ML, AlphaFold, Neural Operator]
survey:
  question: |-
    データと科学的知識をどう組み合わせて予測・探究するか。
  scope: |-
    AlphaFoldの構造予測とNeural Operatorの偏微分方程式の例。
  organizing_principle: |-
    データ適合、科学的制約、解の推定、実験検証を区別する。
  synthesis: |-
    科学的知識を組み込む方式は問題に依存し、データ適合は物理法則の保証ではない。
  limitations: |-
    測定誤差・境界条件・外挿に依存し、特定の精度・高速化を別分野へ一般化できない。
  open_questions: |-
    因果推論、物理制約、実験計画、科学的発見の自動化。
provenance:
  initial_creation: ai
  human_contribution: false
  ai_contributors:
    - tool: ChatGPT
      model: GPT-6.2
---

## 概説

科学AIは自然現象の構造、法則、未知パラメータ、解の推定や実験計画に機械学習を利用する。データに適合した近似器と物理法則を満たすモデルは同じではない。AlphaFoldとNeural Operatorは異なる問題に対する代表例である。

## 原理

### 科学的知識と制約

観測データ $(x_i,y_i)$ に対する予測器 $f_\theta$ の学習において、科学的知識に由来する制約の残差 $R(f_\theta)$ を定義できる場合、

$$
L(\theta)=\frac1n\sum_i\|y_i-f_\theta(x_i)\|_2^2+\lambda\|R(f_\theta)\|_2^2
$$

のような目的を設計できる。$n$ はデータ数、$\lambda\geq0$ は制約項の重みである。制約を損失として加えるだけでは厳密な充足を保証しない。対称性や保存則を構造に直接組み込む方法もある。

AlphaFoldの2021年の研究はタンパク質の配列から立体構造を推定する課題に、学習モデルと生物学・物理学の知識を統合した [@jumper2021alphafold]。構造予測の精度は薬剤の効能、結合親和性、動的挙動をそのまま保証しない。

### Neural Operator

通常の有限次元モデルがベクトルからベクトルへの写像を学ぶのに対し、Neural Operatorは関数を入力として関数を出力する作用素の近似を目指す。例えば係数関数 $a(x)$ に依存する偏微分方程式の解を $u(x)$ とし、対応 $\mathcal G:a\mapsto u$ を学習する。Fourier Neural Operatorはこの作用素を表現するためにFourier空間での演算を利用する [@li2021fno]。一つの方程式を数値的に解くことと、異なる係数の問題族の解を近似することは異なる。

## 限界と今後の問い

測定誤差、訓練データの選択、未知の境界条件、外挿、保存則、実験による検証が重要となる。学習時の総コストを含む数値解析法との比較も必要である。原著が報告した特定の精度や高速化を別分野へ一般化しない。因果推論、物理制約付き学習、能動学習による実験計画、科学的発見の自動化は追加精査する。

## 関連知識

- [表現能力](../neural-network-expressivity/neural-network-expressivity.md)
- [計算効率](../efficient-neural-computing/efficient-neural-computing.md)
- [機械学習の品質保証](../ml-quality-assurance/ml-quality-assurance.md)
- [因果推論・構造的因果モデル](../causal-inference/causal-inference.md)

## 調査範囲

初稿（2026-11-28）。原理・具体例は独自の解説である。代表文献の公開書誌・抄録は一部照合したが、既存登録を含む全件の独立照合、本文・定量結果の精査、独立再現は未完了。
