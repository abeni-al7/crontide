# 2. Use the runtime's zone rules instead of bundling a database

Daylight-saving dates change by law, sometimes with weeks of notice. Bundling a copy of the IANA time zone database would freeze those rules at build time and add a large download to a static page.

Browsers and Node already ship the database and keep it current through their own updates, and `Intl.DateTimeFormat` exposes it. Crontide converts wall times through Intl only, so a run's dates are as current as the reader's browser. The cost is that two readers with very different browser versions could in principle see different results for a zone whose rules just changed, which is the same exposure the scheduler itself has.
