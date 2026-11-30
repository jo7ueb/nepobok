---
schema_version: 2
id: weight-initialization
title: "重み初期化と信号・勾配の分散"
summary: "Xavier初期化とHe初期化の導出に必要な仮定を整理する。"
kind: method
domains: [artificial-intelligence, mathematics]
method:
  problem: |-
    深層モデルの初期信号・勾配の尺度を適切に設定し対称性を破る。
  principle: |-
    入力・出力数と活性化の二次モーメントを考慮してXavier・He等の分散を選ぶ。
  applicability: |-
    独立・平均ゼロ・分布対称等の初期化時の近似に基づき、層構成に応じて設定する。
  limitations: |-
    学習後には仮定が崩れ得て、分散保存は全Jacobian特異値の制御を保証しない。
provenance:
  initial_creation: ai
  human_contribution: false
  ai_contributors:
    - tool: ChatGPT
      model: GPT-6.2
---

## 背景

同じモデルでも初期値によって、初期状態の信号・勾配の大きさと到達する解が変わる。全ての重みを同じ値にするとユニットの対称性が残るため、一般に乱数で初期化する。

## 原理

$z_j=\sum_{i=1}^{n}W_{ji}x_i$ とし、重みが平均0・独立、入力との独立性を仮定すると

$$
\mathbb E[z_j^2]=n\,\operatorname{Var}(W_{ji})\,\mathbb E[x_i^2]
$$

となる。$n$ は入力数である。線形に近い活性化なら順方向の二次モーメントの保存には $\operatorname{Var}(W)=1/n$ が目安となる。逆方向は出力数 $m$ が関与するため、両者を折衷したXavierの分散は $2/(n+m)$ である [@glorot2010understanding]。

対称な分布の $z$ をReLUに通すと $\mathbb E[\max(0,z)^2]=\mathbb E[z^2]/2$ となる。そこでHe初期化は分散 $2/n$ を用いる [@he2015rectifiers]。例えば入力数100なら標準偏差は約0.141である。正規分布・一様分布のどちらを使うかは分散と別に指定する。

## 限界と検証

独立性や分布の対称性は初期化時の近似であり、学習後には成立しないことがある。分散の保存とJacobianの全特異値の制御も異なる。深さ、残差経路、正規化、ゲートとの組合せで評価する。実験では複数のseedで、層別の活性化・勾配の分布と最終損失を記録する。[活性化関数](../activation-functions/activation-functions.md)、[最適化](../neural-network-optimization-implicit-bias/neural-network-optimization-implicit-bias.md)を参照。

## 調査範囲

原理・例は独自の解説。参照文献は既存記事の書誌または今回確認した公開書誌・抄録に基づく。実験条件・定理の完全な精読と独立再現は未実施。
