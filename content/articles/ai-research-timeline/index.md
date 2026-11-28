---
schema_version: 1
id: ai-research-timeline
title: 第三次AIブーム以降のAI研究の技術年表
summary: 代表的な原著の初出年と技術的意義を時系列に整理し、技術の関係を俯瞰する。
kind: survey
domains: [artificial-intelligence]
tags: [AI研究, 技術年表, 深層学習]
provenance:
  initial_creation: ai
  human_contribution: false
  ai_contributors:
    - tool: ChatGPT
      model: GPT-6.2
---

[全体マップ・領域別索引](../ai-research-map/index.md) と併せて読む。第三次AIブームの厳密な開始年を定義するのではなく、2006年頃の深層学習の再興を調査の起点とする。

## 選定・確認方法

- 技術的な問題設定や原理の転換を示す代表的原著を選定した。引用数による順位付けではない。
- 年は原則、表に示した論文の公開初出年（arXiv初版を含む）。後続の会議・雑誌掲載年と区別する。arXivのみの表記は、査読済みと主張するものではない。全件の最終出版版・査読状態の照合は未実施。
- 調査基準日：2026-11-28。代表文献の書誌・抄録を参照する初期レビューであり、既存登録分も含む全件の独立照合は未完了である。実験条件・定理・定量結果の精読や追試は未実施。意義欄は独自の要約であり、原著の結論を一般化しない。
- A/B/C/D/EのIDは全体マップの領域を指す。複数領域を横断する場合は併記した。

## 年表

| 初出年 | 領域 | 著者・原著論文 | 公開形態・発表先 | 技術的な意義 |
| --- | --- | --- | --- | --- |
| 1986 | A1 | Rumelhart, Hinton & Williams, [Learning representations by back-propagating errors](https://www.nature.com/articles/323533a0) | Nature | 多層ネットの内部表現を誤差逆伝播で学ぶ。BPの発明年と断定しない |
| 1997 | A3 | Hochreiter & Schmidhuber, [Long short-term memory](https://pubmed.ncbi.nlm.nih.gov/9377276/) | Neural Computation | 長期依存の学習を改善するための再帰構造 |
| 2002 | A1/B2 | Hinton [@hinton2002contrastive] | Neural Computation | Contrastive Divergenceによる近似学習 |
| 2006 | A1/B1 | Hinton, Osindero & Teh, [A fast learning algorithm for deep belief nets](https://pubmed.ncbi.nlm.nih.gov/16764513/) | Neural Computation | 層ごとの貪欲な学習で深層生成モデルを訓練 |
| 2006 | A1/B1 | Hinton & Salakhutdinov, [Reducing the dimensionality of data with neural networks](https://pubmed.ncbi.nlm.nih.gov/16873662/) | Science | 深層Autoencoderによる非線形次元削減 |
| 2009 | E1 | Pearl [@pearl2009causal] | Statistics Surveys | 介入・反実仮想の理論概説 |
| 2010 | A1 | Glorot & Bengio [@glorot2010understanding] | AISTATS | 初期化と信号伝播 |
| 2011 | C4 | Ross et al. [@ross2011dagger] | AISTATS | 方策自身が訪問した状態の実演収集 |
| 2012 | A2 | Krizhevsky, Sutskever & Hinton, [ImageNet Classification with Deep Convolutional Neural Networks](https://papers.neurips.cc/paper_files/paper/2012/hash/c399862d3b9d6b76c8436e924a68c45b-Abstract.html) | NeurIPS | 大規模画像分類における深層CNNの有効性 |
| 2013 | B2 | Kingma & Welling, [Auto-Encoding Variational Bayes](https://arxiv.org/abs/1312.6114) | arXiv→ICLR 2014 | 潜在変数モデルの変分推論と再パラメータ化 |
| 2013 | B3 | Mnih et al., [Playing Atari with Deep Reinforcement Learning](https://arxiv.org/abs/1312.5602) | arXiv | 画素入力からQ学習で行動価値を学ぶ |
| 2013 | D2 | Szegedy et al., [Intriguing properties of neural networks](https://arxiv.org/abs/1312.6199) | arXiv→ICLR 2014 | 小さな入力変化で誤分類する現象の報告 |
| 2013 | C1 | Mikolov et al. [@mikolov2013word2vec] | arXiv | Word2Vecによる語の分布表現 |
| 2014 | B2 | Goodfellow et al., [Generative Adversarial Nets](https://arxiv.org/abs/1406.2661) | NeurIPS | 生成器と識別器の競争による分布学習 |
| 2014 | A3 | Bahdanau, Cho & Bengio, [Neural Machine Translation by Jointly Learning to Align and Translate](https://arxiv.org/abs/1409.0473) | arXiv→ICLR 2015 | 翻訳時に入力の関連部分へ重みを付けるAttention |
| 2014 | A1 | Kingma & Ba, [Adam: A Method for Stochastic Optimization](https://arxiv.org/abs/1412.6980) | arXiv→ICLR 2015 | 勾配のモーメントを利用した適応的な最適化 |
| 2014 | D2 | Goodfellow, Shlens & Szegedy, [Explaining and Harnessing Adversarial Examples](https://arxiv.org/abs/1412.6572) | arXiv→ICLR 2015 | 敵対的サンプルの線形性による説明とFGSM。一般的原因の確定ではない |
| 2014 | A1 | Srivastava et al. [@srivastava2014dropout] | JMLR | Dropoutによる正則化 |
| 2014 | A2 | Simonyan & Zisserman [@simonyan2015vgg] | arXiv→ICLR 2015 | 小カーネルを重ねた深層CNN |
| 2015 | A1 | Ioffe & Szegedy, [Batch Normalization: Accelerating Deep Network Training by Reducing Internal Covariate Shift](https://arxiv.org/abs/1502.03167) | ICML | ミニバッチ統計を用いる正規化。効果の機序は別途検証 |
| 2015 | A2 | He et al., [Deep Residual Learning for Image Recognition](https://arxiv.org/abs/1512.03385) | arXiv→CVPR 2016 | 残差接続を用いて深いCNNの最適化を改善 |
| 2015 | A2 | Redmon et al., [You Only Look Once: Unified, Real-Time Object Detection](https://arxiv.org/abs/1506.02640) | arXiv→CVPR 2016 | 物体検出を単一ネットワークの予測として扱う |
| 2015 | D3 | Hinton, Vinyals & Dean, [Distilling the Knowledge in a Neural Network](https://arxiv.org/abs/1503.02531) | arXiv | 大きなモデルの出力分布を利用する蒸留 |
| 2015 | D3 | Han, Mao & Dally, [Deep Compression: Compressing Deep Neural Networks with Pruning, Trained Quantization and Huffman Coding](https://arxiv.org/abs/1510.00149) | arXiv→ICLR 2016 | 枝刈りと量子化・符号化でモデル格納量を削減 |
| 2015 | A1 | He et al. [@he2015rectifiers] | arXiv→ICCV | 整流型活性化と初期化 |
| 2015 | A2 | Ronneberger et al. [@ronneberger2015unet] | arXiv→MICCAI | 画素単位予測のための縮小・拡大経路 |
| 2015 | B1 | Ganin et al. [@ganin2016domainadversarial] | JMLR 2016（初出年は2015） | 領域識別と特徴学習の敵対的目的 |
| 2015 | C1 | Sennrich et al. [@sennrich2016subword] | arXiv→ACL 2016 | BPEによるsubword分割 |
| 2016 | B3/C3 | Silver et al., [Mastering the game of Go with deep neural networks and tree search](https://www.nature.com/articles/nature16961) | Nature | 方策・価値ネットワークと木探索を統合 |
| 2016 | A1/A3 | Ba, Kiros & Hinton, [Layer Normalization](https://arxiv.org/abs/1607.06450) | arXiv | 例ごとに層内の統計で正規化 |
| 2016 | A4 | Kipf & Welling, [Semi-Supervised Classification with Graph Convolutional Networks](https://arxiv.org/abs/1609.02907) | arXiv→ICLR 2017 | グラフ構造上での近傍情報の集約 |
| 2016 | D1 | Zhang et al., [Understanding deep learning requires rethinking generalization](https://arxiv.org/abs/1611.03530) | arXiv→ICLR 2017 | ランダムラベルへの適合から汎化の説明を再考 |
| 2016 | B4 | Lillicrap et al., [Random synaptic feedback weights support error backpropagation for deep learning](https://pubmed.ncbi.nlm.nih.gov/27824044/) | Nature Communications | 固定ランダムなフィードバックを用いるFeedback Alignment |
| 2016 | A4 | Chen & Guestrin, [XGBoost: A Scalable Tree Boosting System](https://arxiv.org/abs/1603.02754) | KDD | 勾配ブースティングの大規模化 |
| 2016 | B1 | Kirkpatrick et al., [Overcoming catastrophic forgetting in neural networks](https://arxiv.org/abs/1612.00796) | arXiv→PNAS 2017 | 旧課題に重要な重みの変化を抑制 |
| 2016 | B2 | Dinh et al. [@dinh2017realnvp] | arXiv→ICLR 2017 | 可逆なcoupling layerと密度評価 |
| 2016 | D2 | Abadi et al. [@abadi2016dp] | arXiv→CCS | DP-SGD |
| 2016 | D2 | Hardt et al. [@hardt2016opportunity] | NeurIPS | 群間の誤り率に関する公平性 |
| 2016 | D3 | McMahan et al. [@mcmahan2017fedavg] | arXiv→AISTATS 2017 | Federated Averaging |
| 2017 | A3 | Vaswani et al., [Attention Is All You Need](https://arxiv.org/abs/1706.03762) | NeurIPS | 再帰・畳み込みに依存しない翻訳用Transformer |
| 2017 | B3 | Schulman et al., [Proximal Policy Optimization Algorithms](https://arxiv.org/abs/1707.06347) | arXiv | 方策更新を制御する目的関数 |
| 2017 | D2 | Madry et al., [Towards Deep Learning Models Resistant to Adversarial Attacks](https://arxiv.org/abs/1706.06083) | arXiv→ICLR 2018 | 頑健最適化に基づく敵対的学習 |
| 2017 | B4 | Salimans et al., [Evolution Strategies as a Scalable Alternative to Reinforcement Learning](https://arxiv.org/abs/1703.03864) | arXiv | 方策最適化にブラックボックス探索を適用 |
| 2017 | C4 | Peng et al., [Sim-to-Real Transfer of Robotic Control with Dynamics Randomization](https://arxiv.org/abs/1710.06537) | arXiv→ICRA 2018 | シミュレーションの動力学を変動させ実機転移を促す |
| 2017 | D2 | Guo et al., [On Calibration of Modern Neural Networks](https://arxiv.org/abs/1706.04599) | ICML | 分類の信頼度と正答頻度の校正 |
| 2017 | A1 | Loshchilov & Hutter [@loshchilov2019adamw] | arXiv→ICLR 2019 | 適応的更新と重み減衰の分離 |
| 2017 | A4 | Veličković et al. [@velickovic2018gat] | arXiv→ICLR 2018 | グラフ近傍にAttention |
| 2017 | D2 | Katz et al. [@katz2017reluplex] | CAV | ReLUネットの形式検証 |
| 2017 | D3 | Jouppi et al. [@jouppi2017tpu] | ISCA | 専用推論アクセラレータの実機分析 |
| 2018 | A3 | Dehghani et al., [Universal Transformers](https://arxiv.org/abs/1807.03819) | arXiv→ICLR 2019 | 共有変換の反復をTransformerに組み込む |
| 2018 | B1/C1 | Devlin et al., [BERT: Pre-training of Deep Bidirectional Transformers for Language Understanding](https://arxiv.org/abs/1810.04805) | arXiv→NAACL 2019 | マスク予測などで双方向言語表現を事前学習 |
| 2018 | C4 | Ha & Schmidhuber, [World Models](https://arxiv.org/abs/1803.10122) | arXiv | 環境の潜在的な空間・時間表現を方策学習に利用 |
| 2018 | D1 | Jacot et al. [@jacot2018ntk] | NeurIPS | 関数空間における学習ダイナミクス |
| 2018 | D1 | Belkin et al. [@belkin2019double] | arXiv→PNAS 2019 | Double Descentの整理 |
| 2018 | B3 | Haarnoja et al. [@haarnoja2018sac] | ICML | 最大エントロピーoff-policy RL |
| 2018 | B2 | Miyato et al. [@miyato2018spectral] | ICLR | GAN識別器のSpectral Normalization |
| 2019 | B3/C3 | Schrittwieser et al., [Mastering Atari, Go, Chess and Shogi by Planning with a Learned Model](https://arxiv.org/abs/1911.08265) | arXiv→Nature 2020 | 計画に関連する量を予測するモデルと木探索 |
| 2019 | B2 | Song & Ermon [@song2019score] | NeurIPS | 複数のノイズ尺度におけるscore推定 |
| 2019 | D2 | Cohen et al. [@cohen2019smoothing] | ICML | Gaussian smoothingによるL2認証 |
| 2019 | C4 | Hafner et al. [@hafner2020dreamer] | arXiv→ICLR 2020 | 潜在世界モデル内の軌道で方策学習 |
| 2019 | D3 | Shoeybi et al. [@shoeybi2019megatron] | arXiv | Transformerのモデル並列 |
| 2020 | D1/C1 | Kaplan et al., [Scaling Laws for Neural Language Models](https://arxiv.org/abs/2001.08361) | arXiv | 規模・データ・計算量と損失の経験則 |
| 2020 | C1 | Brown et al., [Language Models are Few-Shot Learners](https://arxiv.org/abs/2005.14165) | NeurIPS | パラメータ更新なしの文脈内例示によるタスク適応 |
| 2020 | C1/C3 | Lewis et al., [Retrieval-Augmented Generation for Knowledge-Intensive NLP Tasks](https://arxiv.org/abs/2005.11401) | NeurIPS | 外部検索と生成を組み合わせる |
| 2020 | B1 | Chen et al., [A Simple Framework for Contrastive Learning of Visual Representations](https://arxiv.org/abs/2002.05709) | ICML | 画像の変換ビュー間で対照学習 |
| 2020 | A2 | Dosovitskiy et al., [An Image is Worth 16x16 Words: Transformers for Image Recognition at Scale](https://arxiv.org/abs/2010.11929) | arXiv→ICLR 2021 | 画像パッチを系列としてTransformerで処理 |
| 2020 | B2 | Ho, Jain & Abbeel, [Denoising Diffusion Probabilistic Models](https://arxiv.org/abs/2006.11239) | NeurIPS | ノイズ付加過程を逆向きに学習して生成 |
| 2020 | A2 | Carion et al., [End-to-End Object Detection with Transformers](https://arxiv.org/abs/2005.12872) | ECCV | 物体検出を集合予測として扱う |
| 2020 | E1 | Li et al., [Fourier Neural Operator for Parametric Partial Differential Equations](https://arxiv.org/abs/2010.08895) | arXiv→ICLR 2021 | 関数間の写像を学ぶ作用素モデル |
| 2020 | A2/B1 | Baevski et al. [@baevski2020wav2vec] | NeurIPS | 音声のマスク・対照予測 |
| 2020 | B1 | Grill et al. [@grill2020bootstrap] | NeurIPS | 負例を使わない自己蒸留 |
| 2020 | B3 | Fu et al. [@fu2020d4rl] | arXiv | 固定経験データでの強化学習ベンチマーク |
| 2021 | C2/B1 | Radford et al., [Learning Transferable Visual Models From Natural Language Supervision](https://arxiv.org/abs/2103.00020) | ICML | 画像と言語の対応から転移可能な表現を学習 |
| 2021 | B4 | Moraitis et al., [SoftHebb: Bayesian Inference in Unsupervised Hebbian Soft Winner-Take-All Networks](https://arxiv.org/abs/2107.05747) | arXiv初出 | 局所Hebbian則と確率モデルの関係を提示 |
| 2021 | B2/D3 | Rombach et al., [High-Resolution Image Synthesis with Latent Diffusion Models](https://arxiv.org/abs/2112.10752) | arXiv→CVPR 2022 | 潜在空間で拡散過程を計算 |
| 2021 | E1 | Jumper et al., [Highly accurate protein structure prediction with AlphaFold](https://pubmed.ncbi.nlm.nih.gov/34265844/) | Nature | タンパク質構造予測に科学的知識を統合 |
| 2021 | A2 | Bertasius et al. [@bertasius2021timesformer] | ICML | 時空間のAttentionを分離 |
| 2021 | A3 | Gu et al. [@gu2022s4] | arXiv→ICLR 2022 | 構造化状態空間の長系列モデル |
| 2021 | B1 | He et al. [@he2022mae] | arXiv→CVPR 2022 | 画像のマスク復元事前学習 |
| 2021 | C1 | Hu et al. [@hu2022lora] | arXiv→ICLR 2022 | 低ランクの追加重み |
| 2021 | D3 | Fedus et al. [@fedus2022switch] | arXiv→JMLR 2022 | 疎な専門家ルーティング |
| 2021 | C1/D2 | Lee et al. [@lee2022deduplicating] | arXiv→ACL 2022 | 言語モデルの事前学習データの重複と記憶・評価重複の関係を検討 |
| 2022 | B4 | Journé et al., [Hebbian Deep Learning Without Feedback](https://arxiv.org/abs/2209.11883) | arXiv初出 | フィードバックなしの多層SoftHebb学習を報告 |
| 2022 | C1/D1 | Hoffmann et al., [Training Compute-Optimal Large Language Models](https://arxiv.org/abs/2203.15556) | NeurIPS | 固定計算予算におけるデータ量・モデル規模の配分を再検討 |
| 2022 | C1/B3 | Ouyang et al., [Training language models to follow instructions with human feedback](https://arxiv.org/abs/2203.02155) | NeurIPS | 人の選好を利用する指示追従の事後学習 |
| 2022 | C3 | Wei et al., [Chain-of-Thought Prompting Elicits Reasoning in Large Language Models](https://arxiv.org/abs/2201.11903) | NeurIPS | 中間推論の例示による性能改善。推論過程の忠実性は別問題 |
| 2022 | C3 | Yao et al., [ReAct: Synergizing Reasoning and Acting in Language Models](https://arxiv.org/abs/2210.03629) | arXiv→ICLR 2023 | 推論記述と外部環境への行動を組み合わせる |
| 2022 | D3 | Dao et al., [FlashAttention: Fast and Memory-Efficient Exact Attention with IO-Awareness](https://arxiv.org/abs/2205.14135) | NeurIPS | GPUメモリ階層を考慮した厳密Attention |
| 2022 | B2 | Lipman et al., [Flow Matching for Generative Modeling](https://arxiv.org/abs/2210.02747) | arXiv→ICLR 2023 | 確率経路の速度場を回帰する連続時間生成 |
| 2022 | D3 | Dettmers et al. [@dettmers2022llmint8] | NeurIPS | 外れ値を考慮した混合精度 |
| 2022 | C3 | Wang et al. [@wang2023selfconsistency] | arXiv→ICLR 2023 | 複数推論候補の回答集約 |
| 2023 | A3/D3 | Gu & Dao, [Mamba: Linear-Time Sequence Modeling with Selective State Spaces](https://arxiv.org/abs/2312.00752) | arXiv初出 | 入力依存の選択的状態空間による系列処理 |
| 2023 | C1 | Rafailov et al., [Direct Preference Optimization: Your Language Model is Secretly a Reward Model](https://arxiv.org/abs/2305.18290) | NeurIPS | 選好ペアから言語モデルを直接最適化 |
| 2023 | C2 | Li et al., [BLIP-2](https://arxiv.org/abs/2301.12597) | ICML | 凍結済み画像エンコーダと言語モデルの接続 |
| 2023 | C3 | Yao et al. [@yao2023treeofthoughts] | NeurIPS | 中間状態の探索と評価 |
| 2023 | C3 | Lightman et al. [@lightman2023verify] | arXiv初出 | 過程監督と結果監督の比較 |
| 2023 | C4 | Brohan et al. [@brohan2023rt2] | arXiv初出 | 視覚言語モデルから行動トークン生成 |
| 2023 | C4 | Chi et al. [@chi2023diffusionpolicy] | arXiv初出 | 条件付き拡散による連続行動列 |
| 2023 | D3 | Kwon et al. [@kwon2023pagedattention] | SOSP | KV cacheのページ管理 |
| 2023 | C1 | Xie et al. [@xie2023doremi] | NeurIPS | 代理モデルで事前学習の領域混合比を最適化 |
| 2023 | C2/C1 | Gadre et al. [@gadre2023datacomp] | NeurIPS | 固定のCLIP学習方式・予算でデータセット選別を比較 |
| 2023 | D2 | Shi et al. [@shi2024pretrainingdata] | arXiv→ICLR 2024 | 低確率トークンを利用した学習データ所属推定 |
| 2023 | D2 | Oren et al. [@oren2024contamination] | arXiv→ICLR 2024 | ベンチマークの順序を利用する汚染検定 |
| 2024 | C4 | Kim et al., [OpenVLA: An Open-Source Vision-Language-Action Model](https://arxiv.org/abs/2406.09246) | arXiv初出 | 視覚・言語からロボット行動を出力する事前学習モデル |
| 2024 | C3/D3 | Snell et al., [Scaling LLM Test-Time Compute Optimally can be More Effective than Scaling Model Parameters](https://arxiv.org/abs/2408.03314) | arXiv初出 | 推論時の計算配分とモデル拡大を比較 |
| 2024 | C3 | Shao et al. [@shao2024deepseekmath] | arXiv初出 | GRPOを用いた数学推論の学習 |
| 2024 | C3 | Hao et al. [@hao2024coconut] | arXiv→COLM 2025 | 連続潜在状態による推論 |
| 2024 | D2 | Duan et al. [@duan2024membership] | COLM | 所属推定における分布シフトの交絡とMIMIR |
| 2025 | C3/B3 | DeepSeek-AI et al., [DeepSeek-R1: Incentivizing Reasoning Capability in LLMs via Reinforcement Learning](https://arxiv.org/abs/2501.12948) | arXiv初出・Nature関連報告 2025 | RLによる推論能力向上の報告。Nature版は https://doi.org/10.1038/s41586-025-09422-z |
| 2025 | B4 | Qiu et al., [Evolution Strategies at Scale: LLM Fine-Tuning Beyond Reinforcement Learning](https://arxiv.org/abs/2509.24372) | arXiv v1、2026年ICML | 大規模言語モデルの事後学習で進化戦略を再検討。[2026年の会議掲載版](https://proceedings.mlr.press/v306/qiu26f.html)も確認 |
| 2025 | A3/C3 | Saunshi et al., [Reasoning with Latent Thoughts: On the Power of Looped Transformers](https://arxiv.org/abs/2502.17416) | ICLR | 共有ブロックの反復による実効計算深度と推論の関係 |
| 2026 | C2/C3 | Avogaro et al., [SPARC: Separating Perception And Reasoning Circuits for Test-time Scaling of VLMs](https://proceedings.mlr.press/v306/avogaro26a.html) | ICML 2026, PMLR 306:4415–4442 | 視覚言語モデルで知覚と推論を分ける推論時計算の研究 |
| 2026 | C4/C3 | Liu et al., [LaST₀: Latent Spatio-Temporal Chain-of-Thought for Robotic Vision-Language-Action Model](https://proceedings.mlr.press/v306/liu26ch.html) | ICML 2026, PMLR 306:77458–77480 | ロボットVLAで潜在的な空間・時間推論を研究 |
| 2026 | A3/C3 | Jeddi et al., [LoopFormer](https://openreview.net/forum?id=RzYXb5YWBs) | ICLR 2026 | 反復深度を計算予算に応じて調整する学習 |

## 時代を横断した整理

- 2006年以前：BP、CNN、LSTM、確率モデル、強化学習などの前史があり、2006年がすべての原理の発明年ではない。
- 2006–2012年：層ごとの事前学習の研究と、大規模データ・GPUを利用する教師あり学習の進展。2012年以降に事前学習の役割が消滅したわけではない。
- 2013–2016年：生成、認識、制御、最適化、圧縮、頑健性が並行して発展した。深層学習を単なる画像分類技術と捉えると歴史を見誤る。
- 2017–2019年：Attentionを中心とした系列構造と事前学習が発展。Transformer以外の系列モデル、頑健学習、進化戦略も研究が続く。
- 2020–2022年：規模拡大と事前学習の再利用、拡散・連続時間生成、異種モダリティ接続、指示追従と推論が交差する。
- 2023–2026年：推論時の計算資源の使い方、状態空間・反復計算、行動への接続、モデル効率と品質評価が研究課題として続く。2026年の文献は選択的な研究例であり、最新技術の全数調査ではない。

## 古い原理の再評価

1. **再帰と反復**：1997年LSTM、2017年Transformer、2018年Universal Transformers、2023年Mambaを比較する。トークン位置方向の状態更新と、同じ入力に対する層・計算の反復は異なる。2025年のSaunshiら、2026年のLoopFormerまでの代表例は収録した。定量結果や理論の仮定は引き続き精査する。
2. **局所学習**：2016年Feedback Alignment、2021年SoftHebb、2022年多層SoftHebbを比較する。局所性、生物学的妥当性、計算効率、精度、頑健性を独立指標として扱う。
3. **進化戦略**：2017年Salimansらと2025年Qiuらを比較する。新しい適用先は既存原理の復活であって、すべてのRLやBPを不要にしたという意味ではない。
4. **生成の原理**：VAE、GAN、拡散、Flow Matchingは競合する選択肢でもあり、潜在表現や条件付けを共有する構成要素でもある。生成品質・尤度・推論費用を混同しない。

## 収録範囲と詳細レビューへの引き継ぎ

この年表はニューラルネットワークを中心とした代表例の選択であり、AI全体を網羅しない。追加した領域を含む詳細記事は全体マップに整理した。後続研究・批判的研究・実験条件の精査、データ基盤、科学的発見、動画・音声生成、2026年の研究動向は継続的に増補する。未収録は技術の重要性が低いことを意味しない。

領域単位で原著、重要な後続研究、批判的研究を追う。詳細記事は[全体マップ](../ai-research-map/index.md)から辿れる。
