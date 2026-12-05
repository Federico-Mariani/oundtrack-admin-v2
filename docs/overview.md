# Admin Overview

The Overview depends on the admin-only `GET /admin/analytics?days=7|30|90` and
`GET /admin/health` API routes. Apply the analytics database migration in the
[matching API release](https://github.com/Federico-Mariani/oundtrack-api-v2/pull/63)
first, deploy the API, and then publish this Admin build. The Overview uses
aggregate analytics and does not request player or account records.

Activity is grouped by UTC calendar day, including the incomplete current day.
Online games are counted when they are closed (including deadline settlement);
completed solo sessions are counted only when recorded by the server, excluding
online matches and device-only play. Removed records cannot contribute to the
historical view. A failed refresh for the same date range shows the last result
with its original timestamp and a warning.

Service health checks are read-only and refreshing them does not reload analytics.
Memory and uptime belong to the responding API process, which may change between
requests in a clustered deployment. If the API cannot answer (including an
authentication or database outage), the interface reports that health telemetry
is unavailable; it does not infer a cause.

EC2 CPU, host RAM/disk, Nginx, PM2 workers and historical infrastructure charts
are not collected by this feature. For infrastructure-wide and outage-independent
monitoring, use a separate telemetry source such as EC2/CloudWatch metrics and a
configured CloudWatch Agent. Do not mount Docker sockets, expose internal service
addresses or add shell execution to the Admin API.
