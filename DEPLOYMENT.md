# Recovere production

Push or merge to `main`. [GitHub Actions](https://github.com/kyledrobinson/Recovere/actions/workflows/deploy.yml) checks TypeScript, the atlas and interactions, builds with Node 22, and publishes static files to the generated `namecheap` branch. Leave that branch to the workflow.

At the top of each hour, Namecheap checks for a new build using a read-only repository deploy key. It validates the checksums and verifies the source commit against main before copying resources and finally replacing the HTML. A failed build leaves the current site online.

Compare [the published commit](https://recovere.kyledrobinson.com/release.txt) with the latest commit on main. If they differ after the first hourly check following a successful build, inspect the Namecheap scheduled task labelled **Recovere • publish validated main build**. Run it once to retry. The private checkout, SSH key and publisher are under `~/private/recovere-release` outside the document root.

To rebuild, run the workflow manually on main. To roll back a change, revert it on main and let the workflow publish the new commit. Previous hashed assets stay available for open tabs. The publisher preserves the existing HTTPS rules and hosting-managed directories.
