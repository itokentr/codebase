## NAME

codebase - for my works or hobby

## WORKFLOW

### Commit Package Changes

Make a changeset before commit package changes.

```sh
bun run changeset
```

After running the command `.md` file will be generated in [.changeset](./.changeset). We should commit this `.md` file with relevant package changes.

### Bump Package Version

Once some changes are committed, it is time to bump the package version.

```sh
bun run bump-version
```

Then commit updated changelog and deleted changesets.

## LICENSE

MIT licensed.

## COPYRIGHT

Copyright © [itokentr](https://github.com/itokentr)
