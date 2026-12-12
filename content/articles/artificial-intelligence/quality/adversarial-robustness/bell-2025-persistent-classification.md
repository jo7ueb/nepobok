---
schema_version: 2
id: bell-2025-persistent-classification
title: "Persistent Classification: Understanding Adversarial Attacks by Studying Decision Boundary Dynamics"
summary: "最寄りの分類境界への距離だけでは局所的な分類の安定性を十分に説明できないのではないか。 同じ最短境界距離でも、周囲の分類領域の形状が異なれば確率的な分類安定性は異なる。"
kind: work
domains: [artificial-intelligence, mathematics, information-security]
tags: [敵対的頑健性, 文献レビュー]
review:
  motivation: |-
    最寄りの分類境界への距離だけでは局所的な分類の安定性を十分に説明できないのではないか。
  insight: |-
    周辺点を確率的にサンプリングし、元と同じ分類になる確率から局所的な持続性を捉える。
  proposed_method: |-
    ガウス近傍での分類一致確率に基づく安定性とpersistenceを定義し、自然点と敵対的点を結ぶ補間や境界への入射角を解析する。
  validation: |-
    MNIST・ImageNetの多くの条件で敵対的点の持続性が自然点より低い。一方、表1のFC10モデルでは逆転する。
  findings: |-
    同じ最短境界距離でも、周囲の分類領域の形状が異なれば確率的な分類安定性は異なる。
  limitations: |-
    ガウス摂動の確率と敵対的最悪摂動に対する保証は異なる。サンプル数、閾値、経路、攻撃設定・効果量を追確認する必要がある。
reviewed_works: [bell2025persistent-classification]
provenance:
  initial_creation: ai
  human_contribution: false
  ai_contributors:
    - tool: ChatGPT
      model: GPT-6.2
---

## 分類境界の近さと、周囲の分類の安定性

[@bell2025persistent-classification] は、入力点の近くに誤分類領域が存在するかという問いに加え、その点の周囲がどの程度同じ予測を保つかを確率的に調べる。

## Stabilityとpersistence

分類器を $h$、標準ガウス変数を $Z$、ノイズ標準偏差を $\sigma$ とする。点 $x$ での分類一致確率は

$$
P_\sigma(x)=\Pr[h(x+\sigma Z)=h(x)]
$$

である。原著定義3.2の考え方は、一致確率の閾値を $\gamma$ とし、0からある標準偏差までの全てで安定性条件を満たす最大の範囲を測ることである。原著では典型的に0.7を用い、モンテカルロ標本と二分探索で推定する。これは単一のノイズ強度での一致率ではない。

一次元の半直線分類器 $h(x)=\mathbf1_{x>0}$ で $x>0$ なら、一致確率は $\Phi(x/\sigma)$（標準正規分布の累積分布関数）。境界距離と確率的安定性はこの簡単な例では単調に対応する。しかし高次元で誤分類領域が細い突起のような形なら、近い境界があってもランダム方向でそこへ入る確率は低い場合がある。従ってpersistenceは最小敵対摂動の代用品ではない。

## 実験では反例もある

原著表1はMNISTの自然・敵対的画像各300枚を用いて、L-BFGS攻撃に対する平均0.7-persistenceを比較する。

| モデル | 自然画像 | 敵対的画像 |
|---|---:|---:|
| FC10-4 | 0.93 | 1.68 |
| FC100-100-10 | 0.65 | 0.56 |
| C-4 | 0.35 | 0.027 |

値は原著表の尺度である。高複雑度のモデルでは敵対的画像の方が不安定な傾向がある一方、FC10では逆転する。したがって「敵対的サンプルは常に不安定」とは言えない。攻撃生成に必要な歪みの違いも関連する。

## 経路に沿う観測の意義

自然点と敵対的点を結ぶ線上でpersistenceを測ると、分類境界付近で局所形状の変化を調べられる。ただし一次元の経路が高次元境界の曲率を一意に決めるわけではない。境界への入射方向、経路選択、ノイズ尺度、推定誤差を考慮する必要がある。

原典：[Wiley本文](https://onlinelibrary.wiley.com/doi/full/10.1002/sam.11716) §3–4、定義3.2、表1、図4・6。2026-12-12確認。推定アルゴリズムの誤差・画像値の尺度・全実験は未精査。
