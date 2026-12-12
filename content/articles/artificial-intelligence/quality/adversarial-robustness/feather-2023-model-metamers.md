---
schema_version: 2
id: feather-2023-model-metamers
title: "Model metamers reveal divergent invariances between biological and artificial neural networks"
summary: "人工感覚モデルが持つ不変性は人間の知覚と一致するか。 通常の頑健性評価では見落とす不変性の相違があり、モデルメタマーが補完的な評価になる。"
kind: work
domains: [artificial-intelligence, mathematics, information-security]
tags: [敵対的頑健性, 文献レビュー]
review:
  motivation: |-
    人工感覚モデルが持つ不変性は人間の知覚と一致するか。
  insight: |-
    モデルの内部表現を同じにする入力を生成し、人間にも同じ対象として認識できるかを比較する。
  proposed_method: |-
    自然刺激と内部活性が近くなるよう雑音から刺激を最適化し、視覚・聴覚モデルの複数層で人間と他モデルの認識を評価する。
  validation: |-
    著者は後段の表現に一致する刺激で人間の認識率が低下する例を報告する。モデル変更は差を縮めるが消さず、敵対的脆弱性や従来の脳ベンチマークとは別の失敗を捉える。
  findings: |-
    通常の頑健性評価では見落とす不変性の相違があり、モデルメタマーが補完的な評価になる。
  limitations: |-
    人間の認識率は特定の刺激生成・実験手順に依存する。脳内の学習原理を直接同定する実験ではない。認識実験の詳細と効果量は未照合。
reviewed_works: [feather2023model-metamers]
provenance:
  initial_creation: ai
  human_contribution: false
  ai_contributors:
    - tool: ChatGPT
      model: GPT-6.2
---

## 背景と読み方

[@feather2023model-metamers]。人工感覚モデルが持つ不変性は人間の知覚と一致するか。 モデルの内部表現を同じにする入力を生成し、人間にも同じ対象として認識できるかを比較する。

## 原理と具体例

二つの画像がエンコーダで同じ表現になるなら、その表現だけを利用する決定論的な下流分類器は両画像を区別できない。しかし人間にとって同じかどうかは別の観測である。ここでは脆弱性だけでなく、不変になってはいけない情報を失う問題が重要になる。

## 検証結果の解釈と関連知識

[Tramèr et al. (2020)](tramer2020-invariance-sensitivity.md)を参照。人間・他モデルの認識比較と頑健化条件を本文の図・補遺で精査する。

## 根拠・検証範囲

[原典・抄録](https://doi.org/10.1038/s41593-023-01442-0)。2026-12-12にPubMed抄録、Nature・PMC公開本文検索抜粋（図2）を確認した初稿。未確認の数値・条件・証明は確定した知識として扱わない。独立再現は未実施。抄録全文・翻訳・原著図表の転載は行わず、独自要約と原典リンクを用いる（転載許諾未確認）。
