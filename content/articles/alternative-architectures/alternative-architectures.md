---
schema_version: 2
id: alternative-architectures
title: GNN・SNN・ニューロシンボリックAI
summary: グラフ構造、離散イベント、記号知識を取り込むニューラルモデルの設計を整理する。
kind: survey
domains: [artificial-intelligence]
tags: [GNN, SNN, Neuro-symbolic AI]
survey:
  question: |-
    画像・系列以外の構造をニューラルモデルにどう組み込むか。
  scope: |-
    GNN、SNN、ニューロシンボリックAIの代表的な原理。
  organizing_principle: |-
    グラフ関係、離散イベント、記号規則という入力・計算構造の違い。
  synthesis: |-
    異なるデータ構造・知識を活用する設計であり、単純な性能順位ではない。
  limitations: |-
    後続研究・定理の条件・実機評価の精査は今後の対象。
  open_questions: |-
    GNNの遠距離情報、SNNの学習効率と実機利得、規則の獲得と検証。
provenance:
  initial_creation: ai
  human_contribution: false
  ai_contributors:
    - tool: ChatGPT
      model: GPT-6.2
---

## 概説

画像や系列以外にも、関係をグラフで表すデータ、イベントの発生時刻が重要なデータ、明示的な論理規則を持つ問題がある。GNN（Graph Neural Network）、SNN（Spiking Neural Network）、ニューロシンボリックAIはこれらの構造を異なる方法で組み込む。

## 原理

### GNN

ノード $v$ の第 $l$ 層の表現 $h_v^{(l)}$ を、近傍集合 $N(v)$ から集約する一般形は

$$
m_v=\operatorname{AGG}_{u\in N(v)}\psi(h_v^{(l)},h_u^{(l)}),\qquad
h_v^{(l+1)}=\phi(h_v^{(l)},m_v)
$$

である。$\psi$ はメッセージ生成、$\operatorname{AGG}$ は和や平均等の集約、$\phi$ は更新関数である。近傍の値が2,4なら平均集約は3であり、列挙順に依存しない。KipfとWellingのGCNはグラフ上の畳み込みに基づく半教師あり分類を提案した [@kipf2017gcn]。多数の層で情報を集めることと、ノード間の違いを保持することは両立しない場合がある。グラフの構造やノードの対称性が表現能力を制約する。

### SNN

SNNは連続値の活性だけではなくスパイク（離散的な発火イベント）を伝達する。簡略化したLeaky Integrate-and-Fireモデルでは膜電位 $u_t$ が

$$
u_t=\lambda u_{t-1}+I_t,\quad s_t=\mathbf{1}[u_t\geq V_{\mathrm{th}}]
$$

に従い、発火後にリセットする。$\lambda$ は漏れ係数、$I_t$ は入力、$V_{\mathrm{th}}$ は閾値、$s_t$ は発火の有無である。例えば閾値1、漏れなし、初期値0、入力0.4が続けば3ステップ目で発火する。閾値の微分は通常の勾配学習に不向きである。Surrogate Gradientは順方向に離散発火を使い、逆方向に滑らかな近似の微分を使う方法群である [@neftci2019surrogate]（方法論解説・レビュー）。

発火が疎でも、シミュレータの時間ステップ計算や実機のメモリ移動を含めると必ず省エネルギーになるとは限らない。評価は精度、遅延、イベント数、電力を区別する。

### ニューロシンボリックAI

ニューラルネットは曖昧な観測から確率的な予測を得ることに適し、記号的推論は明示した規則から結論を導く。DeepProbLogはニューラルネットの出力を確率論理プログラムへ組み込む [@manhaeve2018deepproblog]。例えば画像から数字を確率的に認識し、二つの数字の和が5という論理関係を使って結果の確率を計算する。これは学習による知覚と規則による推論の責務を分離する例である。入力認識の誤りや規則自体の誤りは残る。

## 限界と今後の問い

GNNの表現力と遠距離情報、SNNの学習効率と実機での利得、記号規則をどう獲得・検証するかが研究課題である。これらを単一の性能指標で主流モデルと比較してはならない。代表的な後続研究と定理の条件、実機評価は次の調査対象である。

## 詳細記事への入口

- [GNN・GCN・Graph Attention](../graph-neural-networks/graph-neural-networks.md)
- [SNNと時間離散化](../spiking-neural-networks/spiking-neural-networks.md)
- [ニューロシンボリック学習](../neurosymbolic-learning/neurosymbolic-learning.md)
- [決定木・勾配ブースティング](../tree-ensemble-learning/tree-ensemble-learning.md)

## 関連知識

- [学習則](../neural-learning-rules/neural-learning-rules.md)
- [表現能力](../neural-network-expressivity/neural-network-expressivity.md)

## 調査範囲

初稿（2026-11-28）。原理・具体例は独自の解説である。代表文献の公開書誌・抄録は一部照合したが、既存登録を含む全件の独立照合、本文・定量結果の精査、独立再現は未完了。
