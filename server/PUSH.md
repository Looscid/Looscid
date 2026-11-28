# Push notification receiver specification

Status: proposed server-side design only. The app UI does not subscribe to push, and this document does not implement a receiver.

## Hosting and storage

GitHub Pages serves static files; it cannot receive subscription requests or store subscriptions. Use a Cloudflare Worker as the HTTPS API. Store subscription records in D1 for durable ownership and deletion, or Workers KV for a deliberately simple key-value deployment. Keep the storage binding and Worker configuration outside the static app.

Generate a VAPID key pair for the deployment. Store the private key as a Cloudflare Worker secret; never commit it or expose it to the browser. Publish only the public VAPID key to the app through a non-secret configuration endpoint or build-time public setting. Do not reuse a development key in production.

## API contract

- `GET /api/push/config` returns the public VAPID key and whether push is enabled. It never returns secrets.
- - `PUT /api/push/subscriptions` accepts a browser PushSubscription object only after explicit user consent and permission. Require the app's authenticated user identity, validate the endpoint and key fields, and bind the subscription to that identity on the server. Upsert idempotently; never trust a client-supplied owner ID.
  - - `DELETE /api/push/subscriptions` removes the current user's specified endpoint, or all of that user's endpoints when explicitly requested by an authenticated caller.
    - - Delivery is an internal Worker operation invoked only by trusted server-side app logic. There must be no anonymous public send/broadcast route.
     
      - Use JSON, bounded request sizes, exact allowed origins, and explicit error responses. Reject malformed subscriptions and requests without the required identity. Do not log subscription keys, VAPID private material, or notification payloads containing private user data.
     
      - ## Data and delivery
     
      - Persist the user identity, endpoint, `p256dh` and `auth` keys, creation/update timestamps, and last-success/last-failure metadata. Enforce uniqueness by endpoint and ensure a subscription can be removed by its owner. Encrypt and deliver Web Push payloads with a maintained standards-compliant library using VAPID; do not hand-roll encryption. Keep payloads minimal and avoid sensitive content on lock screens.
     
      - When a provider returns `404` or `410`, delete the expired endpoint. Apply per-user and global rate limits, retry only transient failures with a bounded backoff, and record delivery outcomes without retaining payload contents. Provide a revocation path that removes server records when a user disables notifications or signs out, where account semantics permit.
     
      - ## Security and consent
     
      - The client must request notification permission only from a user-activated control in the installed app, then create a push subscription only after the user opts in. Permission alone is not a subscription. Do not prompt on page load, subscribe in a Safari tab, or create a dead client-side subscription flow before the receiver is deployed and tested. Use HTTPS, validate authentication on every user-scoped operation, apply exact CORS allowlists, and protect state-changing routes against cross-site requests.
     
      - ## Acceptance checks
     
      - - A deployed Worker can return public configuration without exposing the VAPID private key.
        - - Unauthenticated, cross-origin, malformed, oversized, and anonymous send requests are rejected.
          - - An authenticated user can create, replace, and delete only their own subscription records.
            - - A test push reaches an opted-in installed client; revoked and expired endpoints are removed.
              - - Rate limits, bounded retries, failure logging, and secret rotation are documented and tested before production use.
                - - No production endpoint or push UI is enabled until a real receiver, identity binding, and deletion path are deployed.
