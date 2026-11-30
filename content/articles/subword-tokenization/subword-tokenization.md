---
schema_version: 2
id: subword-tokenization
title: "Subword TokenizationとBPE"
summary: "語彙数と系列長の折衷として文字列の分割を理解する。"
kind: method
domains: [artificial-intelligence, mathematics]
method:
  problem: |-
    文字列を有限語彙のモデル入力へ変換する。
  principle: |-
    文字と単語の中間の粒度で、BPE等により頻出部分を語彙化する。
  applicability: |-
    Unicode正規化、byte fallback、空白・特殊トークン、語彙と系列長の折衷。
  limitations: |-
    tokenizerの差は損失・系列長・計算量の比較に影響する。
provenance:
  initial_creation: ai
  human_contribution: false
  ai_contributors:
    - tool: ChatGPT
      model: GPT-6.2
---

## 原理

文字列を有限語彙のID列に変換するtokenizerは、言語モデルの入力と出力のインタフェースである。語単位では未知語が生じやすく、文字単位では長い系列になる。Subwordは両者の中間に位置する。

BPE型の学習では、まず文字等の初期記号列を用意し、頻繁に隣接する記号対を統合して語彙へ加えることを繰り返す。例えば toy corpus が「a b a b a c」なら最頻対「a b」を「ab」として統合でき、列は「ab ab a c」となる。同率時の順序や境界の扱いは実装に依存する。SennrichらはBPEに基づくsubwordを機械翻訳で評価した [@sennrich2016subword]。

## 限界

異なるtokenizerでは同じ文章のトークン数が変わる。最大文脈長、単位トークンの損失、推論計算量の比較に影響する。語彙が増えると出力射影や埋め込みの容量も増える。Unicode正規化、byte fallback、空白処理、特殊トークンの区別が必要である。BPEの圧縮原理と特定の言語モデルのtokenizer実装を混同しない。[自己回帰言語モデル](../autoregressive-language-model/autoregressive-language-model.md)、[Word2Vec](../word-embeddings/word-embeddings.md)を参照。

## 調査範囲

原理と数値例は独自解説。文献は既存書誌または今回確認した公開書誌・抄録に基づく。原著の全実験条件・定理の精読と独立再現は未実施。
