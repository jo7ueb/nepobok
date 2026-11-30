---
schema_version: 2
id: speech-representation-learning
title: "音声認識と自己教師あり音声表現"
summary: "波形から系列表現を学び、音声認識へ転移する原理を理解する。"
kind: method
domains: [artificial-intelligence, mathematics]
method:
  problem: |-
    波形から音声認識に有用な系列表現を得る。
  principle: |-
    短時間のスペクトル表現や波形の自己教師あり学習を用い、下流認識へ転移する。
  applicability: |-
    波形、時間フレームと出力文字列の対応、言語に応じたWER等の評価。
  limitations: |-
    雑音・話者・方言・未知言語・ストリーミング遅延の条件に依存する。
provenance:
  initial_creation: ai
  human_contribution: false
  ai_contributors:
    - tool: ChatGPT
      model: GPT-6.2
---

## 背景

音声は時間とともに変化する波形であり、話速や発音の違いによって文字列との対応が変わる。音声認識は入力波形から文字・単語系列を推定する。フレームと出力文字の長さは一般に一致しない。

## 原理

標本化周波数 $f_s$ の波形 $x[n]$ を窓 $w[n]$ で区切った短時間Fourier変換は

$$
X(m,k)=\sum_n x[n]w[n-mR]e^{-2\pi \mathrm{i}kn/N}
$$

である。$R$ はフレーム間隔、$N$ は変換長。16 kHzで25 msなら400標本、10 msのhopは160標本となる。スペクトル特徴を使う方式と波形を学習可能な変換へ直接入れる方式がある。

wav2vec 2.0は波形の潜在表現をマスクし、文脈から正しい量子化表現を識別する自己教師あり学習を行う [@baevski2020wav2vec]。ラベル付き音声を使う下流学習と、ラベルのない事前学習を区別する。

## 評価・限界

Word Error Rateは $(S+D+I)/N_w$（置換・削除・挿入数を正解単語数で割る）。言語によって単語の区切りが異なり、文字誤り率も有用である。雑音、話者、方言、未知言語、ストリーミング遅延を明示する。[自己教師あり学習](../self-supervised-contrastive-learning/self-supervised-contrastive-learning.md)、[系列モデル](../recurrent-state-space-models/recurrent-state-space-models.md)を参照。

## 調査範囲

原理・例は独自の解説。参照文献は既存記事の書誌または今回確認した公開書誌・抄録に基づく。個別実験・定理の精読と追試は未実施。
