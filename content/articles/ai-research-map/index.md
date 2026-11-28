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

本稿は代表的な研究に基づく知識体系の初版であり、網羅的な系統的文献レビューではない。年代順の見通しは[技術年表](../ai-research-timeline/index.md)を参照する。調査基準日は2026-11-28であり、2026年の例も含むが最新研究の全数調査を意味しない。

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

概説・比較記事で問題設定を理解し、続く詳細記事から原理、数式、限界、主要文献へ進む。領域の順序は学習の入口であり、分類の排他性や学術的な優先順位を示さない。技術は複数の分野を横断するが、一覧では主となる場所に一度だけ配置した。

### A1 深層学習と最適化

多層モデルが学習可能になった背景、学習安定性と最適化。

- [深層学習の再興（概説）](../deep-learning-revival/index.md)
- [RBM・Contrastive Divergence](../restricted-boltzmann-machine/index.md)
- [DBN・層別事前学習](../deep-belief-network/index.md)
- [活性化関数](../activation-functions/index.md)
- [Xavier・He初期化](../weight-initialization/index.md)
- [Batch Normalization・Layer Normalization](../neural-normalization/index.md)
- [残差接続](../residual-learning/index.md)
- [SGD・Momentum・Adam・AdamW](../stochastic-gradient-optimization/index.md)
- [正則化・Dropout・早期停止](../regularization-dropout/index.md)
- [最適化と暗黙的バイアス](../neural-network-optimization-implicit-bias/index.md)

### A2 画像・音声・動画の構造

局所性、パッチ、集合予測、時間・空間構造。

- [CNN・ResNet・ViT（概説）](../cnn-resnet-vision-transformer/index.md)
- [CNN・受容野](../convolutional-neural-networks/index.md)
- [Vision Transformer](../vision-transformer/index.md)
- [物体検出・YOLO・DETR](../object-detection/index.md)
- [セグメンテーション・U-Net](../image-segmentation/index.md)
- [音声認識と自己教師あり音声表現](../speech-representation-learning/index.md)
- [動画理解・時空間Attention](../video-spatiotemporal-learning/index.md)

### A3 系列と反復計算

再帰・状態空間・Attention・深さ方向の計算を区別する。

- [Attention・Transformer（概説）](../attention-transformer/index.md)
- [RNN・LSTM・状態空間（比較）](../recurrent-state-space-models/index.md)
- [RNN・LSTM・BPTT](../lstm-recurrent-networks/index.md)
- [S4・Mamba](../selective-state-space-models/index.md)
- [Looped Transformer・適応的計算深度](../looped-transformer/index.md)

### A4 多様な計算構造

グラフ・発火イベント・記号知識・決定木を用いる別系統。

- [GNN・SNN・ニューロシンボリックAI（概説）](../alternative-architectures/index.md)
- [GNN・GCN・Graph Attention](../graph-neural-networks/index.md)
- [SNNと時間離散化](../spiking-neural-networks/index.md)
- [ニューロシンボリック学習](../neurosymbolic-learning/index.md)
- [決定木・勾配ブースティング](../tree-ensemble-learning/index.md)

### B1 表現学習・転移・継続学習

自己教師あり信号、表現再利用、変化するデータへの適応。

- [自己教師あり学習（概説）](../self-supervised-contrastive-learning/index.md)
- [Autoencoder](../autoencoder/index.md)
- [対照学習・InfoNCE](../contrastive-learning/index.md)
- [自己蒸留・BYOL](../self-distillation-byol/index.md)
- [マスク予測・MAE](../masked-modeling/index.md)
- [転移学習・Domain Adaptation](../transfer-learning-domain-adaptation/index.md)
- [継続学習・破滅的忘却](../continual-learning/index.md)

### B2 生成原理

尤度・潜在変数・敵対的学習・score・確率経路。

- [自己回帰・Flow・EBM（概説）](../generative-model-density/index.md)
- [VAE・GAN（比較）](../vae-gan/index.md)
- [拡散・Flow Matching（比較）](../diffusion-flow-matching/index.md)
- [VAE・ELBO](../variational-autoencoder/index.md)
- [GAN](../generative-adversarial-network/index.md)
- [Normalizing Flow・Real NVP](../normalizing-flow/index.md)
- [Energy-Based Model](../energy-based-model/index.md)
- [Score-based Generative Model](../score-based-generative-models/index.md)
- [DDPM](../denoising-diffusion/index.md)
- [Flow Matching](../flow-matching/index.md)

### B3 強化学習・探索

逐次意思決定、価値、方策、経験データとモデルによる計画。

- [強化学習の価値・方策（概説）](../reinforcement-learning-value-policy/index.md)
- [DQN](../deep-q-network/index.md)
- [方策勾配・PPO](../policy-gradient-ppo/index.md)
- [Soft Actor-Critic](../soft-actor-critic/index.md)
- [オフライン強化学習](../offline-reinforcement-learning/index.md)
- [AlphaGo・MuZero・探索と計画](../planning-model-based-rl/index.md)

### B4 学習原理の代替

BP・Hebbian・Feedback Alignment・Predictive Coding・ESの原理と比較条件。

- [BPと代替学習則](../neural-learning-rules/index.md)
- [進化戦略](../evolution-strategies/index.md)

### C1 言語と基盤モデル

表現から大規模事前学習、計算最適性、事後学習・検索へ。

- [言語モデル・基盤モデル（概説）](../language-foundation-models/index.md)
- [Word2Vec・語表現](../word-embeddings/index.md)
- [Subword Tokenization・BPE](../subword-tokenization/index.md)
- [BERT](../bert-masked-language-model/index.md)
- [自己回帰言語モデル・GPT](../autoregressive-language-model/index.md)
- [Scaling Law・計算最適性](../language-model-scaling-laws/index.md)
- [学習データの選別・重複除去・混合比](../training-data-curation/index.md)
- [LoRA](../lora-parameter-efficient-finetuning/index.md)
- [RLHF・選好報酬](../rlhf-reward-model/index.md)
- [DPO](../direct-preference-optimization/index.md)
- [RAG](../retrieval-augmented-generation/index.md)

### C2 マルチモーダル

異種観測の表現接続、画像と言語の整合、知覚と推論。

- [マルチモーダル学習（概説）](../multimodal-learning/index.md)
- [CLIP](../clip-vision-language/index.md)
- [VLM・BLIP-2・SPARC](../vision-language-model-architecture/index.md)

### C3 推論・エージェント

中間推論・探索・検証・強化学習・潜在状態・外部行動。

- [推論・エージェント（概説）](../reasoning-agents-test-time-compute/index.md)
- [CoT・Self-Consistency・探索・検証器](../reasoning-search-verification/index.md)
- [GRPO・推論モデル](../grpo-reasoning-reinforcement-learning/index.md)
- [潜在推論・Coconut](../latent-reasoning/index.md)
- [Tool Use・ReAct](../tool-use-agents/index.md)

### C4 フィジカルAI

物理環境の予測、模倣・制御、実機転移、ロボット行動生成。

- [フィジカルAI（概説）](../physical-ai-world-models/index.md)
- [世界モデル・Dreamer](../world-models-dreamer/index.md)
- [Sim2Real・Domain Randomization](../sim-to-real-domain-randomization/index.md)
- [模倣学習・DAgger](../imitation-learning-dagger/index.md)
- [VLA・RT-2・OpenVLA](../vision-language-action-models/index.md)
- [Diffusion Policy](../diffusion-policy/index.md)

### D1 理論

関数を表現できること、学習できること、未知データで汎化することを区別する。

- [ニューラルネットワークの表現能力](../neural-network-expressivity/index.md)
- [汎化・補間・Double Descent](../generalization-double-descent/index.md)
- [Neural Tangent Kernel](../neural-tangent-kernel/index.md)

### D2 信頼性と品質保証

攻撃・防御・保証・校正・未知入力・プライバシー・公平性を独立した品質属性として扱う。

- [機械学習の品質保証（概説）](../ml-quality-assurance/index.md)
- [評価データ汚染と学習データ所属の推定](../benchmark-contamination/index.md)
- [敵対的サンプルの発見と発生原理](../adversarial-example-origins/index.md)
- [敵対的攻撃・防御・頑健性評価](../adversarial-robustness/index.md)
- [特徴学習と敵対的頑健性](../feature-learning-and-adversarial-robustness/index.md)
- [形式検証・Reluplex](../neural-network-formal-verification/index.md)
- [認証付き頑健性・Randomized Smoothing](../certified-robustness/index.md)
- [予測確率の校正](../probability-calibration/index.md)
- [OOD検出](../out-of-distribution-detection/index.md)
- [差分プライバシー・DP-SGD](../differential-privacy-learning/index.md)
- [機械学習の公平性](../fairness-in-machine-learning/index.md)

### D3 計算効率と計算機アーキテクチャ

演算・メモリ・通信・消費電力、モデルの圧縮・分割と実装。

- [ニューラルネットワークの計算効率（概説）](../efficient-neural-computing/index.md)
- [量子化・混合精度](../neural-network-quantization/index.md)
- [枝刈り・疎性](../model-pruning-sparsity/index.md)
- [Knowledge Distillation](../knowledge-distillation/index.md)
- [Mixture of Experts](../mixture-of-experts/index.md)
- [FlashAttention](../attention-memory-io/index.md)
- [KV Cache・推論サービング](../kv-cache-serving/index.md)
- [分散学習](../distributed-training/index.md)
- [Federated Learning](../federated-learning/index.md)
- [AIアクセラレータ・データフロー](../ai-accelerator-architecture/index.md)

### E1 科学・工学への応用

科学的知識を取り込んだモデル、予測と介入の区別。

- [科学AI・AlphaFold・Neural Operator](../scientific-machine-learning/index.md)
- [因果推論・構造的因果モデル](../causal-inference/index.md)

## 読み進め方

- 学習原理：A1 → D1 → B4 → D2。学習可能性・表現可能性・汎化・頑健性は異なる。RBMとDBN、SoftHebb、進化戦略は学習原理の多様性を示す。
- 生成AI：B1 → B2 → A3 → C1 → C2 → C3。生成分布の学習、計算構造、指示追従と推論時の制御を分けて読む。
- 物理世界への接続：A2 → B3 → C2 → C4。認識、予測、計画、模倣、制御の責務を分離する。
- 実装と保証：D3 → D2 → C4。FLOPs、メモリ転送、電力、品質、安全性は別の評価軸である。
- 科学的探究：D1 → E1。予測と介入の区別、物理法則・実験による検証を考える。

## 知識体系の範囲と更新

初版は2026-11-28時点の代表的な研究を中心とする。初版の103記事に学習データと評価汚染の2記事を追加した。領域は引き続き16領域とする。領域別記事には比較・概説と、独立して参照できる原理・手法の記事がある。基本概念・用語の詳しい解説を一箇所に集め、他の記事は必要な範囲で参照する。

文献の書誌・抄録の確認範囲には差がある。原著の全実験条件、定理の仮定、批判的研究、独立再現は今後の精査対象である。特に、学習データの権利・来歴、データ選別の後続研究、音声生成と動画生成、科学的発見、オープンセット・分布変化の評価、継続学習の後続手法、ロボットの安全性、2026年の最新研究は継続的に増補する。AI全体の全研究を網羅したとはみなさない。

記事は研究上の未解決事項と編集上の未調査事項を区別し、原著の報告・一般原理・独自の説明例を混同しない。年表では初出年と掲載年を区別する。
