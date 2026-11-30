---
schema_version: 2
id: diffusion-policy
title: "Diffusion Policyと連続行動列の生成"
summary: "条件付き拡散を用いて多峰的なロボット行動をモデル化する方法を理解する。"
kind: method
domains: [artificial-intelligence, embedded-systems]
method:
  problem: |-
    同じ観測に複数の有効なロボット行動がある場合に平均化を避ける。
  principle: |-
    観測で条件付けた拡散過程で行動分布を学び標本化する。
  applicability: |-
    実演からの行動生成、制御周期と推論遅延を考慮した実機適用。
  limitations: |-
    安全な行動のみを生成する保証はなく、反復遅延・接触・未知環境への適応が課題。
provenance:
  initial_creation: ai
  human_contribution: false
  ai_contributors:
    - tool: ChatGPT
      model: GPT-6.2
---

## 原理

同じ観測から複数の有効な行動が存在する場合、二乗誤差で一点予測するとそれらの平均が不適切になることがある。例えば障害物を左または右から避ける実演を平均すると、正面へ進む行動になる可能性がある。

Diffusion Policyは観測 $o$ を条件に行動列 $A=(a_t,\ldots,a_{t+H-1})$ の分布を拡散モデルで学ぶ [@chi2023diffusionpolicy]。学習時は行動列にノイズを加え、そのノイズを条件付きネットワークで予測する。推論時はノイズから行動列を生成し、その先頭部分を実行して再観測するreceding-horizon制御が使える。生成する区間、実際に実行する区間、観測の履歴長は別の設計変数である。

## 限界

生成分布に安全な行動だけが含まれる保証はない。反復サンプリングの遅延、行動の滑らかさ、接触力、実演データの偏り、未知環境への適応が課題となる。制御周期と推論レイテンシの最悪値を評価する。[DDPM](../denoising-diffusion/denoising-diffusion.md)、[VLA](../vision-language-action-models/vision-language-action-models.md)、[フィジカルAI](../physical-ai-world-models/physical-ai-world-models.md)を参照。

## 調査範囲

数式と例は独自解説。文献は既存書誌または今回確認した公開書誌・抄録を利用する。本文全体の精査と独立再現は未実施。
