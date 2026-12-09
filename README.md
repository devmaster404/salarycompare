<p align="center">
  <a href="https://salarycompare.pages.dev">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset=".github/readme/wordmark-dark.png" />
    <img src=".github/readme/wordmark.png" alt="Salary Compare" width="340" />
  </picture>
  </a>
</p>

<p align="center"><em>Is that salary really more?</em></p>

<p align="center">
  <a href="https://salarycompare.pages.dev"><img src="https://img.shields.io/badge/live-salarycompare.pages.dev-24292f?style=flat" alt="live: salarycompare.pages.dev" /></a>
  &nbsp;
  <a href="https://pages.cloudflare.com"><img src="https://img.shields.io/badge/hosted%20on-Cloudflare%20Pages-f38020?style=flat" alt="hosted on: Cloudflare Pages" /></a>
  &nbsp;
  <a href="https://github.com/devmaster404/salarycompare/actions/workflows/deploy.yml"><img src="https://github.com/devmaster404/salarycompare/actions/workflows/deploy.yml/badge.svg" alt="Deploy" /></a>
  &nbsp;
  <img src="https://img.shields.io/badge/438-places-24292f?style=flat" alt="438: places" />
  &nbsp;
  <img src="https://img.shields.io/badge/2026-tax%20rules-24292f?style=flat" alt="2026: tax rules" />
</p>

<p align="center">
  <a href="https://salarycompare.pages.dev">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset=".github/readme/hero-dark.jpg" />
    <img src=".github/readme/hero.jpg" alt="Salary Compare homepage" width="100%" />
  </picture>
  </a>
</p>

**Salary Compare** compares a salary across 438 US states and metro areas after 2026 federal and state income tax, Social Security, Medicare and local prices, so two places can be compared fairly.

<table>
  <tr>
    <td width="50%"><img src=".github/readme/desktop-1.jpg" alt="Salary Compare on desktop" /></td>
    <td width="50%"><img src=".github/readme/desktop-2.jpg" alt="Salary Compare on desktop, further down" /></td>
  </tr>
</table>
<p align="center">
  <img src=".github/readme/phone-1.jpg" alt="Salary Compare on a phone" width="24%" />
  &nbsp;&nbsp;
  <img src=".github/readme/phone-2.jpg" alt="Salary Compare on a phone, further down" width="24%" />
</p>

## Try it

**[salarycompare.pages.dev](https://salarycompare.pages.dev)**, free, in any browser.

<details>
<summary>Run it locally</summary>

```bash
npx serve .
```

</details>

## How it works

1. **Federal tax.** 2026 brackets and standard deduction from the IRS.
2. **Payroll tax.** Social Security 6.2% up to $184,500 and Medicare 1.45%, plus 0.9% above $200,000.
3. **State tax.** 2026 brackets, deductions and exemptions for every state, from the Tax Foundation.
4. **Prices.** BEA Regional Price Parities for 2024, where 100 is the US average.

## The pieces

| Path | What it is |
| --- | --- |
| `data.js` | Tax tables and price parities. |
| `calc.js` | Take-home and buying-power maths. |
| `app.js`, `sal.css` | The interface. |
| `test.mjs` | Tax checks. |

## Deploys

Every push to `main` runs [`deploy.yml`](.github/workflows/deploy.yml), which builds the site (`copies the web files into _site/`) and publishes it to the `salarycompare` Cloudflare Pages project with Wrangler. The site lives at [salarycompare.pages.dev](https://salarycompare.pages.dev).

## Common Questions

**What isn’t included?**  
City income taxes, 401(k) and other pre-tax savings, child credits and itemized deductions.

<sub>Made by RTX Studios. More: [Days Until](https://github.com/devmaster404/days-until) · [App Dock](https://github.com/devmaster404/app-dock) · [BeatMyUI](https://github.com/devmaster404/beatmyui) · [By The Second](https://github.com/devmaster404/bythesecond) · [Higher or Lower](https://github.com/devmaster404/higherorlower) · [Inflation Time Machine](https://github.com/devmaster404/inflationtime) · [Laptop Finder](https://github.com/devmaster404/laptopfinder) · [PC Build Planner](https://github.com/devmaster404/pcbuildplanner) · [Rigscope](https://github.com/devmaster404/rigscope) · [The Cage](https://github.com/devmaster404/thecage) · [Who Knows](https://github.com/devmaster404/whoknows-app).</sub>
