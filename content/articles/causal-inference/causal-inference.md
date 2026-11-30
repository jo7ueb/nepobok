---
schema_version: 2
id: causal-inference
title: "因果推論・構造的因果モデル"
summary: "観測条件付き確率と介入の効果を区別する。"
kind: method
domains: [artificial-intelligence, mathematics, research-methodology]
method:
  problem: |-
    観測相関と処置による効果を区別・推定する。
  principle: |-
    構造的因果モデルで変数の生成関係を表し、介入で構造方程式を置き換える。
  applicability: |-
    十分なback-door調整変数と支持・整合性などの仮定がある場合の効果推定。
  limitations: |-
    グラフ・未観測交絡の仮定は観測データのみから決まらない場合がある。
provenance:
  initial_creation: ai
  human_contribution: false
  ai_contributors:
    - tool: ChatGPT
      model: GPT-6.2
---

## 原理

構造的因果モデルでは各変数をその親変数と外生変数の関数として記述する。例えば $Z$ が処置 $X$ と結果 $Y$ の共通原因なら、観測 $\Pr(Y\mid X=x)$ は処置だけを変えた効果を表さない場合がある。介入 $do(X=x)$ は $X$ の構造方程式を値$x$へ置き換える操作である。

$Z$ がback-door調整に十分で、必要な支持・整合性の仮定が成立すれば

$$
P(Y=y\mid do(X=x))=\sum_z P(Y=y\mid X=x,Z=z)P(Z=z)
$$

と識別できる。単純な例として、雨の日に傘を使う人が増え路面も濡れるが、傘を使うことが路面を濡らす原因とは限らない。Pearlの概説は介入、反実仮想、直接・間接効果を構造的因果モデルから整理する [@pearl2009causal]（理論概説）。

## 限界

因果グラフや未観測交絡の仮定は観測データだけから完全に決定できない場合がある。予測精度の高さは介入効果の正確さを保証しない。無作為化実験、自然実験、感度分析、専門知識を併用する。[科学AI](../scientific-machine-learning/scientific-machine-learning.md)、[転移学習](../transfer-learning-domain-adaptation/transfer-learning-domain-adaptation.md)を参照。

## 調査範囲

数式・例は独自解説。参照文献は既存書誌または今回確認した公開書誌・抄録に基づく。実験条件・定理の完全な精読と独立再現は未実施。
