---
schema_version: 2
id: residual-learning
title: "残差接続と深層ネットワーク"
summary: "恒等経路の追加が表現と勾配に与える影響を理解する。"
kind: concept
domains: [artificial-intelligence, mathematics]
concept:
  definition: |-
    入力に学習する残差写像を加える恒等経路付きの変換。
  significance: |-
    恒等写像の表現と勾配の経路を考えることで深層化の最適化を理解できる。
  scope: |-
    入力と出力の形状、正規化・初期化・スケーリングに依存し、任意深さの学習を保証しない。
provenance:
  initial_creation: ai
  human_contribution: false
  ai_contributors:
    - tool: ChatGPT
      model: GPT-6.2
---

## 背景

深いネットワークが浅いモデルと同じ関数を表現できても、学習でその解に到達できるとは限らない。ResNetは既存の変換を残しつつ変化分を学ぶ残差ブロックを導入した [@he2016deep]。

## 原理

形状が同じ入力 $x$ と出力 $y$ に対し $y=x+F_\theta(x)$ とする。$F_\theta$ は学習する残差写像である。Jacobianは

$$
J_y=I+J_F
$$

となり、逆伝播の勾配は $J_y^\top g=g+J_F^\top g$ となる。$g$ は出力に関する勾配、$I$ は単位行列。例えば一次元で $F(x)=0.1x$ なら勾配倍率は1.1であり、残差部分のみなら0.1である。逆に $F(x)=-x$ なら倍率は0であるため、恒等経路は勾配消失の完全な防止ではない。

形状が変わる場合は射影 $P(x)$ を用いた $y=P(x)+F_\theta(x)$ 等が必要になる。恒等写像を学習するより、$F\simeq0$ を実現する方が容易な場合があるが、全てのタスクで残差が小さいとは限らない。

## 系譜と限界

画像認識のResNetからTransformerのAttentionとFFNを含む層などへ広く使われる設計である。深さ、正規化の配置、初期化、スケーリングとの組合せが学習可能性を左右する。原著の画像分類実験は特定の訓練条件であり、任意の深さへの一般化はしない。[CNNとViT](../cnn-resnet-vision-transformer/cnn-resnet-vision-transformer.md)、[正規化](../neural-normalization/neural-normalization.md)、[Attention](../attention-transformer/attention-transformer.md)を参照。

## 調査範囲

原理・例は独自の解説。参照文献は既存記事の書誌または今回確認した公開書誌・抄録に基づく。実験条件・定理の完全な精読と独立再現は未実施。
