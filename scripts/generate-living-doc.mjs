import { mkdir, readFile, readdir, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { AstBuilder, GherkinClassicTokenMatcher, Parser } from '@cucumber/gherkin'

const root = process.cwd()
const featuresDirectory = path.join(root, 'cypress/e2e')
const cucumberReportPath = path.join(root, 'cypress/reports/cucumber-report.json')
const outputPath = path.join(root, 'cypress/reports/LivingDoc.html')

function html(value) {
  return String(value ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;')
}

function normalizePath(filePath) {
  return filePath.split(path.sep).join('/').replace(/^\.\//, '')
}

async function findFeatureFiles(directory) {
  const entries = await readdir(directory, { withFileTypes: true })
  const nested = await Promise.all(
    entries.map(async (entry) => {
      const entryPath = path.join(directory, entry.name)
      if (entry.isDirectory()) return findFeatureFiles(entryPath)
      return entry.isFile() && entry.name.endsWith('.feature') ? [entryPath] : []
    }),
  )
  return nested.flat().sort()
}

function tagNames(tags = []) {
  return tags.map((tag) => tag.name)
}

function combineTags(...tagGroups) {
  return [...new Set(tagGroups.flat())]
}

function isScenarioOutline(scenario) {
  const keyword = scenario.keyword.toLowerCase()
  return keyword.includes('outline') || keyword.includes('template')
}

function exampleRows(scenario) {
  return (scenario.examples ?? []).flatMap((examples) => {
    const headings = examples.tableHeader?.cells.map((cell) => cell.value) ?? []
    return (examples.tableBody ?? []).map((row) => ({
      line: row.location.line,
      values: Object.fromEntries(
        headings.map((heading, index) => [heading, row.cells[index]?.value ?? '']),
      ),
    }))
  })
}

function getCaseResults(scenario, featureResults) {
  const cases = isScenarioOutline(scenario) ? exampleRows(scenario) : []
  const sourceCases = cases.length > 0 ? cases : [{ line: scenario.location.line, values: {} }]

  return sourceCases.map((sourceCase) => {
    const result = featureResults.find(
      (element) => element.line === sourceCase.line && element.name === scenario.name,
    )
    return { ...sourceCase, result }
  })
}

function resultStatus(element) {
  const statuses = (element?.steps ?? [])
    .filter((step) => !step.hidden)
    .map((step) => step.result?.status)
    .filter(Boolean)

  if (statuses.includes('failed')) return 'failed'
  if (statuses.some((status) => ['ambiguous', 'undefined', 'pending'].includes(status))) {
    return 'pending'
  }
  if (statuses.length > 0 && statuses.every((status) => status === 'passed')) return 'passed'
  return 'not-run'
}

function buildScenario(scenario, inheritedTags, featureResults, relativePath) {
  const tags = combineTags(inheritedTags, tagNames(scenario.tags))
  const planned = tags.includes('@planned')
  const cases = getCaseResults(scenario, featureResults).map((testCase) => ({
    ...testCase,
    status: planned ? 'planned' : resultStatus(testCase.result),
  }))
  const statuses = [...new Set(cases.map((testCase) => testCase.status))]
  const status = statuses.length === 1 ? statuses[0] : 'mixed'

  return {
    name: scenario.name,
    keyword: scenario.keyword,
    line: scenario.location.line,
    tags,
    steps: scenario.steps ?? [],
    cases,
    status,
    source: relativePath,
  }
}

function parseFeature(source, uri) {
  let nextId = 0
  const parser = new Parser(new AstBuilder(() => String(++nextId)))
  parser.tokenMatcher = new GherkinClassicTokenMatcher()
  return parser.parse(source, uri).feature
}

async function readCucumberResults() {
  try {
    const report = JSON.parse(await readFile(cucumberReportPath, 'utf8'))
    return new Map(report.map((feature) => [normalizePath(feature.uri), feature.elements ?? []]))
  } catch (error) {
    console.warn(`Cucumber results are unavailable: ${error.message}`)
    return new Map()
  }
}

function featureSections(feature, tags, featureResults, relativePath) {
  return (feature.children ?? [])
    .map((child) => {
      if (child.background) {
        return { type: 'background', background: child.background }
      }
      if (child.scenario) {
        return {
          type: 'scenario',
          scenario: buildScenario(child.scenario, tags, featureResults, relativePath),
        }
      }
      if (child.rule) {
        const rule = child.rule
        const ruleTags = combineTags(tags, tagNames(rule.tags))
        const ruleChildren = rule.children ?? []
        return {
          type: 'rule',
          name: rule.name,
          tags: ruleTags,
          background: ruleChildren.find((item) => item.background)?.background,
          scenarios: ruleChildren
            .filter((item) => item.scenario)
            .map((item) => buildScenario(item.scenario, ruleTags, featureResults, relativePath)),
        }
      }
      return undefined
    })
    .filter(Boolean)
}

function renderTags(tags) {
  if (!tags.length) return ''
  return `<div class="tags">${tags.map((tag) => `<span class="tag">${html(tag)}</span>`).join('')}</div>`
}

function renderSteps(steps) {
  if (!steps.length) return ''
  return `<ol class="steps">${steps
    .map(
      (step) =>
        `<li><span class="step-keyword">${html(step.keyword.trim())}</span> ${html(step.text)}</li>`,
    )
    .join('')}</ol>`
}

function renderBackground(background, label) {
  return `<div class="background"><strong>${html(label)}: ${html(background.name || 'Shared setup')}</strong>${renderSteps(background.steps ?? [])}</div>`
}

function renderExampleResults(cases) {
  if (cases.length <= 1) return ''
  const tally = cases.reduce((counts, testCase) => {
    counts[testCase.status] = (counts[testCase.status] ?? 0) + 1
    return counts
  }, {})
  const summary = Object.entries(tally)
    .map(([status, count]) => `${count} ${statusLabel(status)}`)
    .join(', ')
  const rows = cases
    .map((testCase) => {
      const values = Object.entries(testCase.values)
        .map(([key, value]) => `${key}: ${value}`)
        .join(' · ')
      return `<li><span class="status ${html(testCase.status)}">${statusLabel(testCase.status)}</span><span>${html(values || `Example at line ${testCase.line}`)}</span></li>`
    })
    .join('')

  return `<details class="example-results"><summary>${cases.length} examples · ${html(summary)}</summary><ul>${rows}</ul></details>`
}

function statusLabel(status) {
  return (
    {
      passed: 'Passed',
      failed: 'Failed',
      pending: 'Pending',
      planned: 'Planned',
      'not-run': 'Not run',
      mixed: 'Mixed',
    }[status] ?? status
  )
}

function renderScenario(scenario) {
  const status = `<span class="status ${html(scenario.status)}">${statusLabel(scenario.status)}</span>`
  const tags = renderTags(scenario.tags)
  const sourceLabel = `${scenario.source}#L${scenario.line}`
  const source = scenario.sourceUrl
    ? `<a class="source" href="${html(scenario.sourceUrl)}">${html(sourceLabel)}</a>`
    : `<span class="source">${html(sourceLabel)}</span>`
  const failed = scenario.status === 'failed' ? ' open' : ''

  return `<details class="scenario"${failed}><summary>${status}<span class="scenario-name">${html(scenario.name)}</span><span class="scenario-keyword">${html(scenario.keyword)}</span></summary><div class="scenario-content">${source}${tags}${renderSteps(scenario.steps)}${renderExampleResults(scenario.cases)}</div></details>`
}

function allScenarios(featureDocument) {
  return featureDocument.sections.flatMap((section) => {
    if (section.type === 'scenario') return [section.scenario]
    if (section.type === 'rule') return section.scenarios
    return []
  })
}

function renderFeature(featureDocument) {
  const contents = featureDocument.sections
    .map((section) => {
      if (section.type === 'background') return renderBackground(section.background, 'Background')
      if (section.type === 'scenario') return renderScenario(section.scenario)
      const ruleBackground = section.background
        ? renderBackground(section.background, 'Background')
        : ''
      return `<section class="rule"><h3>Rule: ${html(section.name)}</h3>${renderTags(section.tags)}${ruleBackground}${section.scenarios.map(renderScenario).join('')}</section>`
    })
    .join('')
  const scenarios = allScenarios(featureDocument)
  const searchableText = [
    featureDocument.name,
    featureDocument.description,
    ...scenarios.map((scenario) => scenario.name),
  ]
    .join(' ')
    .toLowerCase()

  return `<article class="feature" id="${html(featureDocument.id)}" data-search="${html(searchableText)}"><header class="feature-header"><p class="category">${html(featureDocument.category)}</p><h2>${html(featureDocument.name)}</h2><p class="feature-source">${html(featureDocument.path)}</p>${renderTags(featureDocument.tags)}${featureDocument.description ? `<p class="user-story">${html(featureDocument.description.trim())}</p>` : ''}</header><div class="feature-content">${contents}</div></article>`
}

function countStatuses(features) {
  const counts = { passed: 0, failed: 0, pending: 0, planned: 0, 'not-run': 0 }
  for (const feature of features) {
    for (const scenario of allScenarios(feature)) {
      for (const testCase of scenario.cases) counts[testCase.status]++
    }
  }
  return counts
}

function renderDocument(features, counts) {
  const generatedAt = new Date().toISOString()
  const runNumber = process.env.GITHUB_RUN_NUMBER ? ` · Run #${process.env.GITHUB_RUN_NUMBER}` : ''
  const branch = process.env.GITHUB_REF_NAME ? ` · ${process.env.GITHUB_REF_NAME}` : ''
  const commit = process.env.GITHUB_SHA ? ` · ${process.env.GITHUB_SHA.slice(0, 7)}` : ''
  const total = Object.values(counts).reduce((sum, count) => sum + count, 0)
  const summaryCards = [
    ['Features', features.length, 'features'],
    ['Scenario cases', total, 'cases'],
    ['Passed', counts.passed, 'passed'],
    ['Failed', counts.failed, 'failed'],
    ['Pending', counts.pending, 'pending'],
    ['Planned', counts.planned, 'planned'],
    ['Not run', counts['not-run'], 'not-run'],
  ]
    .map(
      ([label, value, status]) =>
        `<div class="summary-card ${html(status)}"><span>${html(value)}</span><small>${html(label)}</small></div>`,
    )
    .join('')
  const index = features
    .map(
      (feature) =>
        `<a href="#${html(feature.id)}"><span>${html(feature.category)}</span>${html(feature.name)}</a>`,
    )
    .join('')

  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Living Test Documentation</title>
  <style>
    :root{color-scheme:light;--ink:#17212b;--muted:#607080;--line:#dbe3eb;--surface:#fff;--canvas:#f3f6f9;--blue:#2458a6;--green:#16774a;--red:#a42e38;--amber:#9a6400;--purple:#6850a4}
    *{box-sizing:border-box}body{margin:0;background:var(--canvas);color:var(--ink);font:15px/1.55 system-ui,-apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif}main{max-width:1220px;margin:0 auto;padding:32px 22px 64px}h1,h2,h3,p{margin-top:0}header.hero{padding:28px 0 20px}.eyebrow,.category{margin:0 0 5px;color:var(--blue);font-size:.77rem;font-weight:750;letter-spacing:.08em;text-transform:uppercase}h1{margin-bottom:8px;font-size:clamp(2rem,4vw,3rem);line-height:1.1}.intro,.metadata{color:var(--muted)}.metadata{font-size:.9rem}.summary{display:grid;grid-template-columns:repeat(auto-fit,minmax(135px,1fr));gap:10px;margin:20px 0}.summary-card{display:flex;flex-direction:column;gap:2px;min-height:84px;padding:14px 16px;border:1px solid var(--line);border-radius:10px;background:var(--surface)}.summary-card span{font-size:1.55rem;font-weight:750}.summary-card small{color:var(--muted)}.summary-card.passed span{color:var(--green)}.summary-card.failed span{color:var(--red)}.summary-card.pending span{color:var(--amber)}.summary-card.planned span{color:var(--purple)}.legend{padding:12px 15px;border-left:3px solid var(--blue);background:#eaf1fa;color:#334a63}.layout{display:grid;grid-template-columns:250px minmax(0,1fr);gap:22px;margin-top:24px}.index{position:sticky;top:16px;align-self:start;max-height:calc(100vh - 32px);overflow:auto;padding:16px;border:1px solid var(--line);border-radius:10px;background:var(--surface)}.index h2{margin-bottom:10px;font-size:1rem}.index a{display:block;padding:8px 0;border-top:1px solid #edf1f5;color:var(--ink);font-size:.88rem;text-decoration:none}.index a:hover{color:var(--blue)}.index a span{display:block;color:var(--muted);font-size:.72rem;text-transform:uppercase}.features{min-width:0}.feature{margin-bottom:18px;border:1px solid var(--line);border-radius:12px;background:var(--surface);scroll-margin-top:16px}.feature[hidden]{display:none}.feature-header{padding:22px 24px 12px}.feature-header h2{margin-bottom:4px;font-size:1.55rem}.feature-source,.source{color:var(--muted);font-size:.8rem}.user-story{margin:13px 0 4px;white-space:pre-line}.tags{display:flex;flex-wrap:wrap;gap:5px;margin:8px 0}.tag{padding:2px 7px;border-radius:20px;background:#edf2f8;color:#435368;font-size:.73rem}.feature-content{padding:0 24px 22px}.rule{margin-top:14px;padding-top:14px;border-top:1px solid var(--line)}.rule h3{margin-bottom:7px;font-size:1.1rem}.background{margin:10px 0;padding:12px;border-radius:8px;background:#f4f7fa}.background strong{font-size:.9rem}.steps{margin:8px 0 4px;padding-left:28px}.steps li{padding:2px 0}.step-keyword{font-weight:700;color:var(--blue)}.scenario{margin:8px 0;border:1px solid #e5eaf0;border-radius:8px;background:#fff}.scenario>summary{display:flex;align-items:center;gap:9px;padding:10px 12px;cursor:pointer;list-style:none}.scenario>summary::-webkit-details-marker{display:none}.scenario>summary:after{content:"⌄";margin-left:auto;color:var(--muted)}.scenario[open]>summary:after{content:"⌃"}.scenario-name{font-weight:650}.scenario-keyword{color:var(--muted);font-size:.77rem}.scenario-content{padding:0 14px 14px}.status{display:inline-block;flex:0 0 auto;padding:2px 8px;border-radius:20px;background:#edf1f5;color:#495767;font-size:.72rem;font-weight:750;text-transform:uppercase}.status.passed{background:#e4f4eb;color:var(--green)}.status.failed{background:#fbe8e9;color:var(--red)}.status.pending{background:#fff3d8;color:var(--amber)}.status.planned{background:#eee9fa;color:var(--purple)}.status.mixed{background:#eaf1fa;color:var(--blue)}.source{display:inline-block;margin:2px 0 4px}.example-results{margin-top:10px;padding:9px 11px;border-radius:7px;background:#f6f8fa}.example-results summary{cursor:pointer;font-size:.85rem;font-weight:650}.example-results ul{display:grid;gap:7px;margin:10px 0 0;padding:0;list-style:none}.example-results li{display:flex;align-items:center;gap:9px;min-width:0;font-size:.85rem}.example-results li>span:last-child{overflow-wrap:anywhere}.not-run{color:var(--muted)}footer{margin-top:28px;color:var(--muted);font-size:.8rem}
    @media(max-width:800px){main{padding:20px 14px 40px}.layout{grid-template-columns:1fr}.index{position:static;max-height:none}.index a{display:inline-block;margin-right:12px}.feature-header,.feature-content{padding-left:16px;padding-right:16px}.scenario>summary{flex-wrap:wrap}.scenario>summary:after{margin-left:auto}}
  </style>
</head>
<body>
  <main>
    <header class="hero">
      <p class="eyebrow">Behavior-driven development</p>
      <h1>Living Test Documentation</h1>
      <p class="intro">Product behavior and the latest Cypress Gherkin execution in one browsable report.</p>
      <p class="metadata">Generated ${html(generatedAt)}${html(runNumber)}${html(branch)}${html(commit)}</p>
    </header>
    <section class="summary" aria-label="Test summary">${summaryCards}</section>
    <p class="legend"><strong>About statuses:</strong> Planned cases are tagged <code>@planned</code> and excluded from the default run. Not run means no matching execution result was found.</p>
    <div class="layout">
      <nav class="index" aria-label="Feature index"><h2>Features</h2>${index}</nav>
      <section class="features" aria-label="Feature documentation">${features.map(renderFeature).join('')}</section>
    </div>
    <footer>Generated from the repository Gherkin files and Cypress Cucumber JSON report by <code>scripts/generate-living-doc.mjs</code>.</footer>
  </main>
</body>
</html>
`
}

async function main() {
  const featureFiles = await findFeatureFiles(featuresDirectory)
  const cucumberResults = await readCucumberResults()
  const features = []

  for (const filePath of featureFiles) {
    const relativePath = normalizePath(path.relative(root, filePath))
    const source = await readFile(filePath, 'utf8')
    const feature = parseFeature(source, relativePath)
    if (!feature) continue

    const tags = tagNames(feature.tags)
    const featureResults = cucumberResults.get(relativePath) ?? []
    const id = `feature-${relativePath
      .replace(/[^a-z0-9]+/gi, '-')
      .replace(/^-|-$/g, '')
      .toLowerCase()}`
    const sourceBase =
      process.env.GITHUB_SERVER_URL && process.env.GITHUB_REPOSITORY && process.env.GITHUB_SHA
        ? `${process.env.GITHUB_SERVER_URL}/${process.env.GITHUB_REPOSITORY}/blob/${process.env.GITHUB_SHA}`
        : undefined
    const sections = featureSections(feature, tags, featureResults, relativePath)
    for (const section of sections) {
      const scenarios = section.type === 'scenario' ? [section.scenario] : (section.scenarios ?? [])
      for (const scenario of scenarios) {
        if (sourceBase) scenario.sourceUrl = `${sourceBase}/${relativePath}#L${scenario.line}`
      }
    }
    features.push({
      id,
      name: feature.name,
      description: feature.description ?? '',
      path: relativePath,
      category: path.dirname(relativePath).replace('cypress/e2e/', ''),
      tags,
      sections,
    })
  }

  const counts = countStatuses(features)
  await mkdir(path.dirname(outputPath), { recursive: true })
  await writeFile(outputPath, renderDocument(features, counts), 'utf8')
  const total = Object.values(counts).reduce((sum, count) => sum + count, 0)
  console.log(
    `Generated ${path.relative(root, outputPath)} for ${features.length} features and ${total} scenario cases (${counts.passed} passed, ${counts.failed} failed, ${counts.pending} pending, ${counts.planned} planned, ${counts['not-run']} not run).`,
  )
}

await main()
