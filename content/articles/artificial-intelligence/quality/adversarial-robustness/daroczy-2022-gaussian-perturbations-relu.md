---
schema_version: 2
id: daroczy-2022-gaussian-perturbations-relu
title: "Gaussian Perturbations in ReLU Networks and the Arrangement of Activation Regions"
summary: "学習時の勾配更新が小さな変化に対してどれだけ安定か。 活性化領域の幾何は学習更新の安定性や汎化を記述する一つの観点となる。"
kind: work
domains: [artificial-intelligence, mathematics, information-security]
tags: [敵対的頑健性, 文献レビュー]
review:
  motivation: |-
    学習時の勾配更新が小さな変化に対してどれだけ安定か。
  insight: |-
    パラメータ空間に関わる接空間の感度を、入力空間の活性化領域の配置と結び付ける。
  proposed_method: |-
    全結合ReLU MLPでtangent sensitivityを定義し、重み・入力出力経路・活性化パターンに関する上界と経験的指標を導く。
  validation: |-
    CIFAR-10で指標と汎化差の関連を評価する。表1の経験的感度に基づくテスト精度推定のMAEは0.011、層別対数ノルム指標では0.0092。
  findings: |-
    活性化領域の幾何は学習更新の安定性や汎化を記述する一つの観点となる。
  limitations: |-
    接空間における感度は入力への敵対的最悪摂動の感度と同一ではない。上界の導出と推定手順は未精査。
reviewed_works: [daroczy2022gaussian]
provenance:
  initial_creation: ai
  human_contribution: false
  ai_contributors:
    - tool: ChatGPT
      model: GPT-6.2
---

## 入力の変化が学習更新に与える影響

[@daroczy2022gaussian] は、入力摂動によって出力値が変わることだけでなく、出力をパラメータで微分した量が変わることに着目する。これは推論時の攻撃成功率とは異なる問いである。ラベルを使わずにモデルの学習挙動の安定性を記述できる可能性が動機となる。

## Tangent sensitivityの意味

説明を単一出力 $f(x;\theta)$ に限定する。$x\in\mathbb R^d$ は入力、$\theta\in\mathbb R^P$ はパラメータである。原著定義1の接空間標本感度は混合偏微分

$$
S(x;\theta)=\frac{\partial(\nabla_\theta f(x;\theta))}{\partial x}
\in\mathbb R^{P\times d}
$$

であり、データ分布での期待値がtangent sensitivityである。小さい入力摂動 $\delta$ に対して、パラメータ勾配の変化は局所的に $S\delta$ と近似できる。

例として $f(x;\theta)=\theta x$ では $\nabla_\theta f=x$、混合偏微分は1である。一方、入力勾配は $\theta$ である。$\theta=0$ なら出力は入力に対して一定だが、パラメータ勾配は入力が変われば変化する。推論感度とこの指標が別物であることが分かる。実際の損失のパラメータ勾配にはさらに損失関数とラベルの影響が含まれる。

## ReLUの経路との関係

同じ活性化状態の内部では出力は入力のアフィン関数になり、混合偏微分には活性化した入力から出力への経路上の重み積が現れる。原著定理1はバイアスなし・単一出力の全結合ReLUネットワークで、深さ、層幅、重みの大きさに依存する上界を導く。別の上界では活性化ノード数の分布を仮定する。この条件は任意の多出力モデルに無条件で移せない。

## 実証と読み方

CIFAR-10の全結合モデルで、感度から汎化性能を推定する指標などを評価する。表1にはテスト精度推定のMAEとして経験的感度0.011、層別対数ノルム指標0.0092が報告される。指標は精度推定の誤差であり、敵対的攻撃下精度ではない。

[Roth et al. (2020)](roth-2020-operator-norm-regularization.md) の入力ヤコビアンと比較すると、何を微分するかの違いが明瞭である。ガウス摂動による平均挙動も最悪摂動の保証とは区別する。

原典：[Mathematics 2022本文](https://www.mdpi.com/2227-7390/10/7/1123) 定義1、定理1、表1、付録A–B。2026-12-12確認。多出力時の定義、上界の証明全体、実験集計手順は未精査。
