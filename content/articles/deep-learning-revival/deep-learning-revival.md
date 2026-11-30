---
schema_version: 2
id: deep-learning-revival
title: 深層学習の再興と学習安定化
summary: 2006年頃の層別事前学習から活性化関数、正規化、残差学習へ至る問題設定を整理する。
kind: survey
domains: [artificial-intelligence]
tags: [DBN, RBM, Autoencoder, 正規化]
survey:
  question: |-
    深いモデルを有限の資源で学べるようにした要因は何か。
  scope: |-
    2006年頃の層別事前学習から活性化・初期化・正規化・残差学習まで。
  organizing_principle: |-
    表現能力、信号伝播、最適化、データ・計算資源を区別する。
  synthesis: |-
    BPの再発明ではなく、構造・学習法・データ・GPUの相互発展である。
  limitations: |-
    各要因の独立した寄与は複合的な実証だけでは確定しない。
  open_questions: |-
    層別学習の必要性、正規化の機序、非BP学習のスケーリング。
provenance:
  initial_creation: ai
  human_contribution: false
  ai_contributors:
    - tool: ChatGPT
      model: GPT-6.2
---

## 概説

第三次AIブームの起点の一つは、2006年頃に深いネットワークの訓練が再び注目されたことである。BP（誤差逆伝播法）自体は以前から存在した。課題は深い関数を定義できるかではなく、有限のデータと計算資源から有用な内部表現を学べるかだった。層別事前学習、活性化、初期化、正規化、残差接続はその異なる側面に対処する。

## 背景と原理

### Restricted Boltzmann Machine（RBM）とDeep Belief Network（DBN）

RBMは可視変数 $v$ と隠れ変数 $h$ を二部グラフで結ぶ確率モデルである。二値変数の例では、エネルギーを

$$
E(v,h)=-a^\top v-b^\top h-v^\top Wh,\qquad
p(v,h)=\frac{\exp(-E(v,h))}{Z}
$$

と定義する。$a,b$ はバイアス、$W$ は層間結合、$Z$ は全状態の指数重みの和である。低エネルギーの組合せほど高い確率を持つ。同じ層内に結合がないので相手側を条件にすると各ユニットを独立に標本化できる。ただし $Z$ の正確な計算は一般に指数的な状態数を伴う。

HintonらのDBNは層ごとの貪欲な学習による深層生成モデルを提案した [@hinton2006deepbelief]。下層で得た表現を上層の学習データにすることで、最初から全層を同時に調整する問題を緩和する。DBNはRBMを積み重ねる学習手順と、最上位に無向結合を持つ生成モデルの構造を区別して理解する必要がある。

### Autoencoder

エンコーダ $z=f_\theta(x)$ は観測 $x$ を内部表現 $z$ に変換し、デコーダ $\hat x=g_\phi(z)$ は入力を復元する。平均二乗再構成誤差なら

$$
L(\theta,\phi)=\mathbb E_x\|x-g_\phi(f_\theta(x))\|_2^2
$$

を最小化する。例えば2次元のデータがほぼ直線上に分布すれば、1次元の内部表現でも多くの情報を保持できる。ボトルネックがなければ恒等写像で損失を小さくできるため、有用な表現を得るには次元・ノイズ・正則化などの設計が重要となる。HintonとSalakhutdinovは深層Autoencoderによる次元削減を報告した [@hinton2006reducing]。確率的な潜在変数モデルであるVAEとは同じ目的ではない。

### 活性化と正規化

Sigmoidの導関数は最大でも1/4であり、深い連鎖で重みのJacobianとともに積になる。小さな因子が続けば勾配が減衰する。ReLUは正の領域で導関数1だが負の領域では0であり、勾配消失の万能な解ではない。初期化は層間の信号や勾配の分散を制御する。

Batch Normalization（BN）はミニバッチのある特徴成分 $x_i$ に対し平均 $\mu_B$ と分散 $\sigma_B^2$ を計算し、

$$
y_i=\gamma\frac{x_i-\mu_B}{\sqrt{\sigma_B^2+\epsilon}}+\beta
$$

と変換する。$\epsilon>0$ は数値安定化、$\gamma,\beta$ は学習する尺度とシフトである。例として値1と3は平均2、分散1なので、$\epsilon$ を無視すれば-1と1に正規化される。原著は訓練の効率化を報告した [@ioffe2015batchnormalization]。Internal Covariate Shiftの低減を提案動機とするが、これが全ての改善の原因であると断定しない。推論時は通常、学習中に蓄積した統計を使用する。Layer Normalizationでは一般に各例の特徴方向で統計を取るため、バッチに対する依存性が異なる。

## 系譜・限界・今後の問い

2006年の事前学習と2010年代の教師あり深層学習は対立する思想ではない。2012年のAlexNetは大規模ImageNet画像分類にGPUと深いCNNを適用し、非飽和活性化関数等を利用した [@krizhevsky2012imagenet]。これはデータ・演算基盤・学習方法を組み合わせた実証である。GPU、大規模データ、学習アルゴリズム、モデル構造が相互に変わった。現代の事前学習は主に大規模データから再利用可能な表現・分布を学ぶ役割も持つ。層別学習の必要性、正規化の効果の機序、非BP学習のスケーリングはそれぞれ独立した研究上の問いである。

## 詳細記事への入口

- [RBM・Contrastive Divergence](../restricted-boltzmann-machine/restricted-boltzmann-machine.md)
- [DBN・層別事前学習](../deep-belief-network/deep-belief-network.md)
- [Autoencoder](../autoencoder/autoencoder.md)
- [活性化関数](../activation-functions/activation-functions.md)
- [Xavier・He初期化](../weight-initialization/weight-initialization.md)
- [Batch Normalization・Layer Normalization](../neural-normalization/neural-normalization.md)
- [残差接続](../residual-learning/residual-learning.md)

## 関連知識

- [学習則と誤差逆伝播](../neural-learning-rules/neural-learning-rules.md)
- [最適化と暗黙的バイアス](../neural-network-optimization-implicit-bias/neural-network-optimization-implicit-bias.md)
- [CNNと残差接続](../cnn-resnet-vision-transformer/cnn-resnet-vision-transformer.md)
- [VAEとGAN](../vae-gan/vae-gan.md)

## 調査範囲

初稿（2026-11-28）。原理・具体例は独自の解説である。代表文献の公開書誌・抄録は一部照合したが、既存登録を含む全件の独立照合、本文・定量結果の精査、独立再現は未完了。
