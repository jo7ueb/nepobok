---
schema_version: 1
id: ai-research-map
title: 第三次AIブーム以降のAI研究の全体マップ
summary: 2006年頃からのAI研究を構造、学習、能力、横断課題の軸で整理し、領域別の知識記事に接続する。
kind: survey
domains: [artificial-intelligence]
tags: [AI研究, 深層学習, 知識マップ]
provenance:
  initial_creation: ai
  human_contribution: false
  ai_contributors:
    - tool: ChatGPT
      model: GPT-6.2
---

## サマリー

2006年頃の深層モデルの学習の再興から、画像認識、生成、系列処理、強化学習、基盤モデル、推論・行動へ研究が広がった。これは単一の技術が古い技術を置き換え続けた歴史ではない。何を表現するか、どう学ぶか、何を実現するか、どの条件で信頼できるかという異なる問題が相互に作用する歴史である。

本稿は代表的な研究に基づく初期の知識体系であり、網羅的な系統的文献レビューではない。年代順の見通しは[技術年表](../ai-research-timeline/index.md)を参照する。調査基準日は2026-11-28であり、2026年の例も含むが最新研究の全数調査を意味しない。

## 全体像

以下は概念的な接続であり、特定の論文間の直接の影響関係を主張しない。

```text
学習・推論の数学（確率、最適化、線形代数、情報理論、制御）
  ├─ A 表現を設計する ─ MLP / CNN / RNN / Attention / SSM / GNN
  ├─ B 表現を学ぶ ─ 教師あり / 自己教師あり / 生成 / RL / 局所学習
  ├─ C 能力を実現する ─ 認識 / 生成 / 言語 / 推論 / 行動
  ├─ D 横断課題 ─ 理論 / 頑健性 / 品質保証 / 計算効率
  └─ E 応用と探究 ─ 科学・工学、その他の領域
```

Transformerは計算構造、自己回帰は確率分解、LLMは用途や規模を含む呼称であり、排他的な同一階層の分類ではない。複数の領域から同じ記事を参照することで関係を表現する。

## 領域別の知識体系

### A1 深層学習と最適化

学習できる構造と学習が選択する解の違い。

- [深層学習の再興と学習安定化](../deep-learning-revival/index.md)
- [誤差逆伝播と代替学習則](../neural-learning-rules/index.md)
- [ニューラルネットワークの最適化と暗黙的バイアス](../neural-network-optimization-implicit-bias/index.md)

### A2 画像と空間構造

局所性、残差、パッチ、集合予測。

- [CNN・ResNet・ViT](../cnn-resnet-vision-transformer/index.md)
- [物体検出・YOLO・DETR](../object-detection/index.md)

### A3 系列と反復計算

トークン間の関係、状態の記憶、計算の反復。

- [Attention・Transformer・反復計算](../attention-transformer/index.md)
- [RNN・LSTM・状態空間モデル](../recurrent-state-space-models/index.md)

### A4 多様な計算構造

グラフ、発火イベント、明示的規則と決定木。

- [GNN・SNN・ニューロシンボリックAI](../alternative-architectures/index.md)
- [決定木・アンサンブル・勾配ブースティング](../tree-ensemble-learning/index.md)

### B1 表現学習と継続学習

データからの学習信号、変化する環境への適応。

- [自己教師あり学習・対照学習・自己蒸留](../self-supervised-contrastive-learning/index.md)
- [継続学習と破滅的忘却](../continual-learning/index.md)

### B2 生成原理

データ分布の表現、学習とサンプリング。

- [自己回帰・Normalizing Flow・EBM](../generative-model-density/index.md)
- [VAE・GAN](../vae-gan/index.md)
- [拡散・Flow Matching](../diffusion-flow-matching/index.md)

### B3 強化学習・探索

報酬、価値、方策、モデルに基づく計画。

- [強化学習の価値学習と方策最適化](../reinforcement-learning-value-policy/index.md)
- [探索・計画・モデルベース強化学習](../planning-model-based-rl/index.md)

### B4 学習原理の代替

BP以外の更新・探索方法と比較条件。

- [誤差逆伝播と代替学習則](../neural-learning-rules/index.md)
- [進化戦略](../evolution-strategies/index.md)

### C1 言語と基盤モデル

事前学習、文脈内学習、事後学習、検索拡張。

- [言語モデル・基盤モデル・事後学習](../language-foundation-models/index.md)

### C2 マルチモーダル

画像と言語等の接続、知覚と生成。

- [マルチモーダル学習と視覚言語モデル](../multimodal-learning/index.md)

### C3 推論・エージェント

中間推論、探索、外部行動、推論時計算。

- [推論・AIエージェント・推論時の計算資源](../reasoning-agents-test-time-compute/index.md)
- [探索・計画・モデルベース強化学習](../planning-model-based-rl/index.md)

### C4 フィジカルAI

環境の予測、実機への転移、行動生成。

- [フィジカルAI・世界モデル・Sim2Real・VLA](../physical-ai-world-models/index.md)
- [継続学習と破滅的忘却](../continual-learning/index.md)

### D1 理論

表現可能性、最適化、汎化の区別。

- [表現能力と線形領域](../neural-network-expressivity/index.md)
- [ニューラルネットワークの最適化と暗黙的バイアス](../neural-network-optimization-implicit-bias/index.md)

### D2 信頼性と品質保証

頑健性、特徴学習、校正、分布変化。

- [敵対的サンプルの発見と発生原理](../adversarial-example-origins/index.md)
- [敵対的攻撃・防御・頑健性評価](../adversarial-robustness/index.md)
- [特徴学習と敵対的頑健性](../feature-learning-and-adversarial-robustness/index.md)
- [機械学習の品質保証・校正・分布変化](../ml-quality-assurance/index.md)

### D3 計算効率

精度、演算量、記憶、転送、実装。

- [ニューラルネットワークの計算効率と実装](../efficient-neural-computing/index.md)

### E1 科学・工学への応用

自然現象の予測、科学的知識を利用したモデル。

- [科学・工学のための機械学習](../scientific-machine-learning/index.md)

## 読み進め方

- 学習原理を理解する：A1 → D1 → B4 → D2。学習できること、表現できること、頑健であることの違いに注目する。
- 生成AIを理解する：B2 → A3 → C1 → C2 → C3。確率分布の学習と計算構造、推論時の処理を区別する。
- 物理世界への接続を理解する：A2 → B3 → C2 → C4。認識、予測、計画、制御の責務を整理する。
- 実装と評価を理解する：D3 → D2 → C4。FLOPs、メモリ転送、消費電力、品質と安全性を別々に測る。

## 初稿の範囲と今後の問い

本マップは当初の15領域すべてに記事を接続し、科学・工学への応用を補った。記事の深さには差がある。初稿段階の記事は代表原著の公開書誌・抄録を基礎とし、定量結果・理論の仮定・再現性の精査を残している。形式検証、因果推論、プライバシー、公平性、科学的発見、データと学習基盤、音声・動画、分散学習、2026年の後続研究などは次の増補対象である。

記事は継続的に更新し、文献の発表年だけで優劣や技術の影響関係を断定しない。原著の報告、編集者の整理、研究上の未解決事項と未調査事項を区別する。
