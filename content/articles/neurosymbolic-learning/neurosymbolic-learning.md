---
schema_version: 2
id: neurosymbolic-learning
title: "ニューロシンボリック学習と確率論理"
summary: "学習による知覚と明示的な論理制約による推論の役割を整理する。"
kind: method
domains: [artificial-intelligence, mathematics]
method:
  problem: |-
    学習された知覚と明示的な記号・論理制約を接続する。
  principle: |-
    ニューラル予測を記号候補として論理推論や制約に組み込む。
  applicability: |-
    規則と観測の対応、確率依存、制約の妥当性を設計する。
  limitations: |-
    認識誤り、規則不完全性、計算量があり、忠実な説明や形式的正しさを自動保証しない。
provenance:
  initial_creation: ai
  human_contribution: false
  ai_contributors:
    - tool: ChatGPT
      model: GPT-6.2
---

## 原理

ニューラルモデルは観測から記号候補の確率を出力し、論理プログラムは記号間の関係を扱える。例えば二つの画像から数字 $a,b$ の確率 $p(a\mid x_1),p(b\mid x_2)$ を得て、条件付き独立を仮定すれば和が5となる確率を

$$
P(a+b=5\mid x_1,x_2)=\sum_{i+j=5}p(i\mid x_1)p(j\mid x_2)
$$

で計算できる。$p(a=2)=0.8,p(b=3)=0.7$ ならこの組の寄与は0.56である。DeepProbLogは確率論理プログラムにニューラル述語を接続する枠組みを示した [@manhaeve2018deepproblog]。

## 限界

入力認識の誤り、規則の不完全性、確率の依存関係、推論の計算量が課題になる。記号を使うだけで説明の忠実性や形式的な正しさが保証されない。制約充足と現実の仕様が一致しているかを検証する。論理による事後検証と、論理構造を学習に組み込む設計も区別する。[代替構造](../alternative-architectures/alternative-architectures.md)、[形式検証](../neural-network-formal-verification/neural-network-formal-verification.md)を参照。

## 調査範囲

数式・例は独自解説。参照文献は既存書誌または今回確認した公開書誌・抄録に基づく。実験条件・定理の完全な精読と独立再現は未実施。
