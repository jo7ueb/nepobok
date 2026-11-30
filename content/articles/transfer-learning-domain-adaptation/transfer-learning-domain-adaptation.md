---
schema_version: 2
id: transfer-learning-domain-adaptation
title: "転移学習とDomain Adaptation"
summary: "学習済み表現の再利用と分布の差に対する学習を区別する。"
kind: method
domains: [artificial-intelligence, mathematics]
method:
  problem: |-
    源領域の学習済み表現を対象領域で活用する。
  principle: |-
    特徴抽出器の固定・部分更新・全更新や、領域差を抑える学習を選ぶ。
  applicability: |-
    対象ラベルの有無、共有される特徴とラベル関係、分布の違いを明示する。
  limitations: |-
    負の転移や条件付き分布の変化があり、対象領域の独立データで評価する。
provenance:
  initial_creation: ai
  human_contribution: false
  ai_contributors:
    - tool: ChatGPT
      model: GPT-6.2
---

## 原理

源領域 $P_S(x,y)$ と対象領域 $P_T(x,y)$ が異なる場合、源領域で学んだ特徴抽出器を対象領域で固定して分類ヘッドだけ学ぶ方法と、全体または一部をfine-tuningする方法がある。転移効果は領域間の特徴・ラベル関係の共有に依存する。

Domain-Adversarial Neural Networkでは特徴抽出器 $F$、分類器 $C$、領域識別器 $D$ を設け、分類損失を減らしつつ、源・対象の識別が困難な特徴を学ぶ [@ganin2016domainadversarial]。概念的な目的は $\min_{F,C}\max_D (L_{\rm cls}-\lambda L_{\rm dom})$ である。領域識別器は領域分類損失を減らし、特徴抽出器は逆方向の信号を受ける。

例えば照明だけが異なる画像の分類なら照明依存の特徴を弱めることが役立つ可能性がある。一方、対象領域でラベルと照明の関係そのものが変われば領域不変な特徴だけでは足りない。

## 限界

対象ラベルの有無、ラベル集合、クラス比率、条件付き分布の変化を区別する。負の転移が起こり得るため対象領域の独立データで評価する。[自己教師あり学習](../self-supervised-contrastive-learning/self-supervised-contrastive-learning.md)、[Sim2Real](../sim-to-real-domain-randomization/sim-to-real-domain-randomization.md)を参照。

## 調査範囲

数式・例は独自解説。参照文献は既存書誌または今回確認した公開書誌・抄録に基づく。実験条件・定理の完全な精読と独立再現は未実施。

## 関連する原著研究

分類器と特徴抽出器の更新順序や初期値の影響については、[KumarらのLP-FT](../finetuning-feature-distortion/finetuning-feature-distortion.md)（分布外汎化）、[Shafahiらの特徴蒸留](../adversarially-robust-transfer-learning/adversarially-robust-transfer-learning.md)（通常追加学習による敵対的頑健性の転移）、[HuaらのRoLI](../robust-linear-initialization/robust-linear-initialization.md)（敵対的追加学習）を参照。評価対象と最適化目的は区別する必要がある。
