# Emergency alerts (v2.2)

Production feed: https://raw.githubusercontent.com/ha-energymanager/em-alerts/main/alerts.json

Create the separate public repository before release. Start with `{"schema_version":1,"alerts":[]}`. The feed is not part of the application release branches.

Example (do not publish as a real incident):

```json
{"schema_version":1,"alerts":[{"id":"test-alert","active":true,"severity":"warning","title":"Test alert","message":"This is a development test.","action_label":"More information","action_url":"https://github.com/ha-energymanager/ha-energymanager/discussions","published_at":"2026-12-10T00:00:00Z","updated_at":"2026-12-10T00:00:00Z","expires_at":null,"targets":{"branch":["development"]}}]}
```

Severity: critical, warning, info. Targets: all (true, exclusive), branch, inverter_brand, retailer, integration (lists of exact case-insensitive names), em_version and integration_version (PEP 440 specifiers, e.g. <=2.2.0). Integration version requires one integration domain; it is available only for integrations exposing a manifest version. Different target fields are ANDed; values within a list are ORed. Use all:true for broad alerts. Revoke by setting active:false or removing the alert from the array. Expiry is optional and uses an offset-aware timestamp.

The server polls independently of decision processing; local checks re-evaluate targeting and expiry each minute. The last valid feed persists across restarts. Critical alerts also create a persistent notification once per active incident. No remote commands or HTML are rendered in the dashboard.

Before release: verify startup, active/revoked alerts, HTTP failures, malformed feed, restart, targeting, expiry, critical notification and every custom dashboard tab on desktop/tablet/mobile. Use a development-only test alert.
