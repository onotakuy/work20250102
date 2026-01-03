# GitHubへのプッシュ手順

## 1. GitHubでリポジトリを作成

1. https://github.com/new にアクセス
2. Repository name: `work20250102`
3. Description: `座席予約システム - 映画館向けのNext.js AppRouterベースの予約システム`
4. Public を選択
5. 「Initialize this repository with a README」はチェックしない
6. 「Create repository」をクリック

## 2. リモートリポジトリを追加してプッシュ

GitHubでリポジトリを作成したら、以下のコマンドを実行してください：

```bash
# リモートリポジトリを追加（YOUR_USERNAMEをあなたのGitHubユーザー名に置き換えてください）
git remote add origin https://github.com/YOUR_USERNAME/work20250102.git

# または、SSHを使用する場合
git remote add origin git@github.com:YOUR_USERNAME/work20250102.git

# メインブランチをプッシュ
git push -u origin main
```

## 3. GitHub CLIを使用する場合（推奨）

GitHub CLIが認証済みの場合：

```bash
gh auth login
gh repo create work20250102 --public --description "座席予約システム - 映画館向けのNext.js AppRouterベースの予約システム" --source=. --remote=origin --push
```

