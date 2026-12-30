#!/bin/sh
# Lets git start pre-push in this clone, next to the hooks that are already there, such as those of Git LFS. Claude Code runs this when a
# session starts in the folder of the repo, as .claude/settings.json says. The git skill also runs it before the first push, for all other sessions.
# Claude reads what it prints.

cd "$(dirname "$0")/../.." || exit
git config hook.protect-main.event pre-push
# An older branch can be without the file. A push from there must still work.
git config hook.protect-main.command '[ ! -f cicd/hooks/pre-push ] || sh cicd/hooks/pre-push'

if ! git hook list pre-push 2>/dev/null | grep -q protect-main; then
  echo "Nothing stops a push to main in this clone: the hook in cicd/hooks needs Git 2.54 or newer, and this is $(git version)."
  echo 'Tell the owner, and offer to help with updating Git. Until then, check before every push that it does not go to main.'
fi
