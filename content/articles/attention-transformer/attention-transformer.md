---
schema_version: 2
id: attention-transformer
title: AttentionとTransformerの原理・反復計算
summary: 系列内の情報交換と深さ方向の反復を区別し、Attentionの数式、計算量、Universal Transformerの意義と限界を整理する。
kind: survey
domains: [artificial-intelligence, mathematics]
aliases: [Attention, Transformer, Universal Transformer]
tags: [系列モデル, 反復計算]
survey:
  question: |-
    Attentionによる位置間の情報交換と深さ方向の反復計算をどのように区別できるか。
  scope: |-
    Transformer・Universal Transformerの原理解説と、2026-11-28時点の代表的な関連研究の公開書誌・抄録に基づく追加整理。
  organizing_principle: |-
    位置間の情報交換、自己回帰生成、重み共有による反復、計算資源を区別する。
  synthesis: |-
    同じ変換を反復すればパラメータ数を増やさず実効計算深度を増やせるが、演算量や推論能力は別の問題である。
  limitations: |-
    密な自己Attentionの計算量は系列長の二乗に増え、長い反復や長文脈での性能改善は保証されない。新規文献の定量結果・定理の精査と独立再現は未実施。
  open_questions: |-
    同一計算予算での独立層と重み共有の比較、反復回数の外挿、停止条件の信頼性、長文脈の効率。現代手法の定量結果の確認不足と研究上の未解決課題は区別する。
provenance:
  initial_creation: ai
  human_contribution: false
  ai_contributors:
    - tool: ChatGPT
      model: GPT-6.2
---

Transformerは系列の各位置が他の位置から必要な情報を集めるAttentionと、位置ごとの非線形変換を組み合わせるネットワーク構造である。標準Transformerの層を順に適用すること、次トークンを逐次生成すること、同一の変換を深さ方向に反復することは別の計算である。Universal Transformer（UT）は最後の考え方を明示的に取り入れる。長い系列を扱えることや反復を増やせること自体は、任意の推論能力を保証しない。

## 背景

系列における語や観測値の意味は周辺の要素によって変わる。RNN（Recurrent Neural Network）では、前の状態に現在の入力を加えて新しい状態を作る。情報の経路が時間方向につながるため、離れた要素の関係を学ぶには中間状態を経由する。Attentionでは各位置間の関係を直接計算することができる。Bahdanauらは2014年初出の翻訳モデルで、固定長ベクトルのみに入力を圧縮する問題に対し、出力位置ごとに入力の関連部分を重み付きで参照する方法を示した [@bahdanau2015attention]。Vaswaniらは2017年、系列方向の再帰や畳み込みを用いずに翻訳モデルを構成した [@vaswani2017attention, secs. 1–3]。

## 原理

### Scaled Dot-Product Attention

位置ごとの特徴を行に並べた行列を $X\in\mathbb{R}^{n\times d}$ とする。$n$ は系列長、$d$ は特徴次元である。学習される重み行列 $W_Q,W_K,W_V$ により、問い合わせ $Q=XW_Q$、照合用のキー $K=XW_K$、取り出す内容 $V=XW_V$ を作る。$Q,K$ の列数を $d_k$、$V$ の列数を $d_v$ とする。

$$
A=\operatorname{softmax}_{\mathrm{row}}\left(\frac{QK^\top}{\sqrt{d_k}}\right),\qquad Y=AV.
$$

$A$ は $n\times n$ の行列で、$A_{ij}$ は位置 $i$ が位置 $j$ の値をどれだけ取り込むかを表す。行ごとのsoftmaxはスコア $s_j$ を $\exp(s_j)/\sum_l\exp(s_l)$ に変換し、各行の重みの合計を1にする。出力 $Y$ の各行は値ベクトルの重み付き和である。

例えば二つのキーへのスコアが $(0,\log 3)$ なら重みは $(1/4,3/4)$ となる。値がそれぞれ $(4,0),(0,8)$ なら結果は $(1,6)$ である。これは説明用の計算で、Attentionの重みが常に人間の考える重要度と一致するという主張ではない。

内積を $\sqrt{d_k}$ で割るのは、独立で平均0・分散1の成分を仮定すると内積の分散が $d_k$ になるためである。スケールを調整することでsoftmaxの極端な飽和を緩和する意図がある [@vaswani2017attention, sec. 3.2.1]。実際の学習済み特徴に独立性が成立するとは限らない。

### Multi-Head Attentionと層構造

複数の独立した射影でAttentionを計算し、それぞれの出力を連結して再射影する。これにより位置間の異なる関係を同時に扱う余地を持たせる。位置ごとのFeed-Forward Network（FFN）は各位置に同じ非線形変換を適用する。残差接続と正規化はこれらの変換の学習を支える。位置情報を加えなければ、マスクのない自己Attentionは入力位置の置換に対して同じ置換で出力するため、語順そのものを識別できない。原著は正弦・余弦による位置符号化を採用した [@vaswani2017attention, secs. 3.1–3.5]。

自己回帰型のデコーダは未来のトークンにAttentionできないようにマスクする。学習時は既知の正解系列を用いて位置ごとの計算を並列化できる一方、生成時は未知の次トークンを順次決める必要がある。

### 深さ方向の反復

通常の層を $H^{(l+1)}=F_l(H^{(l)})$ と表す。$H^{(l)}$ は第 $l$ 層における全位置の状態、$F_l$ はその層の変換であり、層ごとに異なるパラメータを持てる。重み共有型の反復は概念的に

$$
H^{(t+1)}=F_\theta(H^{(t)},t)
$$

と表せる。$t$ は反復番号、$\theta$ は共有パラメータである。位置方向の並列性を保ちながら、同じ種類の処理を複数回適用する。UTはこの考え方と位置ごとの動的な停止機構を組み合わせた [@dehghani2019universal, secs. 2.1–2.2]。停止機構は位置ごとの累積停止確率で反復の終了を制御する。単純にネットワークを無限に回す方法ではない。

## 系譜と実証

2017年のTransformer原著はWMT14の翻訳実験を通じて、系列方向の再帰を省いても高品質の系列変換が可能であることを報告した（第6節）。2019年のUTはアルゴリズム的課題、言語理解、翻訳で標準Transformerと比較し、反復による改善を報告した（第3節）。これらは対象課題と実験条件に限定された結果であり、任意の長さへの外挿や現代のLLMの推論性能を保証しない。理論的なTuring完全性の議論も精度・計算資源等の仮定を伴う。

### 2025年以降のLooped Transformer

Saunshiらは、$k$ 層のブロックを $L$ 回反復するモデルと、独立な $kL$ 層のモデルを比較した [@saunshi2025looped]。原著は合成推論課題や言語モデルの実験で、パラメータの増加とは独立に実効的な計算深度が重要となる場合を示している。例えば4層を8回共有すれば32層相当の変換を適用するが、共有部分のパラメータ数は4層分である。演算量が4層分になるわけではない。

2026年のLoopFormerは、推論時の計算予算に応じた反復回数の変化に対応するため、異なる長さの計算軌道を整合させる学習を提案している [@jeddi2026loopformer]（ICLR 2026）。重み共有によるパラメータ削減、反復回数による演算量増加、文章としての中間推論の生成は別の機構である。

## 限界と未解決課題

密な自己Attentionではスコア行列の要素数が $n^2$ となる。特徴次元を固定したとき計算量は系列長の二乗に増える。行列を全て保存しない実装でも、計算量・メモリ転送・実際の遅延は別々に評価すべきである。深さ方向の反復回数を増やせばパラメータ数を変えずに演算量を増やせるが、学習時より長い反復で性能が向上するとは限らない。

今後の調査課題は、同一計算予算での層の独立化と重み共有の比較、学習時と推論時の反復回数の外挿、停止条件の信頼性、長文脈の効率である。現代のLooped Transformerの定量結果・仮定の精査やSSMとの同条件比較は本稿の確認範囲外であり、分野として未解決であることと混同しない。

## 主要文献・関連知識

- Vaswaniら [@vaswani2017attention]：Transformerの基本構造、Attentionの定義、翻訳実験。
- Dehghaniら [@dehghani2019universal]：共有変換の反復と動的停止、アルゴリズム的課題等での評価。
- [ニューラルネットワークの表現能力](../neural-network-expressivity/neural-network-expressivity.md)：表現できることと学習できることの違い。
- [最適化と暗黙的バイアス](../neural-network-optimization-implicit-bias/neural-network-optimization-implicit-bias.md)：学習が選択する解の性質。

調査範囲はTransformer・UTの原理解説と、Bahdanauら・Saunshiら・Jeddiらの公開書誌・抄録による追加整理（2026-11-28確認）。新規追加文献の定量結果・定理の精査、独立再現は未実施。

## 詳細記事への入口

- [Looped Transformer・適応的計算深度](../looped-transformer/looped-transformer.md)
- [S4・Mamba](../selective-state-space-models/selective-state-space-models.md)
- [FlashAttention](../attention-memory-io/attention-memory-io.md)
- [KV Cache・推論サービング](../kv-cache-serving/kv-cache-serving.md)

