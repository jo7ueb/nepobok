---
schema_version: 2
id: word-embeddings
title: "Word2Vecと分布表現"
summary: "語の文脈による表現学習と文脈依存表現の違いを理解する。"
kind: method
domains: [artificial-intelligence, mathematics]
method:
  problem: |-
    語の共起文脈から数値表現を学ぶ。
  principle: |-
    Skip-gramやCBOWで中心語と周辺語の予測を学び、softmax等を利用する。
  applicability: |-
    コーパス、語彙・文脈窓、効率的な近似と静的埋め込みの用途。
  limitations: |-
    多義語の文脈依存性を直接表せず、共起と類義・因果関係は異なる。コーパスの偏りにも依存する。
provenance:
  initial_creation: ai
  human_contribution: false
  ai_contributors:
    - tool: ChatGPT
      model: GPT-6.2
---

## 原理

単語 $w$ の埋め込み $v_w$ と文脈語 $c$ の出力側埋め込み $u_c$ を学習する。Skip-gramの基本形は中心語から周辺語を予測し、例えば

$$
p(c\mid w)=\frac{\exp(u_c^\top v_w)}{\sum_j\exp(u_j^\top v_w)}
$$

の対数尤度を最大化する。CBOWは逆に周辺語から中心語を予測する。Mikolovらはこれらの効率的な語表現学習を検討した [@mikolov2013word2vec]。語彙が大きいと全語彙softmaxが高価であり、階層softmaxや後続のnegative sampling等の近似を使う設計がある。

例えば文脈内で頻繁に似た語と共起する単語は近い埋め込みを得る可能性がある。ただし共起は類義性に限らず、反義や話題の関係も含む。

## 限界

静的な語埋め込みは同じ単語に原則同じベクトルを割り当てるため、多義語の文脈ごとの意味を直接表さない。BERT等の文脈依存表現は入力全体に応じて表現を変える。類似度と意味の同一性、因果関係を区別する。語彙、学習コーパス、頻度・文化的偏りによって表現が変わる。[BERT](../bert-masked-language-model/bert-masked-language-model.md)、[対照学習](../contrastive-learning/contrastive-learning.md)を参照。

## 調査範囲

原理と数値例は独自解説。文献は既存書誌または今回確認した公開書誌・抄録に基づく。原著の全実験条件・定理の精読と独立再現は未実施。
