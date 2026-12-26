# Michael Matela — Computer Science Graduate Portfolio

A static, responsive portfolio site with two featured projects. The Rectangular Beam Properties calculator runs in-browser with JavaScript and Canvas. The Bike Sharing Demand project includes its Python/Jupyter files and a rendered HTML notebook preview. No Qt is needed for the beam web app; the bike notebook preview is viewable in a browser, while model execution requires Python and AutoGluon.

## View or publish the website

Open `index.html` in a browser for a local preview. To share a public URL, publish this folder on any static web host such as GitHub Pages. No server-side code or build step is required.

## Projects

- **Rectangular Beam Properties:** C++, Qt 5, JavaScript, HTML, CSS; thumbnail in `projects/rectangular-beam/assets/beam-project-thumbnail.svg`; Github Repo link and browser calculator.
- **Bike Sharing Demand:** Python, Jupyter Notebook, HTML; thumbnail at `projects/bike-sharing-demand/assets/bike-sharing-thumbnail.svg`; Github Repo link and rendered notebook HTML preview.

The notebook preview is not an interactive model runner. It presents the supplied HTML export. Run the `.ipynb` with a compatible Python / AutoGluon environment to execute the model workflow.

## Add another project

1. Put its thumbnail, source files, and any browser demo in a new folder under `projects/`.
2. Add one object to the `window.PORTFOLIO_PROJECTS` array in `projects.js`.
3. Set an `id`, `number`, `title`, `category`, `description`, `thumbnail`, `languages`, `githubUrl`, and `liveUrl`.
4. Optionally set `liveLabel` and `liveNote` to describe a notebook preview or another kind of demo.

Project cards are generated from this list, so each new project uses the same layout.

## Personal details

The landing page uses Michael Matela, Computer Science Graduate, and `matela.michael@gmail.com`. Edit `index.html` to update the introduction, profile details, or contact links.

The Projects section uses a responsive thumbnail grid, with project details and links below each card.

Clicking a project thumbnail or title opens its dedicated projects/<project-id>/index.html page, which contains the project overview, repository link, and live or notebook preview.


The home-page banner uses Michael's supplied profile photo, contact email, GitHub profile link, and the custom technical background artwork.

## See website visitor counts

The site is prepared for GoatCounter, a hosted privacy-aware analytics service. The tracker is inactive until you add your account’s count URL.

1. Create a site at [GoatCounter](https://www.goatcounter.com/) and copy its generated count URL. The URL ends in `/count`.
2. Open `analytics.js` and replace the empty `GOATCOUNTER_COUNT_URL` value with that URL.
3. Publish the updated site files to GitHub Pages.
4. Sign in to your GoatCounter dashboard to see page views and traffic sources.

The same tracker is included on the home page, both project pages, and the Rectangular Beam browser app. GoatCounter’s script uses no cookies or persistent visitor IDs; see [GoatCounter features](https://www.goatcounter.com/).

The Bike Sharing Demand detail page renders the full supplied eport-template.md below the notebook preview.

The report display includes its six embedded figure exports from the supplied notebook HTML: correlation heatmap, time series, model score charts, and model comparison.

The browser calculator is a separate JavaScript implementation; when beam formulas change, update projects/rectangular-beam/live/app.js too. Its app URL uses a version query so published browser caches fetch the current script.

The Rectangular Beam browser display includes a Pan toggle: turn it on and drag to reposition the drawing and plots.
