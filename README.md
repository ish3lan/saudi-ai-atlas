# Saudi AI Research Atlas

An interactive atlas of Saudi researchers in AI: where they work, who they work with, and what they publish.
Live site: https://saudiaiatlas.com/

Researchers are found through links their papers state to Saudi Arabia (an affiliation, an email, a sponsor or a grant)
or a Saudi family name, and then checked against their own public pages. Corrections and new entries are welcome through
the form on the site ("Add yourself, or correct an entry").

This repository holds the published site, including the visualization scripts. The site is regenerated from the research data. Please avoid editing generated pages by hand.

## Open-source visualizations

The [Saudi AI Research Atlas](https://saudiaiatlas.com/) uses these JavaScript components to show publication trends and researchers’ career paths in Arabic and English. You can use the charts with your own data.

| Component | What it shows | Dependencies |
| --- | --- | --- |
| [`AtlasViz.timeline`](assets/viz-timeline.js) | One researcher’s papers, education and affiliations over time | Browser only |
| [`AtlasViz.paths`](assets/viz-paths.js) | Where researchers trained and where they work now | D3 v7 |
| [`AtlasViz.newcomers` and `AtlasViz.fieldShift`](assets/viz-shift.js) | First appearances in the Atlas and the annual share of papers in each field | D3 v7 |

### Try a timeline

Save this example as an HTML file in the repository root and open it in a browser. It uses two fictional papers. Set `lang` to `"ar"` for Arabic labels.

```html
<!doctype html>
<meta charset="utf-8">
<div id="timeline"></div>
<script src="assets/viz-timeline.js"></script>
<script>
  AtlasViz.timeline(document.getElementById("timeline"), {
    lang: "en",
    papers: [
      { year: 2024, title: "Example paper A", field: "Vision", color: "#00705b" },
      { year: 2025, title: "Example paper B", field: "Language", color: "#38658c" }
    ]
  });
</script>
```

### License

The [MIT license](LICENSE-visualizations.txt) covers only `assets/viz-timeline.js`, `assets/viz-paths.js` and `assets/viz-shift.js`. It grants no rights to the research data, researcher profiles, photographs, logos, other site content or generation pipeline. Third-party dependencies retain their own licenses.

## Project updates and feedback

Follow [@SaudiAIAtlas on X](https://x.com/SaudiAIAtlas) for research highlights and Atlas updates. For a chart issue, please include the browser, language and steps to reproduce it. Use the form on the [Atlas website](https://saudiaiatlas.com/) for profile corrections.
