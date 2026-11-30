---
schema_version: 2
id: vision-language-action-models
title: "Vision-Language-Actionモデル（VLA）"
summary: "視覚言語の事前学習をロボットの行動表現へ接続する原理を理解する。"
kind: method
domains: [artificial-intelligence, embedded-systems]
method:
  problem: |-
    視覚・言語指示・ロボット状態を行動に接続する。
  principle: |-
    観測と指示で条件付けた行動分布を、離散トークンまたは連続行動列として学習する。
  applicability: |-
    行動単位・正規化、ロボット機種、制御周期、下位制御器と安全制約を設計する。
  limitations: |-
    実行時分布のずれと誤り蓄積、遅延・行動範囲が問題となり、安全制御器を代替しない。
provenance:
  initial_creation: ai
  human_contribution: false
  ai_contributors:
    - tool: ChatGPT
      model: GPT-6.2
---

## 原理

画像 $o$、言語指示 $\ell$、ロボット状態 $s$ を条件として行動分布 $p_\theta(a\mid o,\ell,s)$ を学ぶ。離散化された行動トークンを自己回帰で生成する形式と、連続行動または行動列を直接モデル化する形式がある。例えば関節角の増分を範囲 $[-1,1]$ の256区間に分けると量子化刻みは約0.0078となる。行動の単位と正規化を明示する。

RT-2は視覚言語モデルの知識を行動トークン生成に接続する方法を報告した [@brohan2023rt2]。OpenVLAは公開可能な視覚言語行動モデルとしてロボット実演データを活用した [@kim2024openvla]。自然言語の理解と、異なるロボットの動作空間への転移は別の能力である。

## 限界

学習分布と実行時の状態分布がずれると誤りが累積する。モデルの生成周期より高い周波数で制御する下位制御器、行動の安全範囲、センサの遅延、緊急停止が必要になる。VLAは安全制御器の代替ではない。タスク成功率、初期状態、ロボット機種、環境、試行数を明示する。[CLIP](../clip-vision-language/clip-vision-language.md)、[Diffusion Policy](../diffusion-policy/diffusion-policy.md)、[Sim2Real](../sim-to-real-domain-randomization/sim-to-real-domain-randomization.md)を参照。

## 調査範囲

数式と例は独自解説。文献は既存書誌または今回確認した公開書誌・抄録を利用する。本文全体の精査と独立再現は未実施。
