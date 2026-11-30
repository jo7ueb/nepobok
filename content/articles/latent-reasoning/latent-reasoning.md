---
schema_version: 2
id: latent-reasoning
title: "潜在空間での推論とCoconut"
summary: "言語トークンを出力する推論と連続潜在状態を反復する推論を区別する。"
kind: method
domains: [artificial-intelligence, mathematics]
method:
  problem: |-
    推論中の計算を離散トークンの出力だけに限定しない。
  principle: |-
    Coconut等では連続隠れ状態を次の入力表現として反復利用する。
  applicability: |-
    潜在状態の次元と入力が対応する設計、停止条件・計算予算の設定。
  limitations: |-
    潜在状態の解釈・忠実性、長さ外挿、停止条件、学習信号が課題。
provenance:
  initial_creation: ai
  human_contribution: false
  ai_contributors:
    - tool: ChatGPT
      model: GPT-6.2
---

## 原理

通常の自己回帰LMは隠れ状態 $h_t$ を語彙上の分布へ射影し、離散トークンを選び、その埋め込みを次の入力に使う。Coconut（Chain of Continuous Thought）は推論中の最後の隠れ状態を直接次の入力埋め込みとして渡す設計を検討した [@hao2024coconut]。概念的には $e_{t+1}=h_t$（次元が対応する場合）とする。

例えば選択肢AとBに関する情報を一つの連続ベクトルに含める余地があり、途中で一つの離散語へ確定させない設計が可能になる。ただし連続状態が必ず複数の候補や探索木を正確に表すことは意味しない。

Looped Transformerも深さ方向の反復により潜在表現を更新するが、系列の次入力として隠れ状態を再利用する方式とは計算グラフが異なる。VLAにおけるLaST₀は物理状態に関する潜在時空間推論を扱う [@liu2026last]。

## 限界

潜在状態の解釈、停止条件、反復数の外挿、学習信号、推論予算を評価する。文章で中間過程を表示しないことは内部過程の正しさを意味しない。離散CoTとの比較には同等の総演算量や学習データが必要である。[Looped Transformer](../looped-transformer/looped-transformer.md)、[推論と探索](../reasoning-search-verification/reasoning-search-verification.md)、[VLA](../vision-language-action-models/vision-language-action-models.md)を参照。

## 調査範囲

原理と数値例は独自解説。文献は既存書誌または今回確認した公開書誌・抄録に基づく。原著の全実験条件・定理の精読と独立再現は未実施。
