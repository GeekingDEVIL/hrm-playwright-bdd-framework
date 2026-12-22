// Cucumber configuration. Profiles: default (all), smoke, regression, ci.
// Tag filter: npm test -- --tags "@smoke and not @wip"
require("dotenv").config();

const common = {
  paths: ["features/**/*.feature"],
  require: ["src/support/**/*.ts", "src/steps/**/*.ts"],
  requireModule: ["ts-node/register"],
  format: [
    "progress-bar",
    "summary",
    "html:reports/cucumber-report.html",
    "json:reports/cucumber-report.json",
    "junit:reports/cucumber-junit.xml",
    "rerun:reports/rerun.txt",
    "allure-cucumberjs/reporter",
  ],
  formatOptions: {
    snippetInterface: "async-await",
    resultsDir: "allure-results",
    environmentInfo: {
      application: "OrangeHRM 5 (open source demo)",
      baseUrl: process.env.BASE_URL || "https://opensource-demo.orangehrmlive.com",
      browser: process.env.BROWSER || "chromium",
      headless: process.env.HEADLESS || "true",
      node: process.version,
      os: process.platform,
    },
  },
  parallel: Number(process.env.PARALLEL || 2),
  retry: Number(process.env.RETRY || 0),
  tags: process.env.TAGS || "not @wip",
  worldParameters: {},
};

module.exports = {
  default: common,
  smoke: { ...common, tags: "@smoke and not @wip" },
  regression: { ...common, tags: "@regression and not @wip" },
  ci: { ...common, retry: 1, parallel: 2 },
};
