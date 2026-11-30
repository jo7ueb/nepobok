---
schema_version: 2
id: deep-belief-network
title: "Deep Belief Networkと層別事前学習"
summary: "RBMを用いた深層生成モデルの学習と、現代の事前学習との違いを整理する。"
kind: method
domains: [artificial-intelligence, mathematics]
method:
  problem: |-
    深い生成モデルの学習に先立ち有用な内部表現を得る。
  principle: |-
    RBMを層ごとに学習し、得た隠れ表現を次層のデータにする。
  applicability: |-
    層別事前学習による初期値・表現の獲得。
  limitations: |-
    近似学習、情報損失、層別目的と最終目的の差。勾配学習不要とは限らない。
provenance:
  initial_creation: ai
  human_contribution: false
  ai_contributors:
    - tool: ChatGPT
      model: GPT-6.2
---

## 背景

2006年頃の深層学習再興では、深いモデルの同時最適化に先立ち各層で表現を学ぶ方法が注目された。HintonらのDBNはRBMを用いた貪欲な層別学習を提案した [@hinton2006deepbelief]。

## 原理

入力を $h_0=v$、隠れ層を $h_1,\ldots,h_L$ とする。まず $v,h_1$ のRBMを学習し、$p(h_1\mid v)$ から得た表現を次層のデータとして使う。この手順を繰り返す。DBNの生成モデルは概念的には

$$
p(h_0,\ldots,h_L)=p(h_{L-1},h_L)\prod_{l=0}^{L-2}p(h_l\mid h_{l+1})
$$

となり、最上位二層は無向の同時分布、それより下は下向きの条件付き分布で構成される。RBMを学ぶ手順と生成モデルの最終構造は同一ではない。

例えば784次元の画像から256、64次元の潜在表現へ層別に学ぶ場合、上位の学習は下位の表現を観測として利用する。分類用途では得られた重みから教師ありfine-tuningを行う選択肢もある。

## 系譜・限界

層別事前学習は初期値や表現を改善するための手法であり、勾配学習が不要になることを意味しない。RBMの近似学習、表現の情報損失、層別目的と最終目的の差が制約となる。現代の基盤モデルの事前学習も広い意味での転移の準備だが、必ずしも層別の無向確率モデルを用いない。[RBM](../restricted-boltzmann-machine/restricted-boltzmann-machine.md)、[深層学習の再興](../deep-learning-revival/deep-learning-revival.md)、[転移学習](../transfer-learning-domain-adaptation/transfer-learning-domain-adaptation.md)を参照。

## 調査範囲

原理と数値例は独自解説。文献は既存書誌または今回確認した公開書誌・抄録に基づく。原著の全実験条件・定理の精読と独立再現は未実施。
