---
schema_version: 2
id: diffusion-flow-matching
title: 拡散モデルとFlow Matchingの生成原理
summary: ノイズからデータ分布へ変換する二つの生成原理を、確率的な逆過程と連続時間の速度場として比較する。
kind: survey
domains: [artificial-intelligence, mathematics]
aliases: [Diffusion Model, DDPM, Flow Matching, CFM]
tags: [生成モデル, 確率過程, 常微分方程式]
survey:
  question: |-
    ノイズからデータ分布へ移る生成原理はどう異なるか。
  scope: |-
    DDPMとConditional Flow Matchingの原著を中心とする。
  organizing_principle: |-
    確率的な逆過程、連続時間速度場、時間規約と数値計算を比較する。
  synthesis: |-
    両者は時間変化する分布を使うが、学習対象と生成計算は異なる。
  limitations: |-
    原著のモデル規模、経路、ソルバ、指標に依存し、高速化手法全般は範囲外。
  open_questions: |-
    経路選択、低予算の生成品質、条件付けの信頼性、分布被覆。
provenance:
  initial_creation: ai
  human_contribution: false
  ai_contributors:
    - tool: ChatGPT
      model: GPT-6.2
---

## 概説

拡散モデルはデータを徐々にノイズ化する過程を定義し、逆向きにデータを生成するモデルを学ぶ。Flow Matchingは簡単な分布からデータ分布へ連続的に移動する速度場を学ぶ。両者は確率分布の時間変化を利用するが、学習対象、時間方向の規約、生成時の数値計算を区別する必要がある。

## 背景

複雑な分布から直接標本を得ることは難しい。標準正規分布のような簡単な分布から出発し、変換を段階的に適用すれば、生成問題を局所的な変換の学習として扱える。以下はDDPM（Denoising Diffusion Probabilistic Model）とConditional Flow Matching（CFM）の原著を中心にした説明である。

## 原理：DDPM

### 順方向のノイズ付加

データを $x_0\in\mathbb R^d$、時刻 $t=1,\dots,T$ におけるノイズ付きの変数を $x_t$ とする。$\beta_t\in(0,1)$ をノイズ分散のスケジュール、$\alpha_t=1-\beta_t$、$\bar\alpha_t=\prod_{s=1}^{t}\alpha_s$ と定義する。$T$ は過程の長さである。

$$
q(x_t|x_{t-1})=\mathcal N(\sqrt{\alpha_t}x_{t-1},\beta_t I).
$$

これは各段階で入力を少し縮小して独立な正規ノイズを加えるMarkov過程である。$I$ は $d$ 次元の単位行列。正規分布の線形結合を用いると、元データを条件にした任意の時刻の標本を直接

$$
x_t=\sqrt{\bar\alpha_t}x_0+\sqrt{1-\bar\alpha_t}\epsilon,\quad
\epsilon\sim\mathcal N(0,I)
$$

で生成できる [@ho2020denoising, sec. 2]。平均の係数は各段階の係数の積で、累積ノイズ分散は $1-\bar\alpha_t$ となる。例えば一次元で $\bar\alpha_t=0.25,x_0=4,\epsilon=0$ なら $x_t=2$ である。これはノイズを加える計算の説明例である。

### 逆過程の学習と生成

DDPMは $p_\theta(x_{t-1}|x_t)$ をパラメータ化して学ぶ。真の逆過程はデータ分布に依存するため、順過程の式を単純に引き算しても得られない。原著の簡略化した目的（式14）は、時刻とノイズ付き標本を入力として、加えたノイズを推定するネットワーク $\epsilon_\theta$ を学ぶ。

$$
L_{\mathrm{simple}}(\theta)=
\mathbb E_{t,x_0,\epsilon}\left[\|\epsilon-\epsilon_\theta(x_t,t)\|_2^2\right].
$$

期待値はデータ、標準正規ノイズ、時刻（原著では一様な離散分布）について取る。二乗誤差を小さくすることで、ある時刻のノイズ付き標本に含まれるノイズの予測を学ぶ。これは原著の変分下界から導かれる重み付き目的の簡略形であり、全く同じ重みの尤度目的ではない [@ho2020denoising, sec. 3.4]。

生成時は近似的な標準正規分布から $x_T$ を標本化し、学習した平均と選択した分散を使って逆向きに $x_{t-1}$ を生成する。途中の標本ごとにモデル評価が必要となる。学習では任意時刻の $x_t$ を直接計算できることと対照的である。

## 原理：Flow Matching

### 分布を運ぶ速度場

こちらでは時間 $t\in[0,1]$ の0をノイズ側、1をデータ側とする。DDPMの順方向とは逆の規約である。連続的な標本軌道 $x(t)$ を

$$
\frac{dx(t)}{dt}=v_\theta(t,x(t))
$$

で定める。$v_\theta$ は位置と時刻から速度ベクトルを返す学習モデルである。初期値 $x(0)\sim p_0$ を簡単な分布から標本化し、常微分方程式（ODE）を数値積分して $x(1)$ を得る。滑らかさ等の適切な条件の下で、この流れが初期分布を別の分布へ運ぶ。

Flow Matchingでは目標の確率経路 $p_t$ を生成する速度場 $u_t$ にモデルの出力を近づける。一般に周辺速度場は直接計算しにくい。Lipmanらは条件付き経路とその速度を利用するCFMを示した [@lipman2023flow, secs. 3–4]。

### 条件付き経路の例

データ標本 $x_1$、独立な標準正規乱数 $x_0$ と、終点に残す小さな標準偏差 $\sigma_{\min}>0$ を選ぶ。原著のOT型条件付き経路を

$$
x_t=(1-(1-\sigma_{\min})t)x_0+t x_1
$$

と書くと、その条件付き軌道に沿う速度は

$$
\frac{dx_t}{dt}=x_1-(1-\sigma_{\min})x_0.
$$

例えば $x_0=-2,x_1=4,\sigma_{\min}=0.1$ なら速度は $5.8$、中点は $0.9$、終点は $3.8$ となる。終点の分布はデータと微小な正規ノイズの畳み込みであり、$\sigma_{\min}$ が正なら厳密に元の標本分布とは同一でない。

この条件付き目標を用いて

$$
L_{\mathrm{CFM}}(\theta)=
\mathbb E_{t,x_0,x_1}\left[\|v_\theta(t,x_t)-(x_1-(1-\sigma_{\min})x_0)\|_2^2\right]
$$

を最小化する。各標本の条件付き速度と周辺速度は一般に同じではない。二乗誤差の最適予測は、同じ時刻・位置での条件付き速度の条件付き期待値である。原著の条件下ではCFMと周辺速度場に対するFMの勾配が一致する（第3.2節）。したがって学習時にODEを積分せずに速度場を学べる一方、生成時には数値積分が必要である。

## 系譜・実証

HoらのDDPMは既存の拡散確率モデルとdenoising score matchingの関係を用い、CIFAR-10やLSUNの画像生成を評価した [@ho2020denoising, secs. 3–4]。LipmanらはContinuous Normalizing Flow（CNF）の学習に、拡散経路も含めた条件付き確率経路からの速度場回帰を導入した。CIFAR-10とImageNetで経路やサンプリングの比較を報告した [@lipman2023flow, secs. 4, 6]。比較結果は原著のモデル規模・経路・数値ソルバ・指標の設定に依存する。

| 観点 | DDPMの原型 | Flow Matchingの一例 |
| --- | --- | --- |
| 学習対象 | ノイズ等を予測する逆過程 | 確率経路を生成する速度場 |
| 時間 | 離散ステップ | 連続時間 |
| 生成 | 確率的逆Markov過程 | 初期乱数からODE積分 |
| 設計変数 | ノイズスケジュール、逆過程 | 確率経路、数値積分法 |

拡散モデルを全て確率的サンプラーに限定することはできない。連続時間の拡散には決定論的ODEによる表現もあり、Flow Matchingも拡散型の確率経路を扱える。上表は原型の比較であって、相互排他的な分類ではない。

### 潜在空間での拡散

Latent Diffusion Modelsは事前学習済みAutoencoderによる圧縮表現を対象に拡散過程を学ぶ [@rombach2022latentdiffusion]。画素空間より小さな潜在空間での反復は演算負荷を下げる狙いがあるが、表現の圧縮誤差が生成結果を制約する。文章などの条件付けと、拡散をどの空間で計算するかは別の設計判断である。

## 限界と未解決課題

速度場の近似誤差や数値積分の離散化誤差は生成結果に影響する。条件付き軌道が直線でも、学習される周辺速度場の軌道が必ず直線になるわけではない。モデル評価回数、演算量、実測遅延、生成品質を区別する必要がある。

経路選択の最適性、低い計算予算での標本品質、条件付き生成の信頼性、評価指標と分布の被覆の関係が比較上の問いとなる。スコアベースSDE、DDIM、Latent Diffusion、蒸留や現代の高速化手法の精査は本稿の範囲外である。

## 主要文献・関連知識

- Hoら [@ho2020denoising]：DDPMの順方向・逆方向とノイズ推定による学習。
- Lipmanら [@lipman2023flow]：条件付き確率経路を利用した速度場の回帰。
- [ニューラルネットワークの最適化](../neural-network-optimization-implicit-bias/neural-network-optimization-implicit-bias.md)：学習目的と最適化の基礎。

確認範囲は原著2件の数式・実験概要（2026-11-28）。独立再現や現代の生成モデル全体の性能比較は未実施。

## 詳細記事への入口

- [DDPM](../denoising-diffusion/denoising-diffusion.md)
- [Flow Matching](../flow-matching/flow-matching.md)
- [Score-based Generative Model](../score-based-generative-models/score-based-generative-models.md)
- [Diffusion Policy](../diffusion-policy/diffusion-policy.md)

