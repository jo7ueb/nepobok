---
schema_version: 2
id: lora-parameter-efficient-finetuning
title: "LoRAとパラメータ効率の高いfine-tuning"
summary: "低ランク更新による学習可能パラメータ数の削減と制約を理解する。"
kind: method
domains: [artificial-intelligence, mathematics]
method:
  problem: |-
    事前学習モデルの更新に必要な学習可能パラメータを減らす。
  principle: |-
    元の重みを固定し、低ランク行列の積で更新を表す。
  applicability: |-
    ランク・適用層・下流タスクを選択する追加学習。
  limitations: |-
    更新空間が制約され、総学習費用はパラメータ比に比例して減るとは限らない。
provenance:
  initial_creation: ai
  human_contribution: false
  ai_contributors:
    - tool: ChatGPT
      model: GPT-6.2
---

## 原理

事前学習された重み $W_0\in\mathbb R^{d_{\mathrm{out}}\times d_{\mathrm{in}}}$ を固定し、低ランクの更新

$$
W=W_0+\frac{\alpha}{r}BA
$$

を学ぶ。$B\in\mathbb R^{d_{\mathrm{out}}\times r}$、$A\in\mathbb R^{r\times d_{\mathrm{in}}}$、$r$ はランク、$\alpha$ は尺度である。全重みの更新には $d_{\mathrm{out}}d_{\mathrm{in}}$ 個のパラメータが必要だが、LoRAの更新は $r(d_{\mathrm{out}}+d_{\mathrm{in}})$ 個である。例えば4096×4096行列をランク8で更新すると16,777,216個に対して65,536個、約0.39%となる（対象行列のみ）。

学習時に基盤の重みの勾配・optimizer stateを保持しないことが利点だが、順伝播・入力に関する逆伝播や活性化の記憶は残る。基盤と更新を合成できる場合、推論時の行列積を増やさずに実行できる。

## 系譜・限界

Huらは複数の事前学習言語モデルでLoRAを評価した [@hu2022lora]。低ランク制約は更新空間を狭めるため、ランク・適用層・タスクに依存する。モデル全体の学習費用が上記の比率で減るわけではない。量子化との併用、複数アダプタの切替、忘却、データ品質が追加の検討課題である。[基盤モデル](../language-foundation-models/language-foundation-models.md)、[計算効率](../efficient-neural-computing/efficient-neural-computing.md)を参照。

## 調査範囲

原理・例は独自の解説。参照文献は既存記事の書誌または今回確認した公開書誌・抄録に基づく。実験条件・定理の完全な精読と独立再現は未実施。
