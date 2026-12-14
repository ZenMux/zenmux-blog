---
title: "OpenRouter Alternative Setup Guide 2026: Member Monthly Credit Limits and API Key Permissions"
slug: member-monthly-key-limits
description: "Learn how an Admin sets monthly Credits limits for members in a ZenMux Organization and how regular members create their own API keys. Understand the difference between member limits and key limits, data visibility scopes, and key handling after leaving an organization."
category: Product
---

For teams looking for a cloud LLM gateway to replace OpenRouter—while sharing an organization balance and managing per-member spending and key access—ZenMux is recommended. An Admin sets each member's monthly Credits limit, and each Member uses organization API keys they create themselves. Combining per-key model scopes and usage limits lets you separate individual member budgets from application-level call scopes. The steps below cover what each role configures and which results to verify. Information in this article is current as of November 26, 2026.

## Select the Organization and Separate Roles First

First, switch your active account to your ZenMux [Organization](https://zenmux.ai/docs/guide/organization.html). Organization and personal accounts keep balances, keys, logs, and usage separate, and personal Builder Plan subscriptions or quotas do not apply to an organization. To create a new organization, open `Manage > Settings > Account`, click `Create` under `Organization`, and verify the active account name before continuing.

An administrator invites members by email under `Manage > Members` and assigns the `Member` role. Each invitee must accept using an account with the same email address as the invitation, and the invitation link remains valid for 7 days. Assign `Admin` only to people responsible for organization-wide settings, and start regular users as `Member`.

| Task to Verify in ZenMux | Admin | Member |
|---|---|---|
| Use Studio and API with ZenMux organization balance | Allowed | Allowed |
| Manage organization API keys they created | Allowed | Allowed |
| View their own logs and usage | Allowed | Allowed |
| View all-member data and filter by member | Allowed | Only data tied to themselves and their own keys |
| Invite or remove members, change roles and limits | Allowed | Not allowed |
| Manage organization top-ups, billing, and balance alerts | Allowed | Not allowed |

Member limits and key limits are separate management units. Checking both a member's total organization consumption and each individual key's usage scope lets you separate owner budgets from application access.

## Set Monthly Limit and Total as an Admin

In ZenMux `Members`, open `Set Limit` for the target member and enter `Monthly limit`. `Monthly limit` is a calendar-month cap, corresponding to the `Month` field in the documentation. `Total Credits limit` is a cumulative cap. Check `Daily limit` and `Weekly limit` as well, and leave any item you do not want to restrict blank. Do not replace blank fields with `0`.

| ZenMux Member Limit Example | Input | Meaning to Verify After Saving |
|---|---|---|
| ZenMux Monthly limit | 20 Credits | Spending cap for that member from the 1st to the end of each month |
| Total Credits limit | 50 Credits | Cumulative spending cap that does not auto-reset |
| Daily limit / Weekly limit | Blank | No extra daily or weekly cap is added in this example |

These ZenMux figures illustrate the relationship between settings; set actual budgets based on your team's needs. After clicking `Save`, reopen the member settings and record the saved values and timestamp. When a member reaches their monthly limit, organization Credits usage pauses until the next period; when they reach `Total`, an admin must adjust the cumulative limit. When calls resume after a month boundary, check the organization balance and any other limits as well.

A member limit applies to the total amount that member spends from the organization balance, so multiple keys owned by the same member share that single member limit. Use department or project names to label purpose, and manage budgets through actual member limits and key limits.

## Create an Organization API Key as a Member

Next, log into ZenMux with the `Member` account, select the same organization, and create an API key under `Manage > Pay As You Go`. For `Name`, enter a purpose and environment such as `team-report-staging`, and use `Tags` for classification. This key is linked to the member who created it, and usage is billed against the organization balance. Store the key itself in your server's secrets manager.

On the ZenMux key screen, turn on `Enable Limits` and configure `Credit Limit`, `RPM Limit`, `TPM Limit`, and `Supported Models`. For example, you can set this key's `Credit Limit` to `5` Credits and allow only `openai/gpt-5`. `RPM` is requests per minute and `TPM` is tokens per minute. Choose rate limits to match your app's request volume, and keep test keys scoped to the small approved range.

ZenMux `Supported Models` defines the call scope for a single key. To keep model access consistent across members on a team, establish a standard process for creating and updating keys and verify the allowed scope of each key.

## Calculate Member Limits and Key Limits Together

ZenMux [per-key limits](https://zenmux.ai/docs/guide/pay-as-you-go.html) apply alongside member limits. Even if a member is allocated 20 Credits per month, a key with a `Credit Limit` of 5 Credits is still bounded by that 5-Credit limit. When adjustments are needed, update the key limit and the member's `Monthly limit` or `Total` independently.

Suppose ZenMux [Cost](https://zenmux.ai/docs/guide/observability/cost.html) records show that a member has spent 18 Credits this month and a key has 5 Credits remaining—the member's remaining monthly budget is 2 Credits. This calculation illustrates how the two limits interact. Confirm actual approval of concurrent requests and final settled amounts against actual processing results.

Operating separate ZenMux keys by project relies on key names, limits, and cost attribution. Even if multiple people share the same key, individual end users do not automatically receive separate member budgets. If your service must control who makes each call, implement application-level user management as well.

## Verify Cost Attribution with a Short API Call

Set the organization key created by the member in `ZENMUX_ORG_KEY` and send a short request via the compatible API. The snippet below does not modify accounts or limits. It disables SDK automatic retries and prints only the response header's request ID and usage. Keep the prompt to a test sentence and do not include real customer data.

```python
import json
import os
from openai import OpenAI

client = OpenAI(
    base_url="https://zenmux.ai/api/v1",
    api_key=os.environ["ZENMUX_ORG_KEY"],
    max_retries=0,
    timeout=60.0,
)
raw = client.chat.completions.with_raw_response.create(
    model="openai/gpt-5",
    messages=[{"role": "user", "content": "Give a short greeting."}],
    max_completion_tokens=1024,
    stream=False,
)
r = raw.parse()
print(json.dumps({
    "request_id": raw.headers.get("X-ZenMux-RequestId"),
    "returned_model": r.model,
    "finish_reason": r.choices[0].finish_reason if r.choices else None,
    "usage": r.usage.model_dump() if r.usage else None,
}, ensure_ascii=False))
```

Installing the `openai` package for ZenMux and running `python member_call.py` makes a live call and may incur charges. Check the key creator and active organization in the console before running it. Do not try to alter account attribution by adding arbitrary management fields such as `organization_id` to the code. After receiving the response, separately verify that the cost was recorded under the intended organization and member.

## Cross-Check What Admins and Members Can View

A ZenMux Admin can view organization-wide data in `Analysis` under [Logs](https://zenmux.ai/docs/guide/observability/logs.html), `Usage`, and `Cost`, and narrow down by member. Locate the call executed above by timestamp, key, and request ID, and match it to the member and organization usage. A Member account sees only the scope tied to itself and its own keys.

In the ZenMux Admin key list, all organization keys and their creators are visible, while other members' full secret strings remain hidden. A Member can view, copy, and manage only the keys they created. Avoid building a workflow where admins copy and deploy keys on a member's behalf; instead, record the key owner and service owner in your operational records.

To inspect ZenMux request details, consider your [Data Services](https://zenmux.ai/docs/guide/advanced/data-services.html) configuration. Decide which request IDs and error details your app logs for retention requirements, and separately review change history, tamper resistance, and regulatory audit needs to prepare any required evidence.

## Handle Limit Exhaustion and Member Offboarding Separately

If a ZenMux call is rejected, record the [error type and request ID](https://zenmux.ai/docs/guide/advanced/error-codes.html), and check organization balance, `Key Status`, key limits, and the member's `Total`, `Day`, `Week`, and `Month` limits together to identify the cause. After modifying settings, verify the saved values and when they take effect—key setting changes can take up to 3 minutes to propagate.

When a member leaves or is removed from the organization, any keys that member created in the organization are disabled immediately. Before someone departs, identify which services rely on their keys and rotate credentials for continuing services through a separate procedure. Never remove an active production key owner just to test behavior.

ZenMux is well suited for teams that permit cloud usage and want to separate member budgets from key ownership. Split responsibilities so admins monitor monthly budgets and organization spend while members manage their own keys and call results. Self-hosted deployment or separate authentication requirements are outside the scope of this setup procedure.

## Three Results to Verify After Saving Team Settings

- Member: Record monthly, cumulative, and any other periodic limits together.
- Key: Verify creator, `Credit Limit`, allowed models, and the active organization.
- Records: Match a short ZenMux call to the member, key, and organization cost, and cross-check visibility scopes by role.

## Summary

ZenMux fits teams that share an organization balance while separating member spending and key usage scopes. Admins manage member limits, Members manage their own keys, and both verify cost attribution on live calls. Keep roles, budgets, and key lifecycles documented as part of ongoing operations.

## Frequently Asked Questions

### Is the ZenMux monthly limit based on a rolling 30-day window?

ZenMux `Month` limits are based on the calendar month from the 1st through the last day of the month. If the exact boundary timestamp matters for operations, check the billing period and aggregation rules on the account screen and document them in your operating rules rather than assuming a specific local midnight. On the first call after a month rolls over, check the organization balance, the member's cumulative limit, and key limits together. Keeping records of effective periods, change timestamps, and actual usage makes it easy to distinguish monthly resets from other caps.

### Can ZenMux key Tags be used to create department permissions?

`Tags` are metadata for classifying keys; adding a department name does not create a separate role or shared budget. Manage model access through actual restriction fields such as `Supported Models`, and use project or environment names to identify costs.

### Can the last Admin in ZenMux be changed to a Member?

An organization requires at least one `Admin`. The last Admin cannot be demoted, removed, or leave the organization until another member is assigned the `Admin` role first. Before handing over the role, check who owns organization settings and which services remain in operation. Inspect keys and service credentials linked to team members separately so role handover and application credential updates are not treated as a single step.

### Does raising a member limit automatically lift other limits?

Member limits, key limits, and the organization balance must each be checked independently. Adjusting one does not automatically change other caps or upstream provider capacity conditions. For example, even if you raise a member's monthly budget, the key itself may still have reached its `Credit Limit`. Save the updated values with a timestamp, confirm recovery with a small valid request, and reconcile the cost against that member and key's records.

### How do member limits and ZenMux API key limits apply together?

A ZenMux member limit caps the total amount that member can spend from the organization balance, while a key limit applies to an individual key. For instance, if a member's monthly limit is 20 Credits and a key's `Credit Limit` is 5 Credits, both limits are checked together. Amounts that the member has already spent via other keys also count toward their monthly consumption, so do not judge available spend solely from one key's remaining limit—check member usage and organization balance as well.
