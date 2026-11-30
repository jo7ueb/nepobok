---
schema_version: 2
id: vision-language-model-architecture
title: "視覚言語モデルの接続構造と知覚・推論"
summary: "画像エンコーダと生成言語モデルの接続および視覚的根拠の検証を理解する。"
kind: method
domains: [artificial-intelligence, mathematics]
method:
  problem: |-
    画像の知覚情報を言語モデルの生成・推論に接続する。
  principle: |-
    画像特徴を射影やcross-attention・Querying Transformer等で言語入力へ変換する。
  applicability: |-
    画像特徴の圧縮、視覚領域探索、知覚と推論の計算予算配分。
  limitations: |-
    圧縮による位置・小物体情報の喪失や言語の事前知識に依存した回答。知覚と推論を分離評価する。
provenance:
  initial_creation: ai
  human_contribution: false
  ai_contributors:
    - tool: ChatGPT
      model: GPT-6.2
---

## 原理

画像エンコーダが $N$ 個の特徴 $z_1,\ldots,z_N$ を得るとき、射影やcross-attentionを通して言語モデルの入力に接続できる。BLIP-2は凍結した画像エンコーダと言語モデルをQuerying Transformerで接続する [@li2023blip2]。学習するqueryが画像特徴から必要な情報を集約する。

例えば196画像パッチから32個の視覚トークンを抽出すれば、後段モデルへ渡す視覚系列は短くなるが、圧縮で小物体や位置の情報を失う可能性がある。別の方式は画像パッチの射影をそのまま言語系列と結合する。

SPARCは視覚的な探索で質問に関係する領域を特定した後、選択された領域を条件に推論する二段階の設計を提案した [@avogaro2026sparc]。知覚側と推論側の計算予算を分けることが狙いであり、画像解像度と推論トークン数の配分を検討する。

## 評価と限界

正しい画像領域を見つける能力、内容の読取り、言語での推論、最終回答を分離して測る。視覚入力を変えた対照試験により言語の事前知識だけで答えていないかを検証する。画像の複数対象・時間方向の変化・OCR・空間関係などで失敗条件が異なる。[CLIP](../clip-vision-language/clip-vision-language.md)、[マルチモーダル](../multimodal-learning/multimodal-learning.md)、[推論](../reasoning-search-verification/reasoning-search-verification.md)を参照。

## 調査範囲

原理と数値例は独自解説。文献は既存書誌または今回確認した公開書誌・抄録に基づく。原著の全実験条件・定理の精読と独立再現は未実施。
