---
schema_version: 2
id: retrieval-augmented-generation
title: "Retrieval-Augmented Generation（RAG）"
summary: "検索、根拠の選択、条件付き生成を異なる責務として設計する。"
kind: method
domains: [artificial-intelligence, mathematics]
method:
  problem: |-
    質問に関する外部知識を取得して生成に利用する。
  principle: |-
    質問・文書の表現で検索し、取得文書を条件とした生成を行う。
  applicability: |-
    索引、アクセス制御、根拠選択と生成を別々に設計・評価する。
  limitations: |-
    検索漏れ、古い索引、矛盾・悪意ある文書があり、引用表示だけでは主張の裏付けにならない。
provenance:
  initial_creation: ai
  human_contribution: false
  ai_contributors:
    - tool: ChatGPT
      model: GPT-6.2
---

## 原理

検索対象文書 $d$ の埋め込み $g(d)$ と質問 $q$ の埋め込み $f(q)$ から類似度を計算し、上位文書を取得する。生成器は質問と取得文書を条件とする。LewisらのRAGは検索モデルと生成モデルを統合した [@lewis2020rag]。一般的な実装では固定したtop-k文書をプロンプトへ挿入する方式もあるが、原著の確率的な周辺化と同一ではない。

二段階の例として検索が正しい根拠を取得する確率0.8、根拠がある条件で正答する確率0.9なら、正しい根拠を取得し正答する同時確率は0.72。根拠なしの正答を別に数える必要がある。検索Recall、順位、回答の根拠整合性を分離して測る。

## 限界

文書分割、索引更新、検索漏れ、矛盾する出典、悪意のある外部文書、アクセス制御が課題となる。検索結果に書かれた命令を権限ある指示と扱わない。出典を表示しただけで根拠が支持しているとは限らない。[自己回帰言語モデル](../autoregressive-language-model/autoregressive-language-model.md)、[エージェント](../reasoning-agents-test-time-compute/reasoning-agents-test-time-compute.md)を参照。

## 調査範囲

原理と例は独自解説。文献は既存の書誌または今回確認した公開書誌を利用した。全実験の精読・追試は未実施。
