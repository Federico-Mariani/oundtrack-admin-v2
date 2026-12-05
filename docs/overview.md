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

Host RAM, filesystem capacity and PM2/Nginx process telemetry are not collected
by this feature. Use an external EC2 alarm or uptime check to detect outages
when the Admin itself is unavailable. Do not mount Docker sockets, expose
internal service addresses or add shell execution to the Admin API.

The separate **Server infrastructure** panel uses the admin-only
`GET /api/v2/admin/health/infrastructure` endpoint. It shows EC2 status, CPU,
CPU credits and network ingress/egress from CloudWatch Basic, with UTC sample
times. Network values are MiB per five minutes. Missing metrics are not
treated as zero or as a failed check, and provider or HTTP failures do not
affect the other panels. Refresh is manual; the API shares a five-minute
cache and makes no background requests. Configuration and IAM belong on the
API, not in the Angular environment.
