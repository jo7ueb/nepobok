---
schema_version: 2
id: multimodal-learning
title: マルチモーダル学習と視覚言語モデル
summary: 画像・言語など異なる観測を共有表現や生成モデルで接続する方法を整理する。
kind: survey
domains: [artificial-intelligence]
tags: [CLIP, VLM, BLIP-2, マルチモーダル]
survey:
  question: |-
    異なる観測形式の対応をどう学び推論へ利用するか。
  scope: |-
    画像・言語・音声の対応、CLIP、視覚言語生成の代表原理。
  organizing_principle: |-
    共有埋め込み、生成器への条件付け、根拠に基づく理解を区別する。
  synthesis: |-
    表現の整合と内容理解・推論は別能力である。
  limitations: |-
    言語の事前知識による推測と視覚的根拠に基づく回答を区別する必要がある。
  open_questions: |-
    空間・時間関係、数量、音声同期、分布外観測、計算効率。
provenance:
  initial_creation: ai
  human_contribution: false
  ai_contributors:
    - tool: ChatGPT
      model: GPT-6.2
---

## 概説

マルチモーダル学習は画像、言語、音声など異なる形式のデータ間の対応を学ぶ。CLIPは画像と文章の対応を共有埋め込み空間で表す。視覚言語モデル（VLM）は画像表現を言語生成の条件に利用できる。埋め込みの対応、内容の理解、根拠に基づく推論は別の能力である。

## 原理

### 対照学習による対応付け

画像 $x_i$、対応するテキスト $t_i$ をそれぞれ画像エンコーダ $f$ とテキストエンコーダ $g$ に通し、単位長のベクトル $u_i,v_i$ を得る。バッチ内の全組合せのスコアを $s_{ij}=u_i^\top v_j/\tau$ とする。$\tau>0$ は温度である。画像から正しい文章を選ぶ損失は

$$
L_{I\to T}=-\frac1n\sum_i\log\frac{\exp(s_{ii})}{\sum_j\exp(s_{ij})}
$$

となる。テキストから画像を選ぶ方向も併用する。$n$ はペア数、$i,j$ は画像と文章の番号である。例えば二つの候補スコアが2と0なら、前者のsoftmax確率は約0.881となる。CLIPは自然言語による画像表現の事前学習とゼロショット分類を評価した [@radford2021clip]。

分類時にクラス名を文章に変換して画像との類似度を比較できるが、クラス名の表現やプロンプトに影響される。画像中の全ての物体や空間関係を正しく把握する保証はない。

### 言語生成への接続

画像エンコーダが得た表現 $z=f(x)$ を変換器 $P$ によって言語モデルで扱える表現に写し、文章 $y$ の分布 $p_\theta(y\mid P(z),t)$ を学ぶ。$t$ は質問や指示である。BLIP-2では凍結した画像エンコーダとLLMの間をQuerying Transformerで橋渡しする [@li2023blip2]。既存の大規模モデルを再利用する設計であり、すべてを最初から学習する方法とは異なる。

画像・文章の対応付けだけでなく、画像条件付きの文章生成、文章条件付きの画像生成、音声・動画との統合などが考えられる。生成モデルの種類とモダリティの融合方式は独立した設計軸である。

2026年のSPARCは知覚と推論を段階として分離し、関連領域の探索と後続の推論に異なる計算予算を配分する方法を提案した [@avogaro2026sparc]。誤った知覚を後段の推論が必ず訂正できるわけではないという問題意識に位置づけられる。

## 系譜・限界・未解決課題

対照学習による表現共有から、言語生成器との接続、複数の入出力モダリティの統合へ研究が広がった。視覚的な根拠を伴う回答か、言語の事前知識から推測した回答かを区別する評価が必要である。空間・時間の関係、数量、音声との同期、分布外の観測、計算効率が今後の調査対象となる。

## 詳細記事への入口

- [CLIP](../clip-vision-language/clip-vision-language.md)
- [VLM・BLIP-2・SPARC](../vision-language-model-architecture/vision-language-model-architecture.md)
- [音声認識と自己教師あり音声表現](../speech-representation-learning/speech-representation-learning.md)
- [動画理解・時空間Attention](../video-spatiotemporal-learning/video-spatiotemporal-learning.md)

## 関連知識

- [自己教師あり学習](../self-supervised-contrastive-learning/self-supervised-contrastive-learning.md)
- [CNN・ViT](../cnn-resnet-vision-transformer/cnn-resnet-vision-transformer.md)
- [言語モデル](../language-foundation-models/language-foundation-models.md)
- [拡散モデル](../diffusion-flow-matching/diffusion-flow-matching.md)

## 調査範囲

初稿（2026-11-28）。原理・具体例は独自の解説である。代表文献の公開書誌・抄録は一部照合したが、既存登録を含む全件の独立照合、本文・定量結果の精査、独立再現は未完了。
