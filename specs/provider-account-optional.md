# Provider account optional (z.ai account is an add-on)

## Product rules

- A z.ai / BigModel account is an optional add-on. MCode must be fully usable with only personal providers (anthropic, openai, openai-compatible) configured in model provider settings.
- The "no account" state is: `user === null` and `providerFamilyDomain` empty or unset. It is a valid steady state, not an error and not a reason to show the Welcome screen.
- The Welcome (login entry) screen is shown at startup only when there is no signed-in user AND no usable provider. A usable provider is a registry provider that exposes at least one model.
- Logout never forces the Welcome screen when a usable provider remains. If no usable provider remains, the Welcome screen is still shown.
- The Welcome screen offers a "Use my own provider" action. It closes the Welcome screen and opens the existing model provider settings, without writing a z.ai / BigModel domain.
- Users who have a z.ai account see no behavior change: OAuth login, Coding Plan, domain selection and API key templates work as before.
- z.ai-only surfaces (Coding Plan / Start Plan usage panels and status cards, rewards, marketing touch, manual plan claim, coding-plan-subscription static products, enterprise pricing) are hidden or no-op when no z.ai account is connected. They must not call APIs that fail with `zai_oauth_required`.
- Out of scope: web remote control (still needs the z.ai login, must only not crash), bots GLM default, quota park, removing z.ai code.

## Ownership

| State / decision                                                | Single owner                                                                                                                                                      |
| --------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Login entry open decision at startup and after provider changes | `useProviderAvailabilityLoginEntryGuard` (`syncLoginEntryWithProviderAvailability`)                                                                               |
| `welcomeScreenOpenReason`                                       | `Root.tsx` (guard writes through `setLoginEntryOpen`; logout writes only when no usable provider remains)                                                         |
| "z.ai account connected"                                        | `useZaiAccountConnected` in `packages/ui/src/hooks/`, derived from the auth store `user`. Other code reads it and never re-derives it with ad-hoc `Boolean(user)` |
| Usable provider                                                 | `resolveProviderAvailabilityState` over the model selection view (registry)                                                                                       |

## Startup gate

```mermaid
flowchart TD
    A[App start, auth restored, selection view hydrated] --> B{user present?}
    B -- yes --> W[Workspace]
    B -- no --> C{usable provider with models?}
    C -- yes --> W
    C -- no --> L[Welcome screen]
    L -- Use my own provider --> S[Model provider settings]
    L -- OAuth login or API key --> W
```

`providerFamilyDomain` is not an input to the gate. Logout clears the domain, relaunches, and the same gate decides on the next start; before the relaunch, logout only sets the logout reason when the re-read selection view has no usable provider.

## Acceptance scenarios

1. Fresh install with only a personal provider configured goes straight to the workspace (empty domain, no user, usable provider => no login entry).
2. Logout while a personal provider with models exists does not open the Welcome screen.
3. Logout with no usable provider still opens the Welcome screen.
4. Users with a z.ai account see no behavior change.
5. No user and no usable provider => login entry opens; the "Use my own provider" action leads to provider settings.
6. With no z.ai account, Coding Plan usage, rewards, marketing and plan-claim surfaces are not rendered and their requests are not issued.
