# FANRES · 46レポ

Five editors share one navigation bar. Choose 日本語, English or 简体中文 in any editor. The tabs keep open work while you move between pages. Save important work as JSON before closing or refreshing the browser.

## Publish

1. Copy the contents of this folder into the root of a local GitHub repository. Keep the hidden .github and .gitignore entries. The index.html file and .github folder belong at the same level.
2. Merge the three group folders into 人物. Each member stays in an individual file ending in .person.json. There is no combined member file to edit.
3. In the GitHub repository, open **Settings → Pages → Build and deployment → Source** and select **GitHub Actions**.
4. Commit and push to **main**. The **Publish FANRES** workflow builds and deploys the site. Open the Pages URL shown by the deployment. To redeploy an existing push, run the workflow from the Actions tab.

Each new push to main rebuilds the file list, including additions, renames and removals. Use GitHub Desktop or Git to keep the Unicode names and hidden folders intact. Merging the folders leaves the .gitkeep files in place. These placeholders are ignored.

## Member files

| Folder | Group |
| --- | --- |
| 人物/Hinatazaka46/ | 日向坂46 |
| 人物/Nogizaka46/ | 乃木坂46 |
| 人物/Sakurazaka46/ | 櫻坂46 |

The builder scans the immediate children of each group folder. It validates JSON, copies the individual member files and creates a list of relative paths in the deployment. The checked-in assets/paths.js is an empty placeholder. The site reads the individual profiles on the device. No GitHub API key is needed.

Use a Studio person export with a person object or a plain person object. Enter the full name in fullNameJP, for example 賀喜遥香. The filename Haruka_賀喜遥香.person.json also supplies the full name when the Japanese field is absent. Haruka_黒見明香.person.json is a separate profile. For older files containing only a romanized name, use the Japanese filename suffix for every ambiguous name. Two identical names without distinguishing information cannot be reliably separated. Duplicate identities are counted as failures in Members. The Live Map uses full names across groups, so use distinct display names for exact namesakes. Optional fields include name, generation, color1, color2 and image (PNG, JPEG or WebP data URL). Smaller portraits reduce phone memory and transfer costs.

**Members** adds extra profiles by name or JSON to this browser. Select the group before adding a profile. Use × to remove a local addition. Save backups before clearing site data. Individual editor imports and restored history are specific to that editor. Calendar records and reports reference member identities, so avoid renaming members already in use. An empty repository starts without any selectable group members. The self speaker remains available.

## Templates and privacy

Place public Studio exports directly in **templates/** next to index.html, for example **templates/Nogizaka46.template.json**. Use one file per design. The filename and group appear in the selector. Plain .json template files also work. Commit and push to main to refresh the menu. No manual index edits are needed.

On page 05, open Choose template, select a published design and press Apply. On page 01, open Reports → Template to use the same picker. Choose from device still opens a private file. Only publish graphics and fonts you can share publicly. Reports and member files do not belong in templates/. Re-export older designs with the local Studio if the build detects embedded people.

Keep the local Studio outside this repository. Its template export contains the layout, graphics and fonts, with an empty people array. In page 05 use **Choose template** first, then open a saved report if desired. Choose the template again to switch designs. Keep personal reports and private designs on the device.

Treat every deployed member file, including any embedded photo, as public. Only commit content you have permission to publish. The site does not send user-added profiles, personal photos, reports or local templates to GitHub. The map editor requests map tiles online.

## Local preview

Use Python 3.9 or newer from the repository root. Run the first command again after changing any file.

```sh
python tools/build.py
python -m http.server 8000 --bind 127.0.0.1 --directory _site
```

Open http://127.0.0.1:8000/ in a browser. Use the hosted Pages URL on phones. Opening an HTML file directly from disk bypasses the site shell and file index.
