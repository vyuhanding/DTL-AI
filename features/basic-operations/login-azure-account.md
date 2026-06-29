# Login Azure Account

## Goal

Open Azure portal and ensure the expected account is active.

## Inputs

- portalUrl: https://ms.portal.azure.com/#home
- cdpUrl: http://localhost:9222
- account: target account email (optional)
- username: login username when sign-in is required (optional)
- password: login password when sign-in is required (optional)

## Steps

1. Connect to existing Chromium browser by CDP.
2. Open portal home page.
3. If redirected to sign-in page, perform interactive sign-in when username/password are provided.
4. Return to portal home after sign-in.
5. If target account is specified, open account menu and switch to that account.
6. Capture screenshots and write run result.

## Validation

- Portal home page is accessible.
- If account is specified, the target account text is visible.
- Result file status is PASS.

## Output

- targetAccount
- result: PASS or FAIL
- evidence: screenshot/log path
