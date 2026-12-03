# prelude. — Classical music discovery

クラシック音楽の作曲家・楽曲・音楽史を探索し、公演情報を検索するサイトです。
React / TypeScript / Vite を使用しています。

## デザインシステム

配色・文字・余白・共通部品の仕様は [prelude. デザインシステム](design-system/prelude/MASTER.md) を参照してください。
`src/styles/tokens.css` に共通トークン、`src/style.css` に部品と画面のスタイルを集約しています。
既存のアイボリー・チャコール・アンティークゴールドと画像を引き継いでいます。

## ローカルで画面を確認する

Node.js 22.6以上とnpmを用意し、リポジトリのルートで実行します。

```sh
npm install
npm run dev -- --host 127.0.0.1
```

ターミナルに表示されたURL（通常は <http://127.0.0.1:5173/>）をブラウザーで開きます。
ファイルを保存すると画面に反映されます。終了するときはターミナルで `Ctrl+C` を押します。
PowerShellで `npm.ps1` の実行が制限されている場合は、`npm` を `npm.cmd` に置き換えてください。

### 表示・操作の確認項目

- ホーム：メイン画像、検索フォーム、6時代の画像カードが表示される。
- 音楽史：時代を切り替えると背景・解説・年表・代表作品・作曲家一覧が更新される。
- 楽曲詳細：背景画像、作曲家・作曲年、解説、Spotifyリンクが表示される。
- 公演検索・詳細：検索・絞り込み・クリア・お気に入りが動作し、背景に共通イメージの注記がある。
- 作曲家詳細：既存の肖像画と各タブが表示される。
- ブラウザーの開発者ツールで幅1440px・390px・320pxを確認し、横スクロールや文字の欠けがない。
- Network / Consoleで画像の404やJavaScriptエラーがない。

画像は `public/images/editorial/` に置き、URLと表示位置は `src/editorial.ts` で管理しています。

コンテンツの編集元は `content/` です。`public/data/master/` は自動生成されるため、直接編集しません。
`npm run dev` は起動時に生成し、編集元の追加・変更・削除も監視します。
編集手順は [content/README.md](content/README.md) を参照してください。

### ビルド後の画面・サブディレクトリ配信を確認する

```sh
npm run check
npm run preview -- --host 127.0.0.1 --base /Classical-music-discovery/
```

通常は <http://127.0.0.1:4173/Classical-music-discovery/> で確認できます。
ポートが使用中の場合はターミナルに表示されたURLを使用してください。
`preview` はビルド済みの `dist/` を配信するため、変更後は再ビルドが必要です。
これらのコマンドはローカル確認用で、コミット・push・デプロイは行いません。

## フォーマットと検証

```sh
npm run format
npm run format:check
npm test
npm run check
```

PrettierでTypeScript・TSX・CSS・HTML・JSON・Markdown・YAMLを整形します。
設定は `.prettierrc.json`、対象外の生成物や画像は `.prettierignore` に定義しています。
`npm run check` はESLint・型チェック・コンテンツ検証／生成・ユニットテスト・本番ビルドを実行します。
`npm test` はコンテンツを生成後、Node.jsのテストランナーでコンテンツ検証・検索の互換性・お気に入り・集計処理を検証します。

## フロントエンドの構成

- `App.tsx` / `AppRoutes.tsx`：読み込み状態と既存のハッシュURLによるページ選択。
- `hooks/`：カタログ取得（キャンセル・再試行）、画面遷移とスクロール復元、検索条件。
- `components/`：共通レイアウト、公演・楽曲一覧、時代選択、記事表示など。
- `FavoritesProvider`：お気に入りの共有とlocalStorageへの保存。保存キーは既存の `opus-saved` を維持。
- `search.ts` / `catalog.ts`：UIから独立した検索・集計・表示用の純粋関数。
- `assets.ts`：データ・肖像画・背景画像のベースURL解決。

開発時はReactのStrictModeを有効にしています。通信やイベント購読はEffectのクリーンアップで解除します。

開発方針は [AGENTS.md](AGENTS.md)、今後の計画は [ROADMAP.md](ROADMAP.md) を参照してください。
公演データ・肖像画の保守スクリプトは [scripts/README.md](scripts/README.md) に構成と実行手順をまとめています。
