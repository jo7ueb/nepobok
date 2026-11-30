---
schema_version: 2
id: mixture-of-experts
title: "Mixture of Experts（MoE）"
summary: "入力依存ルーティングによる疎な計算とパラメータ・通信の関係を理解する。"
kind: method
domains: [artificial-intelligence, computer-engineering]
method:
  problem: |-
    総パラメータ容量を拡大しながら入力ごとの計算を疎にする。
  principle: |-
    ルータで専門家の部分集合を選択して出力を統合する。
  applicability: |-
    入力依存の疎な計算、専門家配置・負荷分散・通信の設計。
  limitations: |-
    全専門家の記憶、all-to-all通信、負荷偏りがあり、解釈可能な専門性は保証されない。
provenance:
  initial_creation: ai
  human_contribution: false
  ai_contributors:
    - tool: ChatGPT
      model: GPT-6.2
---

## 原理

専門家 $f_i(x)$ とルータ $g_i(x)$ から $y=\sum_{i\in S(x)}g_i(x)f_i(x)$ を得る。$S(x)$ は選択した専門家集合。top-1 routingなら入力ごとに一つの専門家を実行する。例えば16専門家の各FFNが同じサイズなら、top-2では専門家部分の演算は全16個を実行する場合の1/8程度となる。ただしAttention、ルータ、通信を除いた説明である。

Switch Transformerはtop-1 routingによって疎な専門家モデルのスケーリングを検討した [@fedus2022switch]。特定の専門家への集中は他の専門家を十分学習させず、負荷不均衡を起こす。負荷平準化の補助目的、専門家ごとの容量、トークンの配送方式が必要となる。

## 評価

総パラメータ数とトークンごとの活性パラメータ数を区別する。全専門家の記憶容量、デバイス間all-to-all通信、バッチサイズ、専門家の利用率、待ち時間を測る。疎な計算による実時間の改善は実装に依存する。専門家が人間に解釈可能な専門領域に対応する保証もない。[計算効率](../efficient-neural-computing/efficient-neural-computing.md)、[Scaling Law](../language-model-scaling-laws/language-model-scaling-laws.md)を参照。

## 調査範囲

数式と例は独自解説。文献は既存書誌または今回確認した公開書誌・抄録を利用する。本文全体の精査と独立再現は未実施。
